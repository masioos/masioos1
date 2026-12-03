import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, asc, eq, gte, inArray, isNotNull, lt, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/db/client";
import { env } from "@/env";
import { detectImageType, isSafePhotoName, PHOTO_CONTENT_TYPES } from "@/lib/image";
import { groupFa } from "@/lib/money";
import { getAccountingStart } from "@/modules/settings";
import { canSee, getCurrentStaff, getStaffNames, requireStaff } from "@/modules/staff";
import { listWarehouses } from "@/modules/warehouses";
import { balanceBoxes, canVoid, normalizeName, orderShares, payeeForecast, refundCut, shareToMove, type PayeeForecast, type ShareRow } from "./rules";
import { accountingCounterparties, accountingLines, type AccountingLine } from "./schema";

// Server-side use cases of the accounting module (#43). Only this module touches its tables.
// Requests writes its lines through the `record…` functions below, inside its own transactions.

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
export type AccountingTx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Db = typeof db | AccountingTx;

// Kinds that make up a supplier's share of an order (what refunds and «لغو» take back from).
const SHARE_KINDS = ["order_share", "share_reversed", "refund_cut", "supplier_change"] as const;

// ── Counterparties ─────────────────────────────────────────────────────────────────────

/** One counterparty per warehouse, named like it. Cheap: a handful of rows. */
async function syncWarehouses(q: Db): Promise<Map<string, string>> {
  const [list, existing] = await Promise.all([
    listWarehouses(),
    q
      .select({ id: accountingCounterparties.id, warehouseId: accountingCounterparties.warehouseId, name: accountingCounterparties.name })
      .from(accountingCounterparties)
      .where(isNotNull(accountingCounterparties.warehouseId)),
  ]);
  const byWarehouse = new Map(existing.map((c) => [c.warehouseId as string, c]));
  for (const w of list) {
    const c = byWarehouse.get(w.id);
    if (!c) {
      const [made] = await q
        .insert(accountingCounterparties)
        .values({ kind: "warehouse", warehouseId: w.id, name: w.name, nameKey: normalizeName(w.name) })
        .onConflictDoNothing()
        .returning({ id: accountingCounterparties.id, warehouseId: accountingCounterparties.warehouseId, name: accountingCounterparties.name });
      if (made) byWarehouse.set(w.id, made);
    } else if (c.name !== w.name) {
      await q
        .update(accountingCounterparties)
        .set({ name: w.name, nameKey: normalizeName(w.name) })
        .where(eq(accountingCounterparties.id, c.id));
    }
  }
  if (byWarehouse.size < list.length) {
    // Another request made some at the same moment: read them back.
    const again = await q
      .select({ id: accountingCounterparties.id, warehouseId: accountingCounterparties.warehouseId })
      .from(accountingCounterparties)
      .where(isNotNull(accountingCounterparties.warehouseId));
    return new Map(again.map((c) => [c.warehouseId as string, c.id]));
  }
  return new Map([...byWarehouse].map(([w, c]) => [w, c.id]));
}

export type CounterpartyChoice = { id: string; name: string; kind: "warehouse" | "person" };

/** Everyone we keep an account with: warehouses first (in their order), then people by name. */
export async function listCounterparties(): Promise<CounterpartyChoice[]> {
  await syncWarehouses(db);
  const [rows, list] = await Promise.all([
    db
      .select({ id: accountingCounterparties.id, name: accountingCounterparties.name, kind: accountingCounterparties.kind, warehouseId: accountingCounterparties.warehouseId })
      .from(accountingCounterparties)
      .orderBy(asc(accountingCounterparties.name)),
    listWarehouses(),
  ]);
  const order = new Map(list.map((w, i) => [w.id, i]));
  return rows
    .filter((r) => r.kind === "person" || order.has(r.warehouseId ?? ""))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "warehouse" ? -1 : 1;
      return a.kind === "warehouse" ? (order.get(a.warehouseId ?? "") ?? 0) - (order.get(b.warehouseId ?? "") ?? 0) : 0;
    })
    .map(({ id, name, kind }) => ({ id, name, kind }));
}

/** «ثبت به‌عنوان طرف حساب جدید». The same name (once normalized) can only be one person. */
export async function createPerson(staffId: string, name: string): Promise<Result<{ id: string; name: string }>> {
  const key = normalizeName(name);
  // A warehouse's name is taken too: a person may not be named like a warehouse.
  const [taken] = await db.select({ id: accountingCounterparties.id }).from(accountingCounterparties).where(eq(accountingCounterparties.nameKey, key));
  if (taken) return { ok: false, error: "طرف حسابی با همین نام هست. از فهرست انتخابش کنید." };
  const [made] = await db
    .insert(accountingCounterparties)
    .values({ kind: "person", name: name.trim(), nameKey: key, createdBy: staffId })
    .onConflictDoNothing()
    .returning({ id: accountingCounterparties.id, name: accountingCounterparties.name });
  if (!made) return { ok: false, error: "طرف حسابی با همین نام هست. از فهرست انتخابش کنید." };
  return { ok: true, ...made };
}

export async function counterpartyExists(id: string): Promise<boolean> {
  const [c] = await db.select({ id: accountingCounterparties.id }).from(accountingCounterparties).where(eq(accountingCounterparties.id, id));
  return !!c;
}

/** The counterparty of each warehouse (made on the way if missing). For requests' pages. */
export async function warehouseCounterparties(): Promise<Map<string, string>> {
  return syncWarehouses(db);
}

// ── Accounts ───────────────────────────────────────────────────────────────────────────

// gte, not raw sql: a Date inside raw sql is not turned into a timestamp by the driver.
const countedFrom = (start: Date | null) => (start ? gte(accountingLines.at, start) : undefined);

export type AccountSummary = CounterpartyChoice & { weOwe: number; theyOwe: number };

/** «حسابداری»: every counterparty with «بدهکاری ما» and «بستانکاری ما», start date applied. */
export async function listAccounts(): Promise<{ accounts: AccountSummary[]; weOwe: number; theyOwe: number; start: Date | null }> {
  await connection();
  const [people, start] = await Promise.all([listCounterparties(), getAccountingStart()]);
  const sums = await db
    .select({ id: accountingLines.counterpartyId, sum: sql<string>`coalesce(sum(${accountingLines.amount}), 0)` })
    .from(accountingLines)
    .where(countedFrom(start))
    .groupBy(accountingLines.counterpartyId);
  const sumOf = new Map(sums.map((s) => [s.id, Number(s.sum)]));
  const accounts = people.map((p) => ({ ...p, ...balanceBoxes(sumOf.get(p.id) ?? 0) }));
  return {
    accounts,
    weOwe: accounts.reduce((t, a) => t + a.weOwe, 0),
    theyOwe: accounts.reduce((t, a) => t + a.theyOwe, 0),
    start,
  };
}

export type AccountLineView = AccountingLine & { voided: boolean; createdByName: string; balanceAfter: number; canVoid: boolean };

/** One account: its two boxes and every counted line, newest first, with the running balance. */
export async function getAccount(id: string) {
  await connection();
  await syncWarehouses(db);
  const [c] = await db.select().from(accountingCounterparties).where(eq(accountingCounterparties.id, id));
  if (!c) return null;
  const start = await getAccountingStart();
  const lines = await db
    .select()
    .from(accountingLines)
    .where(and(eq(accountingLines.counterpartyId, id), countedFrom(start)))
    .orderBy(asc(accountingLines.at), asc(accountingLines.createdAt));
  const voided = new Set(lines.flatMap((l) => (l.voidsLineId ? [l.voidsLineId] : [])));
  const names = await getStaffNames(lines.flatMap((l) => (l.createdBy ? [l.createdBy] : [])));
  let running = 0;
  const withBalance: AccountLineView[] = lines.map((l) => {
    running += l.amount;
    const isVoided = voided.has(l.id);
    return {
      ...l,
      voided: isVoided,
      createdByName: l.createdBy ? (names.get(l.createdBy) ?? "") : "",
      balanceAfter: running,
      canVoid: canVoid({ kind: l.kind, voided: isVoided }),
    };
  });
  return {
    id: c.id,
    name: c.name,
    kind: c.kind,
    start,
    ...balanceBoxes(running),
    unknownCost: lines.some((l) => l.unknownCost),
    lines: withBalance.reverse(),
  };
}

// ── Manual lines and void ──────────────────────────────────────────────────────────────

const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;

function receiptsDir() {
  return path.resolve(/*turbopackIgnore: true*/ env.UPLOAD_DIR, "accounting-receipts");
}

/** Checks and saves a receipt photo for a manual line. */
async function saveReceipt(file: File): Promise<Result<{ name: string }>> {
  if (file.size > MAX_RECEIPT_BYTES) return { ok: false, error: "حجم عکس رسید باید کمتر از ۱۰ مگابایت باشد" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return { ok: false, error: "عکس رسید باید jpg، png یا webp باشد" };
  const name = `${randomUUID()}.${type}`;
  await mkdir(receiptsDir(), { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ receiptsDir(), name), bytes);
  return { ok: true, name };
}

export async function addManualLine(
  staffId: string,
  input: { counterpartyId: string; at: Date; amount: number; description: string; receipt: File | null },
): Promise<Result> {
  if (!(await counterpartyExists(input.counterpartyId))) return { ok: false, error: "طرف حساب پیدا نشد" };
  let receiptFile: string | null = null;
  if (input.receipt && input.receipt.size > 0) {
    const saved = await saveReceipt(input.receipt);
    if (!saved.ok) return saved;
    receiptFile = saved.name;
  }
  await db.insert(accountingLines).values({
    counterpartyId: input.counterpartyId,
    at: input.at,
    kind: "manual",
    amount: input.amount,
    description: input.description,
    receiptFile,
    createdBy: staffId,
  });
  return { ok: true };
}

/** «باطل کردن» (manager): the opposite line, dated like the original; the original stays, struck through. */
export async function voidLine(staffId: string, lineId: string, reason: string): Promise<Result<{ counterpartyId: string }>> {
  return db.transaction(async (tx) => {
    const [line] = await tx.select().from(accountingLines).where(eq(accountingLines.id, lineId)).for("update");
    if (!line) return { ok: false, error: "سطر پیدا نشد" };
    const [already] = await tx.select({ id: accountingLines.id }).from(accountingLines).where(eq(accountingLines.voidsLineId, lineId));
    if (!canVoid({ kind: line.kind, voided: !!already })) return { ok: false, error: "این سطر را نمی‌شود باطل کرد" };
    await tx.insert(accountingLines).values({
      counterpartyId: line.counterpartyId,
      at: line.at,
      kind: "void",
      amount: -line.amount,
      description: `باطل‌شده‌ی سطر «${line.description || groupFa(Math.abs(line.amount)) + " تومان"}»: ${reason}`,
      voidsLineId: line.id,
      createdBy: staffId,
    });
    return { ok: true, counterpartyId: line.counterpartyId };
  });
}

/** A manual line's receipt photo: the caller has checked the viewer may see accounting. */
async function readAccountingReceipt(name: string): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  if (!isSafePhotoName(name)) return null;
  try {
    const bytes = await readFile(path.join(/*turbopackIgnore: true*/ receiptsDir(), name));
    const ext = name.slice(name.lastIndexOf(".") + 1) as keyof typeof PHOTO_CONTENT_TYPES;
    return { bytes, contentType: PHOTO_CONTENT_TYPES[ext] };
  } catch {
    return null;
  }
}

// ── Lines written by requests (inside its transactions) ───────────────────────────────

export type PaidOrder = {
  requestId: string;
  requestNumber: number;
  paidAt: Date;
  /** Rows with their warehouse; `counterpartyId` set on a free row or after a supplier change. */
  rows: (Omit<ShareRow, "counterpartyId"> & { warehouseId: string | null; counterpartyId: string | null })[];
  /** Confirmed payment forms. */
  payments: { paymentId: string; amount: number; payeeCard: string }[];
};

/**
 * A paid order (#43): each supplier's share (+) and the money on each payee card's warehouse (−).
 * Written once: unique keys skip anything already there. A card of no warehouse counts to no one.
 */
export async function recordPaidOrder(tx: AccountingTx, o: PaidOrder) {
  const [byWarehouse, list] = await Promise.all([syncWarehouses(tx), listWarehouses()]);
  const shares = orderShares(
    o.rows.map((r) => ({ ...r, counterpartyId: r.counterpartyId ?? (r.warehouseId ? (byWarehouse.get(r.warehouseId) ?? null) : null) })),
  );
  const base = { requestId: o.requestId, requestNumber: o.requestNumber, at: o.paidAt };
  if (shares.length > 0) {
    await tx
      .insert(accountingLines)
      .values(shares.map((s) => ({ ...base, counterpartyId: s.counterpartyId, kind: "order_share" as const, amount: s.amount, rowId: s.rowId, unknownCost: s.unknownCost })))
      .onConflictDoNothing();
  }
  const cardOwner = new Map(list.map((w) => [w.cardNumber, byWarehouse.get(w.id)]));
  const received = o.payments.flatMap((p) => {
    const counterpartyId = cardOwner.get(p.payeeCard);
    return counterpartyId ? [{ ...base, counterpartyId, kind: "order_received" as const, amount: -p.amount, paymentId: p.paymentId }] : [];
  });
  if (received.length > 0) await tx.insert(accountingLines).values(received).onConflictDoNothing();
}

/** Each supplier's share still standing in one order: order shares less refunds, reversals, changes. */
async function sharesLeft(tx: AccountingTx, requestId: string): Promise<Map<string, number>> {
  const rows = await tx
    .select({ id: accountingLines.counterpartyId, sum: sql<string>`sum(${accountingLines.amount})` })
    .from(accountingLines)
    .where(and(eq(accountingLines.requestId, requestId), inArray(accountingLines.kind, [...SHARE_KINDS])))
    .groupBy(accountingLines.counterpartyId);
  return new Map(rows.map((r) => [r.id, Number(r.sum)]));
}

/**
 * An order paid before «تاریخ شروع حسابداری» is outside accounting: its shares are not counted, so
 * its later refunds, cancel and supplier changes write nothing either.
 */
async function paidBeforeStart(tx: AccountingTx, requestId: string): Promise<boolean> {
  const start = await getAccountingStart();
  if (!start) return false;
  const [old] = await tx
    .select({ id: accountingLines.id })
    .from(accountingLines)
    .where(and(eq(accountingLines.requestId, requestId), eq(accountingLines.kind, "order_share"), lt(accountingLines.at, start)))
    .limit(1);
  return !!old;
}

/** «لغو و برگشت پول»: what is left of every share is taken back. The money on the cards stays. */
export async function reverseOrderShares(tx: AccountingTx, o: { requestId: string; requestNumber: number; at: Date }) {
  if (await paidBeforeStart(tx, o.requestId)) return;
  const left = [...(await sharesLeft(tx, o.requestId))].filter(([, sum]) => sum > 0);
  if (left.length === 0) return;
  await tx.insert(accountingLines).values(
    left.map(([counterpartyId, sum]) => ({
      counterpartyId,
      at: o.at,
      kind: "share_reversed" as const,
      amount: -sum,
      requestId: o.requestId,
      requestNumber: o.requestNumber,
      description: "لغو و برگشت پول",
    })),
  );
}

/** A partial refund for one supplier's good: its share in this order goes down, never below 0. */
export async function recordRefundCut(
  tx: AccountingTx,
  r: { refundId: string; requestId: string; requestNumber: number; counterpartyId: string; amount: number; at: Date },
) {
  if (await paidBeforeStart(tx, r.requestId)) return;
  const share = (await sharesLeft(tx, r.requestId)).get(r.counterpartyId) ?? 0;
  const cut = refundCut(share, 0, r.amount);
  if (cut <= 0) return;
  await tx
    .insert(accountingLines)
    .values({
      counterpartyId: r.counterpartyId,
      at: r.at,
      kind: "refund_cut",
      amount: -cut,
      requestId: r.requestId,
      requestNumber: r.requestNumber,
      refundId: r.refundId,
      description: "برگشت پول",
    })
    .onConflictDoNothing();
}

/**
 * «عوض کردن تأمین‌کننده» on a paid order's row: whatever share the row holds now is taken off its
 * supplier, and the new supplier gets purchase price × quantity. Returns the old supplier's name.
 */
export async function changeSupplier(
  tx: AccountingTx,
  c: { requestId: string; requestNumber: number; rowId: string; to: string; share: number; at: Date; rowName: string },
): Promise<Result<{ fromName: string; toName: string }>> {
  const held = await tx
    .select({ id: accountingLines.counterpartyId, sum: sql<string>`sum(${accountingLines.amount})` })
    .from(accountingLines)
    .where(and(eq(accountingLines.rowId, c.rowId), inArray(accountingLines.kind, ["order_share", "supplier_change"])))
    .groupBy(accountingLines.counterpartyId);
  const names = new Map(
    (await tx.select({ id: accountingCounterparties.id, name: accountingCounterparties.name }).from(accountingCounterparties)).map((p) => [p.id, p.name]),
  );
  if (!names.has(c.to)) return { ok: false, error: "طرف حساب پیدا نشد" };
  const base = { requestId: c.requestId, requestNumber: c.requestNumber, rowId: c.rowId, at: c.at, kind: "supplier_change" as const };
  const from = held.filter((h) => Number(h.sum) !== 0);
  const fromName = from.map((h) => names.get(h.id) ?? "").join("، ");
  const toName = names.get(c.to) ?? "";
  if (await paidBeforeStart(tx, c.requestId)) return { ok: true, fromName, toName };
  // A refund already cut from the old supplier's share in this order stays with the row: the old
  // supplier gives back only what is left, and the new one's share is less by the same refund.
  const left = await sharesLeft(tx, c.requestId);
  const moves = from.map((h) => {
    const { moved, refunded } = shareToMove(Number(h.sum), left.get(h.id) ?? 0);
    return { id: h.id, moved, refunded };
  });
  const refunded = moves.reduce((t, m) => t + m.refunded, 0);
  const lines = [
    ...moves
      .filter((m) => m.moved !== 0)
      .map((m) => ({ ...base, counterpartyId: m.id, amount: -m.moved, description: `«${c.rowName}» به ${toName} داده شد` })),
    { ...base, counterpartyId: c.to, amount: Math.max(0, c.share - refunded), description: `«${c.rowName}» به‌جای ${fromName || "—"}` },
  ];
  await tx.insert(accountingLines).values(lines);
  return { ok: true, fromName, toName };
}

/** Each counterparty's balance on its own (start date applied), for other modules' pages later. */
export async function balancesOf(ids: readonly string[]): Promise<Map<string, number>> {
  if (ids.length === 0) return new Map();
  const start = await getAccountingStart();
  const rows = await db
    .select({ id: accountingLines.counterpartyId, sum: sql<string>`coalesce(sum(${accountingLines.amount}), 0)` })
    .from(accountingLines)
    .where(and(inArray(accountingLines.counterpartyId, [...ids]), countedFrom(start)))
    .groupBy(accountingLines.counterpartyId);
  return new Map(rows.map((r) => [r.id, Number(r.sum)]));
}

export type PayeeForecastView = PayeeForecast & { names: Record<string, string> };

/**
 * «حساب انبارها» beside the payee card (#45): every supplier of an unpaid order, today's balance, its
 * share, and the balance after the order for each warehouse card it could be paid to. Reads only.
 */
export async function forecastPayee(rows: PaidOrder["rows"], total: number): Promise<PayeeForecastView> {
  const [byWarehouse, list] = await Promise.all([syncWarehouses(db), listWarehouses()]);
  const shareRows = rows.map((r) => ({ ...r, counterpartyId: r.counterpartyId ?? (r.warehouseId ? (byWarehouse.get(r.warehouseId) ?? null) : null) }));
  const ids = [...new Set(shareRows.flatMap((r) => (r.counterpartyId ? [r.counterpartyId] : [])))];
  const [balances, named] = await Promise.all([
    balancesOf(ids),
    ids.length === 0
      ? Promise.resolve([])
      : db.select({ id: accountingCounterparties.id, name: accountingCounterparties.name }).from(accountingCounterparties).where(inArray(accountingCounterparties.id, ids)),
  ]);
  const cards = list.flatMap((w) => {
    const counterpartyId = byWarehouse.get(w.id);
    return w.cardNumber && counterpartyId ? [{ warehouseId: w.id, counterpartyId }] : [];
  });
  return { ...payeeForecast(shareRows, total, balances, cards), names: Object.fromEntries(named.map((n) => [n.id, n.name])) };
}

/** Staff who may open accounting (#43): the manager, and sellers with the «حسابداری» switch. */
export async function requireAccounting() {
  const staff = await requireStaff();
  if (!canSee(staff, "accounting")) redirect("/admin/requests");
  return staff;
}

/** A manual line's receipt photo, for staff who may see accounting only. */
export async function readAccountingReceiptForViewer(name: string) {
  const staff = await getCurrentStaff();
  if (!staff || !canSee(staff, "accounting")) return null;
  return readAccountingReceipt(name);
}
