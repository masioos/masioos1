import { describe, expect, it } from "vitest";
import { ledgerAmounts, ledgerRange, ledgerSheet, ledgerTotals, type LedgerLine } from "./rules";

// «دفتر فروش» (#44): which days, and the numbers of each sales invoice.

describe("ledgerRange", () => {
  const now = new Date("2026-12-03T10:00:00Z"); // 12 Azar 1405 in Tehran

  it("empty = from the first day of this Persian month to today", () => {
    const r = ledgerRange({}, now);
    expect(r.fromText).toBe("1405/09/01");
    expect(r.toText).toBe("1405/09/12");
    expect(r.ok).toBe(true);
  });

  it("«تا» includes its whole day", () => {
    const r = ledgerRange({ from: "1405/09/12", to: "1405/09/12" }, now);
    if (!r.ok) throw new Error(r.error);
    expect(r.toExclusive.getTime() - r.from.getTime()).toBe(24 * 60 * 60 * 1000);
    expect(r.from.toISOString()).toBe("2026-12-02T20:30:00.000Z");
  });

  it("refuses a bad date and «از» after «تا»", () => {
    expect(ledgerRange({ from: "1405/13/01" }, now)).toMatchObject({ ok: false, error: "تاریخ را مثل ۱۴۰۵/۰۹/۰۱ بنویسید" });
    expect(ledgerRange({ from: "1405/09/10", to: "1405/09/01" }, now)).toMatchObject({ ok: false });
  });

  it("Persian digits are fine and come back as Latin digits (safe for the Excel file name)", () => {
    const r = ledgerRange({ from: "۱۴۰۵/۰۹/۰۱", to: "۱۴۰۵/۹/۱۲" }, now);
    expect(r).toMatchObject({ ok: true, fromText: "1405/09/01", toText: "1405/09/12" });
  });
});

describe("ledgerAmounts", () => {
  const row = (o: Partial<{ priceToman: number | null; quantity: number; discountPercent: number; isUnavailable: boolean; purchasePriceToman: number | null; manualProfitToman: number | null }>) => ({
    priceToman: 100_000,
    quantity: 1,
    discountPercent: 0,
    isUnavailable: false,
    purchasePriceToman: 80_000,
    manualProfitToman: null,
    ...o,
  });

  it("amount = invoice total; discount = row + invoice discounts; profit like the request page; refunds summed", () => {
    const a = ledgerAmounts({
      rows: [row({ quantity: 2, discountPercent: 10 }), row({ purchasePriceToman: null, manualProfitToman: 15_000 }), row({ isUnavailable: true })],
      discountKind: "amount",
      discountValue: 5_000,
      refunds: [{ amountToman: 10_000 }, { amountToman: 2_000 }],
    });
    // Rows: 180,000 (200,000 − 10%) + 100,000; invoice discount 5,000.
    expect(a.amount).toBe(275_000);
    expect(a.discount).toBe(25_000);
    // Profit: (180,000 − 160,000) + 15,000 − 5,000.
    expect(a.profit).toBe(30_000);
    expect(a.profitIncomplete).toBe(false);
    expect(a.refunded).toBe(12_000);
  });

  it("a cancelled order («لغو شده») keeps its amount and refunds, but its profit counts 0", () => {
    const a = ledgerAmounts({ rows: [row({ purchasePriceToman: null })], discountKind: "none", discountValue: 0, refunds: [{ amountToman: 100_000 }], cancelled: true });
    expect(a).toMatchObject({ amount: 100_000, profit: 0, profitIncomplete: false, refunded: 100_000 });
  });

  it("a row with no purchase price and no typed profit makes the profit incomplete", () => {
    const a = ledgerAmounts({ rows: [row({ purchasePriceToman: null })], discountKind: "none", discountValue: 0, refunds: [] });
    expect(a).toMatchObject({ amount: 100_000, discount: 0, profit: 0, profitIncomplete: true, refunded: 0 });
  });
});

describe("ledgerTotals and the Excel table", () => {
  const line = (n: number, amount: number): LedgerLine => ({
    requestId: `r${n}`,
    cancelled: false,
    number: n,
    paidAt: new Date("2026-12-03T10:00:00Z"),
    shopper: "علی",
    cards: "6396 0712 3165 9491 (رفیع نیا)",
    amount,
    discount: 1_000,
    profit: 5_000,
    profitIncomplete: false,
    refunded: 0,
  });

  it("sums each column", () => {
    expect(ledgerTotals([line(1, 100_000), line(2, 50_000)])).toEqual({ amount: 150_000, discount: 2_000, profit: 10_000, profitIncomplete: false, refunded: 0 });
  });

  it("the sheet has a title, the headers, one row per invoice and the totals", () => {
    const lines = [line(1, 100_000), line(2, 50_000)];
    const s = ledgerSheet(lines, ledgerTotals(lines), "از ۱۴۰۵/۰۹/۰۱ تا ۱۴۰۵/۰۹/۱۲");
    expect(s.rows).toHaveLength(8); // + a blank row and the «لغو شده» note
    expect(s.rows[0][0]).toBe("دفتر فروش از ۱۴۰۵/۰۹/۰۱ تا ۱۴۰۵/۰۹/۱۲");
    expect(s.rows[3].slice(1, 4)).toEqual([1, "علی", 100_000]);
    expect(s.rows[5]).toEqual(["جمع", 2, null, 150_000, 2_000, 10_000, null, 0]);
    expect(s.boldRows).toEqual([0, 2, 5]);
  });

  it("the sheet carries the page's notes: start date and unknown profit", () => {
    const lines = [{ ...line(1, 100_000), profitIncomplete: true }, line(2, 50_000)];
    const s = ledgerSheet(lines, ledgerTotals(lines), "x", new Date("2026-11-22T08:00:00Z"));
    const notes = s.rows.slice(8).map((r) => String(r[0]));
    expect(notes[0]).toContain("از تاریخ شروع حسابداری");
    expect(notes[1]).toContain("درخواست‌های: 1");
  });
});
