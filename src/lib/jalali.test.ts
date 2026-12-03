import { describe, expect, it } from "vitest";
import { gregorianToJalali, jalaliToGregorian, parseJalaliDate, toJalaliText } from "./jalali";

describe("jalali dates", () => {
  it("converts known days both ways", () => {
    expect(jalaliToGregorian(1405, 9, 12)).toEqual({ gy: 2026, gm: 12, gd: 3 });
    expect(gregorianToJalali(2026, 12, 3)).toEqual({ jy: 1405, jm: 9, jd: 12 });
    expect(jalaliToGregorian(1403, 1, 1)).toEqual({ gy: 2024, gm: 3, gd: 20 });
    expect(gregorianToJalali(2025, 3, 21)).toEqual({ jy: 1404, jm: 1, jd: 1 });
  });
  it("reads a typed date as the start of that day in Tehran", () => {
    expect(parseJalaliDate("۱۴۰۵/۰۹/۱۲")?.toISOString()).toBe("2026-12-02T20:30:00.000Z");
    expect(parseJalaliDate("1405-9-12")?.toISOString()).toBe("2026-12-02T20:30:00.000Z");
  });
  it("refuses dates that do not exist", () => {
    expect(parseJalaliDate("1405/07/31")).toBeNull();
    expect(parseJalaliDate("1405/13/01")).toBeNull();
    expect(parseJalaliDate("1404/12/30")).toBeNull(); // 1404 is not a leap year
    expect(parseJalaliDate("1403/12/30")).not.toBeNull(); // 1403 is
    expect(parseJalaliDate("دیروز")).toBeNull();
  });
  it("writes a moment as its Tehran day", () => {
    expect(toJalaliText(new Date("2026-12-02T20:30:00.000Z"))).toBe("1405/09/12");
    expect(toJalaliText(new Date("2026-12-02T20:29:00.000Z"))).toBe("1405/09/11");
  });
});
