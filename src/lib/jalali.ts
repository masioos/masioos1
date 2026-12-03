// Persian (Jalali) calendar dates ↔ JavaScript dates, for date boxes staff type («۱۴۰۵/۰۹/۱۲»).
// Pure; safe in client components. The well-known arithmetic conversion (valid 1300–1500).

import { digitsOnly } from "./money";

function div(a: number, b: number) {
  return Math.floor(a / b);
}

/** Jalali year/month/day → Gregorian year/month (1–12)/day. */
export function jalaliToGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  const jy2 = jy + 1595;
  let days = -355668 + 365 * jy2 + div(jy2, 33) * 8 + div((jy2 % 33) + 3, 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * div(days, 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * div(--days, 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * div(days, 1461);
  days %= 1461;
  if (days > 365) {
    gy += div(days - 1, 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const leap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  const monthDays = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 1; gm <= 12 && gd > monthDays[gm]; gm++) gd -= monthDays[gm];
  return { gy, gm, gd };
}

/** Gregorian year/month (1–12)/day → Jalali year/month/day. */
export function gregorianToJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  const gDaysBefore = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) + gd + gDaysBefore[gm - 1];
  let jy = -1595 + 33 * div(days, 12053);
  days %= 12053;
  jy += 4 * div(days, 1461);
  days %= 1461;
  if (days > 365) {
    jy += div(days - 1, 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + div(days, 31) : 7 + div(days - 186, 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000; // Iran has no daylight saving since 2022.

/**
 * «۱۴۰۵/۰۹/۱۲» (Persian or Latin digits, «/», «-» or «.») → the start of that day in Tehran.
 * Null when it is not a real Jalali date between 1300 and 1500.
 */
export function parseJalaliDate(text: string): Date | null {
  const parts = text
    .trim()
    .split(/[/\-.\s]+/)
    .map((p) => digitsOnly(p));
  if (parts.length !== 3 || parts.some((p) => p === "")) return null;
  const [jy, jm, jd] = parts.map(Number);
  if (jy < 1300 || jy > 1500 || jm < 1 || jm > 12 || jd < 1 || jd > (jm <= 6 ? 31 : 30)) return null;
  const { gy, gm, gd } = jalaliToGregorian(jy, jm, jd);
  // Esfand 30 exists only in leap years: it must come back as the same Jalali date.
  const back = gregorianToJalali(gy, gm, gd);
  if (back.jy !== jy || back.jm !== jm || back.jd !== jd) return null;
  return new Date(Date.UTC(gy, gm - 1, gd) - TEHRAN_OFFSET_MS);
}

/** A moment → its Tehran day as «1405/09/12» (Latin digits, for a date box's value). */
export function toJalaliText(d: Date): string {
  const t = new Date(d.getTime() + TEHRAN_OFFSET_MS);
  const { jy, jm, jd } = gregorianToJalali(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  return `${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`;
}
