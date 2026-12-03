import { z } from "zod";
import { parseJalaliDate } from "@/lib/jalali";
import { digitsOnly } from "@/lib/money";

// Pure rules of the accounting module (#43): no DB, no React. Tests live next to this file.
//
// One sign everywhere: an account line's amount is + when it adds to what we owe the counterparty,
// − when it adds to what they owe us. A counterparty's balance is the sum of its lines.

// ── Balances ───────────────────────────────────────────────────────────────────────────

/** The two boxes every account shows: «مبلغ بدهکاری ما» (we owe) and «مبلغ بستانکاری ما» (they owe us). */
export function balanceBoxes(balance: number): { weOwe: number; theyOwe: number } {
  return { weOwe: Math.max(balance, 0), theyOwe: Math.max(-balance, 0) };
}

// ── Order lines ────────────────────────────────────────────────────────────────────────

/** One invoice row as accounting needs it. `amountToman` = row amount after the row's own discount. */
export type ShareRow = {
  rowId: string;
  /** Who supplies it: its warehouse's counterparty, or the person typed on a free row; null = ours. */
  counterpartyId: string | null;
  quantity: number;
  purchasePriceToman: number | null;
  manualProfitToman: number | null;
  amountToman: number;
  isUnavailable: boolean;
};

export type Share = { rowId: string; counterpartyId: string; amount: number; unknownCost: boolean };

/**
 * What we owe each supplier for a paid order: purchase price × quantity per row. Discounts (row and
 * invoice) come only out of our profit, so they never change a share. Unavailable rows and rows with
 * no supplier count nothing. An old free row with only a typed profit: its amount − that profit.
 * No purchase price and no typed profit: 0, flagged «قیمت خرید نامعلوم».
 */
export function orderShares(rows: readonly ShareRow[]): Share[] {
  return rows.flatMap((r): Share[] => {
    if (r.isUnavailable || !r.counterpartyId) return [];
    if (r.purchasePriceToman !== null) {
      return [{ rowId: r.rowId, counterpartyId: r.counterpartyId, amount: r.purchasePriceToman * r.quantity, unknownCost: false }];
    }
    if (r.manualProfitToman !== null) {
      return [{ rowId: r.rowId, counterpartyId: r.counterpartyId, amount: Math.max(0, r.amountToman - r.manualProfitToman), unknownCost: false }];
    }
    return [{ rowId: r.rowId, counterpartyId: r.counterpartyId, amount: 0, unknownCost: true }];
  });
}

/**
 * How much of a supplier's share a refund takes back: the refunded amount, but never more than
 * what is left of that supplier's share in this order.
 */
export function refundCut(share: number, alreadyCut: number, refunded: number): number {
  return Math.max(0, Math.min(refunded, share - alreadyCut));
}

/**
 * «عوض کردن تأمین‌کننده» after a refund: how much of a row's share leaves the old supplier
 * (never more than what is left of their share in this order), and how much of it was already
 * refunded to the shopper (that part stays refunded, so the new supplier's share is less by it).
 */
export function shareToMove(rowShare: number, leftInOrder: number): { moved: number; refunded: number } {
  if (rowShare <= 0) return { moved: rowShare, refunded: 0 };
  const moved = Math.max(0, Math.min(rowShare, leftInOrder));
  return { moved, refunded: rowShare - moved };
}

// ── Payee card forecast (#45) ──────────────────────────────────────────────────────────

/** A warehouse whose card can take this order's money, with its account. */
export type PayeeCandidate = { warehouseId: string; counterpartyId: string };

export type ForecastLine = {
  counterpartyId: string;
  /** Today's balance (start date applied). */
  balance: number;
  /** What this order adds to what we owe them (`orderShares`). */
  share: number;
  /** A row of theirs has no purchase price and no typed profit: counted as 0 («قیمت خرید نامعلوم»). */
  unknownCost: boolean;
  /** The balance after the order, if the whole total is paid to each candidate's card (by warehouse id). */
  after: Record<string, number>;
};

export type PayeeForecast = { lines: ForecastLine[]; candidates: PayeeCandidate[]; settle: string | null };

/**
 * «صاف کردن بدهی» (#45): what each supplier's account would be after this order is paid, for every
 * card it could be paid to — the same lines #43 writes: + each supplier's share, − the whole total
 * on the card owner's account. Candidates = warehouses with a card that have a row in this invoice.
 * `settle` = the candidate leaving the smallest sum of |balance| over this invoice's suppliers;
 * a tie → the larger sale share (row amounts), then the earlier row.
 */
export function payeeForecast(
  rows: readonly ShareRow[],
  total: number,
  balances: ReadonlyMap<string, number>,
  cards: readonly PayeeCandidate[],
): PayeeForecast {
  const shares = new Map<string, number>();
  const sales = new Map<string, number>();
  for (const r of rows) {
    if (r.isUnavailable || !r.counterpartyId) continue;
    sales.set(r.counterpartyId, (sales.get(r.counterpartyId) ?? 0) + r.amountToman);
    shares.set(r.counterpartyId, shares.get(r.counterpartyId) ?? 0);
  }
  const unknown = new Set<string>();
  for (const s of orderShares(rows)) {
    shares.set(s.counterpartyId, (shares.get(s.counterpartyId) ?? 0) + s.amount);
    if (s.unknownCost) unknown.add(s.counterpartyId);
  }
  // Map keeps first-seen order: candidates come in the order of their first row.
  const candidates = [...shares.keys()].flatMap((id) => cards.filter((c) => c.counterpartyId === id).slice(0, 1));
  const lines = [...shares].map(([counterpartyId, share]): ForecastLine => {
    const balance = balances.get(counterpartyId) ?? 0;
    const after: Record<string, number> = {};
    for (const c of candidates) after[c.warehouseId] = balance + share - (c.counterpartyId === counterpartyId ? total : 0);
    return { counterpartyId, balance, share, unknownCost: unknown.has(counterpartyId), after };
  });
  let settle: PayeeCandidate | null = null;
  let best = 0;
  for (const c of candidates) {
    const sum = lines.reduce((s, l) => s + Math.abs(l.after[c.warehouseId]), 0);
    const better =
      settle === null || sum < best || (sum === best && (sales.get(c.counterpartyId) ?? 0) > (sales.get(settle.counterpartyId) ?? 0));
    if (better) {
      settle = c;
      best = sum;
    }
  }
  return { lines, candidates, settle: settle?.warehouseId ?? null };
}

// ── Names ──────────────────────────────────────────────────────────────────────────────

const TITLES = /^(?:جناب\s+آقای|جناب|آقای|آقا|خانم|سرکار\s+خانم)\s+/;

/** A name as it is compared: Arabic ي/ك → ی/ک, half-spaces and runs of spaces → one space, titles off. */
export function normalizeName(name: string): string {
  return name
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[‌‏‎]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(TITLES, "")
    .trim()
    .toLowerCase();
}

/** Letters to change, add or remove to turn one text into the other. */
export function editDistance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length];
}

/**
 * The existing counterparty a typed name most likely means («منظورتان … است؟»): the same name once
 * normalized, or — for names of 4 letters or more — one or two letters off. Null when none is close.
 */
export function nameMatch<T extends { name: string }>(typed: string, people: readonly T[]): T | null {
  const key = normalizeName(typed);
  if (!key) return null;
  let best: { p: T; d: number } | null = null;
  for (const p of people) {
    const d = editDistance(key, normalizeName(p.name));
    const close = d === 0 || (key.length >= 4 && d <= 2);
    if (close && (!best || d < best.d)) best = { p, d };
  }
  return best?.p ?? null;
}

// ── Forms ──────────────────────────────────────────────────────────────────────────────

export const counterpartyNameSchema = z
  .string()
  .trim()
  .min(2, "نام طرف حساب حداقل ۲ حرف است")
  .max(80, "نام طرف حساب خیلی بلند است");

const wholeToman = (message: string) =>
  z
    .string()
    .transform((s) => digitsOnly(s))
    .pipe(z.string().regex(/^\d{1,13}$/, message))
    .transform(Number);

export const MANUAL_DIRECTIONS = [
  { value: "we_paid", label: "ما پرداختیم" },
  { value: "they_paid", label: "او پرداخت کرد" },
] as const;

/** We paid them → we owe less (−). They paid us → they owe less, i.e. we owe more (+). */
export function manualAmount(direction: "we_paid" | "they_paid", toman: number): number {
  return direction === "we_paid" ? -toman : toman;
}

export const DESCRIPTION_MAX = 500;

/** A manual account line (#43). `now` decides what «in the future» means. */
export function manualLineSchema(now: Date) {
  return z.object({
    counterpartyId: z.uuid("طرف حساب پیدا نشد"),
    date: z
      .string()
      .transform((s, ctx) => {
        const d = parseJalaliDate(s);
        if (!d) {
          ctx.addIssue({ code: "custom", message: "تاریخ را مثل ۱۴۰۵/۰۹/۱۲ بنویسید" });
          return z.NEVER;
        }
        if (d.getTime() > now.getTime()) {
          ctx.addIssue({ code: "custom", message: "تاریخ نمی‌تواند در آینده باشد" });
          return z.NEVER;
        }
        return d;
      }),
    amount: wholeToman("مبلغ را به تومان و فقط با عدد بنویسید").pipe(z.number().min(1, "مبلغ باید بیشتر از صفر باشد")),
    direction: z.enum(["we_paid", "they_paid"], "بنویسید چه کسی پرداخت کرد"),
    description: z.string().trim().min(2, "توضیح را بنویسید (از کجا، برای چه)").max(DESCRIPTION_MAX, "توضیح خیلی بلند است"),
    receiptFile: z.string().optional(),
  });
}

export const voidSchema = z.object({
  lineId: z.uuid("سطر پیدا نشد"),
  reason: z.string().trim().min(2, "دلیل باطل کردن را بنویسید").max(DESCRIPTION_MAX, "دلیل خیلی بلند است"),
});

/** Only a manual line that is not voided yet and is not itself a void can be voided. */
export function canVoid(line: { kind: string; voided: boolean }): boolean {
  return line.kind === "manual" && !line.voided;
}

/**
 * The report under an account's two boxes: its lines added up by kind, in a fixed order. Manual
 * lines are split by who paid; a voided line and its void line cancel out and are left out.
 * Kinds that add up to 0 are dropped. The amounts together equal the account's balance.
 */
const SUMMARY_ORDER = ["order_share", "supplier_change", "order_received", "refund_cut", "share_reversed", "manual+", "manual-"];

export function kindSummary(lines: readonly { id: string; kind: string; amount: number; voidsLineId: string | null }[]): { kind: string; amount: number }[] {
  const voided = new Set(lines.flatMap((l) => (l.voidsLineId ? [l.voidsLineId] : [])));
  const sums = new Map<string, number>();
  for (const l of lines) {
    if (l.kind === "void" || voided.has(l.id)) continue;
    const key = l.kind === "manual" ? (l.amount > 0 ? "manual+" : "manual-") : l.kind;
    sums.set(key, (sums.get(key) ?? 0) + l.amount);
  }
  return [...sums]
    .filter(([, amount]) => amount !== 0)
    .sort(([a], [b]) => SUMMARY_ORDER.indexOf(a) - SUMMARY_ORDER.indexOf(b))
    .map(([key, amount]) => ({ kind: key.startsWith("manual") ? "manual" : key, amount }));
}

/** «تاریخ شروع حسابداری»: lines before it are not counted. Null = everything counts. */
export function counts(at: Date, start: Date | null): boolean {
  return !start || at.getTime() >= start.getTime();
}
