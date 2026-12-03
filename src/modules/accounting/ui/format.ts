// Display helpers for accounting screens. No DB; safe in client components.

import { groupFa } from "@/lib/money";

export const toman = (n: number) => `${groupFa(n)} تومان`;

/** What a line is, in words. A manual line says who paid by its sign. */
export function lineLabel(kind: string, amount: number): string {
  switch (kind) {
    case "order_share":
      return "سهم کالا از فروش";
    case "order_received":
      return "پول مشتری به کارت او واریز شد";
    case "share_reversed":
      return "لغو و برگشت پول";
    case "refund_cut":
      return "برگشت پول";
    case "supplier_change":
      return "عوض کردن تأمین‌کننده";
    case "void":
      return "باطل کردن";
    default:
      return amount < 0 ? "ما پرداختیم" : "او پرداخت کرد";
  }
}

/** One line of an account's report (`kindSummary`): a total by kind, in words. */
export function summaryLabel(kind: string, amount: number): string {
  switch (kind) {
    case "order_share":
      return "سهم کالاها از فروش";
    case "order_received":
      return "پول مشتری‌ها به کارت او";
    case "share_reversed":
      return "سفارش‌های لغو شده";
    case "refund_cut":
      return "برگشت پول به مشتری";
    case "supplier_change":
      return "عوض شدن تأمین‌کننده";
    default:
      return amount < 0 ? "پول‌هایی که ما دادیم (سطر دستی)" : "پول‌هایی که او داد (سطر دستی)";
  }
}

/** A balance in words: «۸۰/۰۰۰ تومان بدهکاری ما», «۲۰/۰۰۰ تومان بستانکاری ما», «صفر». */
export function balanceText(balance: number): string {
  if (balance === 0) return "صفر";
  return balance > 0 ? `${toman(balance)} بدهکاری ما` : `${toman(-balance)} بستانکاری ما`;
}

export const inputClass =
  "h-9 rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
