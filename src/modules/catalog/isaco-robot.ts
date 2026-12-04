import "server-only";
import { readFile } from "node:fs/promises";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { chromium, type Browser, type Download, type Locator, type Page } from "playwright-core";
import { readSheet } from "read-excel-file/node";
import { db } from "@/db/client";
import { env } from "@/env";
import { MAX_ISACO_BYTES } from "./isaco-upload";
import { ISACO_ROBOT_ERRORS, ISACO_STALE_MINUTES, isacoSlotDue, maskSecrets, parseIsacoSheet, type IsacoRobotError } from "./rules";
import { catalogIsacoRobotRuns } from "./schema";
import { closeStaleRobotRuns, importIsacoPrices } from "./service";

// The ISACO robot (#22): signs in to b2b.isaco.ir in a headless browser, presses «گزارش EXCEL لیست
// قیمت» like a person, and runs the #8 price update with the file. ISACO encrypts its API bodies,
// so the robot only clicks; it never copies their encryption and never gets around a captcha.

const SITE = "https://b2b.isaco.ir";
const STEP_MS = 60_000;
const DOWNLOAD_MS = 150_000;
const WHOLE_RUN_MS = 4 * 60_000;
const STALE_MS = ISACO_STALE_MINUTES * 60_000;

class RobotStop extends Error {
  constructor(readonly reason: IsacoRobotError) {
    super(reason);
  }
}

const secrets = () => [env.ISACO_AGENCY_CODE, env.ISACO_USERNAME, env.ISACO_PASSWORD];

/** One run per server process at a time (kept on globalThis so a dev reload does not lose it). */
const state = globalThis as typeof globalThis & { isacoRobotBusy?: boolean; isacoRobotTimer?: ReturnType<typeof setInterval> };

export type RobotResult = { ok: true; changed: number; waiting: number } | { ok: false; error: string };

/** «همین الان قیمت بگیر» (manager, checked by the caller) or a scheduled slot. */
export async function runIsacoRobot(by: { trigger: "button"; staffId: string } | { trigger: "schedule"; slot: string }): Promise<RobotResult> {
  // Taken before any await, so two calls in this process can never both pass.
  if (state.isacoRobotBusy) return { ok: false, error: ISACO_ROBOT_ERRORS.busy };
  state.isacoRobotBusy = true;
  try {
    await closeStaleRobotRuns();
    if (await runningElsewhere()) return { ok: false, error: ISACO_ROBOT_ERRORS.busy };
    const [run] = await db
      .insert(catalogIsacoRobotRuns)
      .values(
        by.trigger === "schedule"
          ? { trigger: "schedule", slot: by.slot }
          : { trigger: "button", staffId: by.staffId },
      )
      .onConflictDoNothing()
      .returning({ id: catalogIsacoRobotRuns.id });
    if (!run) return { ok: false, error: ISACO_ROBOT_ERRORS.busy }; // this slot already ran
    let result: Fetched;
    try {
      result = await fetchAndImport();
    } catch (e) {
      // E.g. the database failed during the price update: still record the run as failed.
      console.error("ISACO robot:", maskSecrets(e instanceof Error ? e.message : String(e), secrets()));
      result = { ok: false, error: ISACO_ROBOT_ERRORS.unknown };
    }
    await db
      .update(catalogIsacoRobotRuns)
      .set(
        result.ok
          ? { ok: true, error: "", isacoRunId: result.runId, finishedAt: new Date() }
          : { ok: false, error: result.error, finishedAt: new Date() },
      )
      .where(eq(catalogIsacoRobotRuns.id, run.id))
      .catch((e: unknown) => console.error("ISACO robot:", e instanceof Error ? e.message : String(e)));
    return result.ok ? { ok: true, changed: result.changed, waiting: result.waiting } : result;
  } finally {
    state.isacoRobotBusy = false;
  }
}

/** Another server process may be running it (a robot row started a short while ago, not finished). */
async function runningElsewhere(): Promise<boolean> {
  const [r] = await db
    .select({ id: catalogIsacoRobotRuns.id })
    .from(catalogIsacoRobotRuns)
    .where(and(isNull(catalogIsacoRobotRuns.finishedAt), gt(catalogIsacoRobotRuns.at, new Date(Date.now() - STALE_MS))))
    .limit(1);
  return !!r;
}

type Fetched = { ok: true; runId: string; changed: number; waiting: number } | { ok: false; error: string };

async function fetchAndImport(): Promise<Fetched> {
  if (!env.ISACO_AGENCY_CODE || !env.ISACO_USERNAME || !env.ISACO_PASSWORD || !env.ISACO_BROWSER_PATH) {
    return { ok: false, error: ISACO_ROBOT_ERRORS.notSetUp };
  }
  let bytes: Buffer;
  try {
    bytes = await download();
  } catch (e) {
    if (e instanceof RobotStop) return { ok: false, error: ISACO_ROBOT_ERRORS[e.reason] };
    console.error("ISACO robot:", maskSecrets(e instanceof Error ? e.message : String(e), secrets()));
    return { ok: false, error: ISACO_ROBOT_ERRORS.unknown };
  }
  let rows: unknown[][];
  try {
    rows = await readSheet(bytes);
  } catch {
    return { ok: false, error: "فایل ایساکو خوانده نشد (Excel سالم نبود)" };
  }
  const sheet = parseIsacoSheet(rows);
  if (!sheet.ok) return { ok: false, error: sheet.error };
  const res = await importIsacoPrices(null, sheet);
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, runId: res.runId, changed: res.report.changed.length, waiting: res.report.waiting.length };
}

/** The browser part: sign in, open «لیست قیمت», press the Excel button, return the file. */
async function download(): Promise<Buffer> {
  let browser: Browser | null = null;
  const killer = setTimeout(() => void browser?.close(), WHOLE_RUN_MS);
  try {
    try {
      browser = await chromium.launch({ executablePath: env.ISACO_BROWSER_PATH, headless: true });
    } catch {
      throw new RobotStop("notSetUp");
    }
    const context = await browser.newContext({ acceptDownloads: true, locale: "fa-IR", viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.setDefaultTimeout(STEP_MS);

    try {
      await page.goto(`${SITE}/`, { waitUntil: "domcontentloaded", timeout: STEP_MS });
      await page.locator("input[type=password]").waitFor({ state: "visible", timeout: STEP_MS });
    } catch {
      throw new RobotStop("siteDown");
    }
    await stopOnCaptcha(page);
    await signIn(page);

    // The file: the button opens a new tab (b2brep.isaco.ir) that sends it as a download.
    try {
      await page.goto(`${SITE}/PriceList`, { waitUntil: "domcontentloaded", timeout: STEP_MS });
      const button = page.getByText("گزارش EXCEL لیست قیمت", { exact: false }).first();
      await button.waitFor({ state: "visible", timeout: STEP_MS });
      await closeNewsWindow(page, button);
      const file = new Promise<Download>((resolve) => {
        const hook = (p: Page) => p.on("download", resolve);
        hook(page);
        context.on("page", hook);
      });
      await button.click();
      const got = await Promise.race([file, new Promise<null>((r) => setTimeout(() => r(null), DOWNLOAD_MS))]);
      if (!got) throw new RobotStop("noFile");
      const path = await got.path();
      const bytes = await readFile(path);
      if (bytes.length > MAX_ISACO_BYTES) throw new RobotStop("tooBig");
      if (bytes.length === 0) throw new RobotStop("noFile");
      return bytes;
    } catch (e) {
      if (e instanceof RobotStop) throw e;
      throw new RobotStop("noFile");
    }
  } finally {
    clearTimeout(killer);
    await browser?.close().catch(() => undefined);
  }
}

/** Something lies over the button (true), e.g. ISACO's «نسخه …» news window. */
const covered = (button: Locator) =>
  button.evaluate((b) => {
    const r = b.getBoundingClientRect();
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !!top && top !== b && !b.contains(top);
  });

/**
 * ISACO sometimes opens a «نسخه ۳.۳.۱» news window a few seconds after a page loads, over the Excel
 * button. Wait a moment for it, then close it with its ✕ (Kendo's `k-i-x` icon), like a person would.
 */
async function closeNewsWindow(page: Page, button: Locator) {
  for (let i = 0; i < 12 && !(await covered(button)); i++) await page.waitForTimeout(500);
  for (let i = 0; i < 3 && (await covered(button)); i++) {
    const x = page.locator("span.k-i-x:visible, span.k-i-close:visible").first();
    if ((await x.count()) > 0) await x.click({ timeout: 5_000 }).catch(() => undefined);
    else await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
  }
}

/** A captcha or bot check: stop. The robot never tries to get around one. */
async function stopOnCaptcha(page: Page) {
  const signs = page.locator("iframe[src*=captcha], iframe[src*=recaptcha], img[src*=captcha], [class*=captcha]");
  const words = page.getByText(/کد امنیتی|captcha/i);
  if ((await signs.count()) > 0 || (await words.count()) > 0) throw new RobotStop("captcha");
}

async function signIn(page: Page) {
  try {
    // Three boxes on the sign-in page: agency code, user name (text), password.
    const texts = page.locator("input:visible:not([type=password]):not([type=hidden]):not([type=checkbox])");
    await texts.nth(0).fill(env.ISACO_AGENCY_CODE ?? "");
    await texts.nth(1).fill(env.ISACO_USERNAME ?? "");
    await page.locator("input[type=password]").fill(env.ISACO_PASSWORD ?? "");
    // «ورود» is an <input type=submit> on ISACO today.
    await page.locator("input[type=submit], button[type=submit]").first().click();
  } catch {
    throw new RobotStop("siteDown");
  }
  try {
    // Signed in: the sign-in page (its password box) goes away.
    await page.locator("input[type=password]").waitFor({ state: "detached", timeout: STEP_MS });
  } catch {
    await stopOnCaptcha(page);
    throw new RobotStop("login");
  }
}

// ── Schedule ───────────────────────────────────────────────────────────────────────────

/** The slots that already ran today or yesterday (their unique key). */
async function recentSlots(): Promise<Set<string>> {
  const rows = await db
    .select({ slot: catalogIsacoRobotRuns.slot })
    .from(catalogIsacoRobotRuns)
    .where(gt(catalogIsacoRobotRuns.at, new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)))
    .orderBy(desc(catalogIsacoRobotRuns.at));
  return new Set(rows.flatMap((r) => (r.slot ? [r.slot] : [])));
}

/** Started once per server (instrumentation.ts) when ISACO_ROBOT=on: looks every minute for a due slot. */
export function startIsacoSchedule() {
  if (env.ISACO_ROBOT !== "on" || state.isacoRobotTimer) return;
  const tick = async () => {
    try {
      await closeStaleRobotRuns();
      const slot = isacoSlotDue(new Date(), await recentSlots());
      if (slot && !state.isacoRobotBusy) await runIsacoRobot({ trigger: "schedule", slot });
    } catch (e) {
      console.error("ISACO robot schedule:", maskSecrets(e instanceof Error ? e.message : String(e), secrets()));
    }
  };
  state.isacoRobotTimer = setInterval(() => void tick(), 60_000);
  void tick();
}
