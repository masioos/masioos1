import { describe, expect, it } from "vitest";
import {
  formatProfitPercent,
  newWarehouseSchema,
  normalizeCardNumber,
  parseProfitPercent,
  codePrefixSchema,
  moveInOrder,
  profitPercentSchema,
  setInfoSchema,
  effectiveShopState,
  switchSchema,
  directSchema,
} from "./rules";

describe("normalizeCardNumber", () => {
  it("turns Persian digits with dashes into 16 ASCII digits", () => {
    expect(normalizeCardNumber("۶۰۳۷-۹۹۷۵-۱۲۳۴-۵۶۷۸")).toBe("6037997512345678");
  });
});

describe("newWarehouseSchema", () => {
  const valid = {
    name: "انبار آقای الف",
    ownerName: "آقای الف",
    cardNumber: "6037 9975 1234 5678",
    cardHolder: "رضا احمدی",
    profitBp: "10",
  };

  it("accepts a valid warehouse and turns the profit into basis points", () => {
    const result = newWarehouseSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data?.profitBp).toBe(1000);
  });

  it("rejects a card number that is not 16 digits", () => {
    expect(newWarehouseSchema.safeParse({ ...valid, cardNumber: "1234" }).success).toBe(false);
    // The card holder is required (it is shown to shoppers who pay).
    expect(newWarehouseSchema.safeParse({ ...valid, cardHolder: "" }).success).toBe(false);
  });

  it("rejects a profit above 100", () => {
    expect(newWarehouseSchema.safeParse({ ...valid, profitBp: "101" }).success).toBe(false);
  });
});

describe("parseProfitPercent", () => {
  it("reads Persian digits: «۱۰» → 1000 bp", () => {
    expect(parseProfitPercent("۱۰")).toBe(1000);
  });
  it("reads decimals: 12.5 → 1250, «۱۲٫۵» → 1250, 0.25 → 25", () => {
    expect(parseProfitPercent("12.5")).toBe(1250);
    expect(parseProfitPercent("۱۲٫۵")).toBe(1250);
    expect(parseProfitPercent("۱۲/۵")).toBe(1250);
    expect(parseProfitPercent("0.25")).toBe(25);
  });
  it("accepts 0, 100 and a percent sign", () => {
    expect(parseProfitPercent("0")).toBe(0);
    expect(parseProfitPercent("100")).toBe(10_000);
    expect(parseProfitPercent("20%")).toBe(2000);
  });
  it("refuses −1, 101, three decimals and text", () => {
    expect(parseProfitPercent("-1")).toBeNull();
    expect(parseProfitPercent("101")).toBeNull();
    expect(parseProfitPercent("1.234")).toBeNull();
    expect(parseProfitPercent("ده")).toBeNull();
    expect(parseProfitPercent("")).toBeNull();
  });
});

describe("formatProfitPercent", () => {
  it("shows basis points as a short percent", () => {
    expect(formatProfitPercent(1000)).toBe("10");
    expect(formatProfitPercent(1250)).toBe("12.5");
    expect(formatProfitPercent(25)).toBe("0.25");
  });
});


describe("setInfoSchema", () => {
  const id = "6f1c2c1e-8a4b-4c55-9d7e-1a2b3c4d5e6f";
  it("needs a name and an owner of at least 2 letters", () => {
    expect(setInfoSchema.safeParse({ id, name: " انبار رضا ", ownerName: "رضا" }).success).toBe(true);
    expect(setInfoSchema.safeParse({ id, name: "ا", ownerName: "رضا" }).success).toBe(false);
    expect(setInfoSchema.safeParse({ id, name: "انبار", ownerName: "" }).success).toBe(false);
  });
});

describe("moveInOrder", () => {
  it("moves one place up or down, and not past the top or bottom", () => {
    expect(moveInOrder(["a", "b", "c"], "b", "up")).toEqual(["b", "a", "c"]);
    expect(moveInOrder(["a", "b", "c"], "b", "down")).toEqual(["a", "c", "b"]);
    expect(moveInOrder(["a", "b", "c"], "a", "up")).toEqual(["a", "b", "c"]);
    expect(moveInOrder(["a", "b", "c"], "c", "down")).toEqual(["a", "b", "c"]);
  });
});

describe("profitPercentSchema", () => {
  it("an empty box is 0%", () => {
    expect(profitPercentSchema.parse("")).toBe(0);
    expect(profitPercentSchema.parse("  ")).toBe(0);
    expect(profitPercentSchema.parse("5")).toBe(500);
  });
});

describe("codePrefixSchema", () => {
  const id = "6f1c2c1e-8a4b-4c55-9d7e-1a2b3c4d5e6f";
  it("1–5 English letters, upper case; empty is none", () => {
    expect(codePrefixSchema.parse({ id, codePrefix: " rf " }).codePrefix).toBe("RF");
    expect(codePrefixSchema.parse({ id, codePrefix: "" }).codePrefix).toBeNull();
    expect(codePrefixSchema.safeParse({ id, codePrefix: "RF1" }).success).toBe(false);
    expect(codePrefixSchema.safeParse({ id, codePrefix: "رف" }).success).toBe(false);
    expect(codePrefixSchema.safeParse({ id, codePrefix: "ABCDEF" }).success).toBe(false);
  });
});

describe("effectiveShopState (#4)", () => {
  const good = { isActive: true, isUnavailable: false };
  it("hidden: an active good is not shown; its «ناموجود» stays as it was", () => {
    expect(effectiveShopState(good, "hidden")).toEqual({ isActive: false, isUnavailable: false });
    expect(effectiveShopState({ isActive: true, isUnavailable: true }, "hidden")).toEqual({
      isActive: false,
      isUnavailable: true,
    });
  });
  it("unavailable: the good is shown with «ناموجود»", () => {
    expect(effectiveShopState(good, "unavailable")).toEqual({ isActive: true, isUnavailable: true });
  });
  it("unavailable: an inactive good stays hidden", () => {
    expect(effectiveShopState({ isActive: false, isUnavailable: false }, "unavailable").isActive).toBe(false);
  });
  it("on: the good's own flags win (inactive, or «ناموجود» by hand or sheet, stay so)", () => {
    expect(effectiveShopState(good, null)).toEqual(good);
    expect(effectiveShopState({ isActive: false, isUnavailable: true }, null)).toEqual({
      isActive: false,
      isUnavailable: true,
    });
    expect(effectiveShopState(good, undefined)).toEqual(good);
  });
});

describe("switchSchema (#4)", () => {
  const id = "00000000-0000-4000-8000-000000000001";
  it("takes hidden, unavailable and on", () => {
    for (const mode of ["hidden", "unavailable", "on"]) expect(switchSchema.safeParse({ id, mode }).success).toBe(true);
  });
  it("refuses anything else or no mode", () => {
    expect(switchSchema.safeParse({ id, mode: "off" }).success).toBe(false);
    expect(switchSchema.safeParse({ id }).success).toBe(false);
  });
});

describe("directSchema (#6)", () => {
  const id = "00000000-0000-4000-8000-000000000001";
  it("turns 1 / 0 into on / off", () => {
    expect(directSchema.parse({ id, on: "1" }).on).toBe(true);
    expect(directSchema.parse({ id, on: "0" }).on).toBe(false);
  });
  it("refuses a bad id with «انبار پیدا نشد», and anything else for on", () => {
    expect(directSchema.safeParse({ id: "x", on: "1" }).error?.issues[0]?.message).toBe("انبار پیدا نشد");
    expect(directSchema.safeParse({ id, on: "yes" }).success).toBe(false);
  });
});
