import { describe, expect, it } from "vitest";
import { isacoReportRows, isacoReportSheet, isacoSlotDue, isacoWaitingBanner, maskSecrets, planIsacoPrices, priceChange, robotFailureBanner } from "./rules";

// ISACO robot (#22): when it runs, and what staff see.

// Tehran = UTC + 3:30.
const tehran = (day: string, hhmm: string) => new Date(`${day}T${hhmm}:00+03:30`);

describe("isacoSlotDue", () => {
  it("08:00 and 14:00 Tehran", () => {
    expect(isacoSlotDue(tehran("2026-12-03", "08:00"), new Set())).toBe("2026-12-03 08");
    expect(isacoSlotDue(tehran("2026-12-03", "14:00"), new Set())).toBe("2026-12-03 14");
    expect(isacoSlotDue(tehran("2026-12-03", "07:59"), new Set())).toBeNull();
    expect(isacoSlotDue(tehran("2026-12-03", "11:00"), new Set())).toBeNull();
  });

  it("every day, Friday too", () => {
    expect(isacoSlotDue(tehran("2026-12-04", "08:05"), new Set())).toBe("2026-12-04 08"); // a Friday
  });

  it("a slot runs once", () => {
    expect(isacoSlotDue(tehran("2026-12-03", "08:01"), new Set(["2026-12-03 08"]))).toBeNull();
  });

  it("a late start is fine for 2 hours, not after", () => {
    expect(isacoSlotDue(tehran("2026-12-03", "09:59"), new Set())).toBe("2026-12-03 08");
    expect(isacoSlotDue(tehran("2026-12-03", "10:00"), new Set())).toBeNull();
  });

  it("uses the Tehran date, not the UTC one", () => {
    // 00:30 Tehran on the 4th is still the 3rd in UTC; no slot at that hour anyway, but 08:00 on the 4th:
    expect(isacoSlotDue(new Date("2026-12-04T04:30:00Z"), new Set())).toBe("2026-12-04 08");
  });
});

describe("robot texts", () => {
  it("never keep the sign-in values", () => {
    const t = maskSecrets("fill failed for user ali123 with pass S3cret!", ["ali123", "S3cret!", undefined]);
    expect(t).not.toContain("ali123");
    expect(t).not.toContain("S3cret!");
  });

  it("red line only while the newest robot run failed", () => {
    expect(robotFailureBanner(null)).toBeNull();
    expect(robotFailureBanner({ ok: true, error: "" })).toBeNull();
    expect(robotFailureBanner({ ok: false, error: "x" })).toBe("ربات ایساکو قیمت‌ها را نگرفت: x");
  });

  it("yellow line for the manager only, while big changes wait", () => {
    const waiting = { waiting: 5, approvedAt: null };
    expect(isacoWaitingBanner(waiting, true)).toBe("۵ تغییر بزرگ قیمت ایساکو منتظر تأیید است");
    expect(isacoWaitingBanner(waiting, false)).toBeNull();
    expect(isacoWaitingBanner({ waiting: 5, approvedAt: new Date() }, true)).toBeNull();
    expect(isacoWaitingBanner({ waiting: 0, approvedAt: null }, true)).toBeNull();
  });
});

describe("ISACO price report", () => {
  const goods = [
    { id: "a", code: "A1", name: "a", warehouseId: "w", purchasePriceToman: 100 },
    { id: "b", code: "B1", name: "b", warehouseId: "w", purchasePriceToman: 100 },
    { id: "c", code: "C1", name: "c", warehouseId: "w", purchasePriceToman: 100 },
    { id: "d", code: "D1", name: "d", warehouseId: "w", purchasePriceToman: 100 },
    { id: "e", code: "E1", name: "e", warehouseId: "other", purchasePriceToman: 100 },
  ];
  const prices = new Map<string, number | null>([
    ["A1", 110],
    ["B1", 100],
    ["C1", null],
  ]);

  it("every ISACO good gets what the run did to it", () => {
    const plan = planIsacoPrices("w", goods, prices);
    const rows = isacoReportRows("w", goods, prices, plan);
    expect(rows.map((r) => [r.productId, r.kind, r.oldToman, r.newToman])).toEqual([
      ["a", "changed", 100, 110],
      ["b", "same", 100, 100],
      ["c", "no_price", 100, null],
      ["d", "missing", 100, null],
    ]);
  });

  it("waiting big jumps are marked, and the sheet colours each group", () => {
    const plan = { apply: [], waiting: [{ id: "a", code: "A1", name: "a", oldToman: 100, newToman: 110 }], unchanged: 1, missing: 1, noPrice: 1 };
    const rows = isacoReportRows("w", goods, prices, plan).map((r) => ({ ...r, code: r.productId.toUpperCase(), name: r.productId }));
    expect(rows[0].kind).toBe("waiting");
    const s = isacoReportSheet("t", rows, false);
    expect(s.rows[4]).toEqual(["A", "a", 100, 110, 0.1, "تغییر بزرگ، منتظر تأیید"]);
    expect(s.rows[6].slice(2, 5)).toEqual([100, null, null]); // not found: no change to show
    expect(Object.values(s.fills)).toEqual(["orange", "yellow", "red", "red"]);
    expect(isacoReportSheet("t", rows, true).rows[4][5]).toBe("تغییر بزرگ، تأیید شد");
    // A big jump left out at approval (price changed meanwhile) says so, in red, and gets a count.
    const left = isacoReportSheet("t", [{ productId: "x", code: "X", name: "x", kind: "skipped", oldToman: 100, newToman: 300 }], true);
    expect(left.rows[4][5]).toBe("تغییر بزرگ، اعمال نشد (قیمت در این فاصله عوض شده بود)");
    expect(left.fills[4]).toBe("red");
    expect(left.rows[1]).toContain("تغییر بزرگ، اعمال نشد (قیمت در این فاصله عوض شده بود): 1");
    expect(s.rows[1].join()).not.toContain("اعمال نشد");
    expect(s.changeColumns).toEqual([4]);
  });

  it("price change: up, down, none", () => {
    expect(priceChange(200, 250)).toBe(0.25);
    expect(priceChange(200, 150)).toBe(-0.25);
    expect(priceChange(null, 150)).toBeNull();
    expect(priceChange(0, 150)).toBeNull();
    expect(priceChange(200, null)).toBeNull();
  });
});
