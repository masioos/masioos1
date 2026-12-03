import { describe, expect, it } from "vitest";
import {
  balanceBoxes,
  canVoid,
  counts,
  manualAmount,
  manualLineSchema,
  nameMatch,
  normalizeName,
  orderShares,
  kindSummary,
  payeeForecast,
  refundCut,
  shareToMove,
  voidSchema,
  type ShareRow,
} from "./rules";

const row = (o: Partial<ShareRow> = {}): ShareRow => ({
  rowId: "r1",
  counterpartyId: "A",
  quantity: 1,
  purchasePriceToman: 80_000,
  manualProfitToman: null,
  amountToman: 100_000,
  isUnavailable: false,
  ...o,
});

describe("balanceBoxes", () => {
  it("shows a positive balance as «بدهکاری ما», a negative one as «بستانکاری ما»", () => {
    expect(balanceBoxes(80_000)).toEqual({ weOwe: 80_000, theyOwe: 0 });
    expect(balanceBoxes(-20_000)).toEqual({ weOwe: 0, theyOwe: 20_000 });
    expect(balanceBoxes(0)).toEqual({ weOwe: 0, theyOwe: 0 });
  });
});

describe("orderShares and the brief's example", () => {
  it("A's 100,000 good bought at 80,000, paid to A's card → A owes us 20,000", () => {
    const share = orderShares([row()])[0].amount; // + we owe A 80,000
    const received = -100_000; // the money is on A's card
    expect(balanceBoxes(share + received)).toEqual({ weOwe: 0, theyOwe: 20_000 });
  });
  it("paid to another card → we owe A 80,000", () => {
    expect(balanceBoxes(orderShares([row()])[0].amount)).toEqual({ weOwe: 80_000, theyOwe: 0 });
  });
  it("purchase price × quantity; a discount never changes a share", () => {
    expect(orderShares([row({ quantity: 2, amountToman: 150_000 })])[0].amount).toBe(160_000);
  });
  it("skips unavailable rows and rows of no supplier", () => {
    expect(orderShares([row({ isUnavailable: true }), row({ counterpartyId: null })])).toEqual([]);
  });
  it("an old free row with a typed profit: amount − profit, never below 0", () => {
    expect(orderShares([row({ purchasePriceToman: null, manualProfitToman: 30_000 })])[0].amount).toBe(70_000);
    expect(orderShares([row({ purchasePriceToman: null, manualProfitToman: 150_000 })])[0].amount).toBe(0);
  });
  it("no purchase price and no typed profit: 0, flagged «قیمت خرید نامعلوم»", () => {
    expect(orderShares([row({ purchasePriceToman: null })])[0]).toMatchObject({ amount: 0, unknownCost: true });
  });
});

describe("refundCut", () => {
  it("takes back the refunded amount, never more than what is left of the share", () => {
    expect(refundCut(80_000, 0, 30_000)).toBe(30_000);
    expect(refundCut(80_000, 60_000, 30_000)).toBe(20_000);
    expect(refundCut(80_000, 80_000, 30_000)).toBe(0);
  });
});

describe("shareToMove (supplier change after a refund)", () => {
  it("no refund: the whole row share moves", () => {
    expect(shareToMove(150_000, 150_000)).toEqual({ moved: 150_000, refunded: 0 });
  });
  it("30,000 already refunded: the old supplier gives back 120,000; 30,000 stays refunded", () => {
    expect(shareToMove(150_000, 120_000)).toEqual({ moved: 120_000, refunded: 30_000 });
  });
  it("the supplier has other rows in the order: the refund is left on them first", () => {
    expect(shareToMove(100_000, 170_000)).toEqual({ moved: 100_000, refunded: 0 });
  });
  it("everything refunded: nothing moves", () => {
    expect(shareToMove(100_000, 0)).toEqual({ moved: 0, refunded: 100_000 });
  });
});

describe("kindSummary (the report on an account's boxes)", () => {
  const line = (id: string, kind: string, amount: number, voidsLineId: string | null = null) => ({ id, kind, amount, voidsLineId });
  it("adds lines up by kind, splits manual lines by who paid, and equals the balance", () => {
    const lines = [
      line("1", "order_share", 180_000),
      line("2", "order_received", -210_000),
      line("3", "order_share", 75_000),
      line("4", "refund_cut", -30_000),
      line("5", "manual", -20_000),
      line("6", "manual", 5_000),
    ];
    const s = kindSummary(lines);
    expect(s).toEqual([
      { kind: "order_share", amount: 255_000 },
      { kind: "order_received", amount: -210_000 },
      { kind: "refund_cut", amount: -30_000 },
      { kind: "manual", amount: 5_000 },
      { kind: "manual", amount: -20_000 },
    ]);
    expect(s.reduce((t, x) => t + x.amount, 0)).toBe(lines.reduce((t, x) => t + x.amount, 0));
  });
  it("leaves out a voided line with its void line, and kinds that come to 0", () => {
    expect(kindSummary([line("1", "manual", 30_000), line("2", "void", -30_000, "1"), line("3", "supplier_change", 0)])).toEqual([]);
  });
});

describe("names", () => {
  it("normalizes Arabic letters, half-spaces, extra spaces and titles", () => {
    expect(normalizeName("  آقای  علي‌رضايي ")).toBe("علی رضایی");
    expect(normalizeName("جناب آقای كريمي")).toBe("کریمی");
  });
  it("finds the same person typed a little differently", () => {
    const people = [{ id: "1", name: "رضایی بازار" }, { id: "2", name: "کریمی" }];
    expect(nameMatch("آقای رضائی بازار", people)?.id).toBe("1");
    expect(nameMatch("كريمي", people)?.id).toBe("2");
    expect(nameMatch("محمدی", people)).toBeNull();
  });
  it("short names must match exactly", () => {
    expect(nameMatch("علی", [{ name: "عل" }])).toBeNull();
  });
});

describe("manual lines", () => {
  const now = new Date("2026-12-03T10:00:00Z");
  const ok = { counterpartyId: "00000000-0000-4000-8000-000000000001", date: "۱۴۰۵/۰۹/۱۲", amount: "5/000/000", direction: "we_paid", description: "واریز از حساب ملت" };
  it("reads a good line", () => {
    const r = manualLineSchema(now).parse(ok);
    expect(r.amount).toBe(5_000_000);
    expect(manualAmount(r.direction, r.amount)).toBe(-5_000_000);
    expect(manualAmount("they_paid", 1000)).toBe(1000);
  });
  it("refuses zero, a future date and an empty description", () => {
    expect(manualLineSchema(now).safeParse({ ...ok, amount: "0" }).error?.issues[0]?.message).toBe("مبلغ باید بیشتر از صفر باشد");
    expect(manualLineSchema(now).safeParse({ ...ok, date: "1405/09/20" }).error?.issues[0]?.message).toBe("تاریخ نمی‌تواند در آینده باشد");
    expect(manualLineSchema(now).safeParse({ ...ok, description: " " }).success).toBe(false);
  });
});

describe("void", () => {
  it("needs a reason", () => {
    expect(voidSchema.safeParse({ lineId: "00000000-0000-4000-8000-000000000001", reason: "" }).success).toBe(false);
  });
  it("only a manual line not voided yet", () => {
    expect(canVoid({ kind: "manual", voided: false })).toBe(true);
    expect(canVoid({ kind: "manual", voided: true })).toBe(false);
    expect(canVoid({ kind: "void", voided: false })).toBe(false);
    expect(canVoid({ kind: "order_share", voided: false })).toBe(false);
  });
});

describe("accounting start date", () => {
  it("counts lines on or after it; everything when empty", () => {
    const start = new Date("2026-12-01T00:00:00Z");
    expect(counts(new Date("2026-11-30T23:59:00Z"), start)).toBe(false);
    expect(counts(start, start)).toBe(true);
    expect(counts(new Date(0), null)).toBe(true);
  });
});

describe("payeeForecast («صاف کردن بدهی», #45)", () => {
  const cards = [
    { warehouseId: "wa", counterpartyId: "A" },
    { warehouseId: "wb", counterpartyId: "B" },
    { warehouseId: "wc", counterpartyId: "C" },
  ];
  // A: 100,000 sold, bought at 80,000. B: 50,000 sold, bought at 40,000. Total 150,000.
  const rows = [row(), row({ rowId: "r2", counterpartyId: "B", purchasePriceToman: 40_000, amountToman: 50_000 })];

  it("after = today + share, less the whole total on the card owner", () => {
    const f = payeeForecast(rows, 150_000, new Map([["A", 10_000]]), cards);
    expect(f.candidates.map((c) => c.warehouseId)).toEqual(["wa", "wb"]); // C has no row here
    expect(f.lines).toEqual([
      { counterpartyId: "A", balance: 10_000, share: 80_000, unknownCost: false, after: { wa: -60_000, wb: 90_000 } },
      { counterpartyId: "B", balance: 0, share: 40_000, unknownCost: false, after: { wa: 40_000, wb: -110_000 } },
    ]);
  });

  it("A already owes us a lot → B's card brings both closer to zero", () => {
    const f = payeeForecast(rows, 150_000, new Map([["A", -200_000]]), cards);
    // To A: A −270,000, B +40,000 (310,000). To B: A −120,000, B −110,000 (230,000).
    expect(f.settle).toBe("wb");
  });

  it("with clean accounts the bigger share's card wins", () => {
    // To A: |−70,000| + 40,000 = 110,000. To B: 80,000 + |−110,000| = 190,000.
    expect(payeeForecast(rows, 150_000, new Map(), cards).settle).toBe("wa");
  });

  it("a tie goes to the larger sale share", () => {
    const even = [row({ purchasePriceToman: 0 }), row({ rowId: "r2", counterpartyId: "B", purchasePriceToman: 0, amountToman: 100_000 })];
    // Both cards leave one account at −200,000 and the other at 0; A comes first, B sold no more.
    expect(payeeForecast(even, 200_000, new Map(), cards).settle).toBe("wa");
    const bBigger = [row({ purchasePriceToman: 0 }), row({ rowId: "r2", counterpartyId: "B", purchasePriceToman: 0, amountToman: 120_000 })];
    expect(payeeForecast(bBigger, 200_000, new Map(), cards).settle).toBe("wb");
  });

  it("a row with no purchase price is flagged «قیمت خرید نامعلوم» (its share counts 0)", () => {
    const f = payeeForecast([row(), row({ rowId: "r2", counterpartyId: "B", purchasePriceToman: null })], 150_000, new Map(), cards);
    expect(f.lines.map((l) => [l.counterpartyId, l.share, l.unknownCost])).toEqual([
      ["A", 80_000, false],
      ["B", 0, true],
    ]);
  });

  it("unavailable rows and people do not count as cards; no card → null", () => {
    const f = payeeForecast(
      [row({ isUnavailable: true }), row({ rowId: "r2", counterpartyId: "P", purchasePriceToman: 30_000 })],
      100_000,
      new Map(),
      cards,
    );
    expect(f.lines.map((l) => l.counterpartyId)).toEqual(["P"]);
    expect(f.candidates).toEqual([]);
    expect(f.settle).toBeNull();
  });
});
