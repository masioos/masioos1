"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { addManualLineAction, voidLineAction } from "../actions";
import { MANUAL_DIRECTIONS } from "../rules";
import { inputClass } from "./format";

/** «سطر دستی» on one account: date, amount, who paid, description, optional receipt photo. */
export function ManualLineForm({ counterpartyId, today }: { counterpartyId: string; today: string }) {
  const [state, formAction, pending] = useActionState(addManualLineAction, {});
  const v = state.error ? (state.values ?? {}) : {};
  return (
    <form
      key={state.attempt ?? 0}
      action={formAction}
      className="bg-muted/30 flex flex-wrap items-end gap-3 rounded-xl border border-dashed p-3 text-sm"
    >
      <input type="hidden" name="counterpartyId" value={counterpartyId} />
      <p className="w-full font-bold">سطر دستی (پول بیرون از سایت، یا مانده‌ی اول)</p>
      <label className="grid gap-1 text-xs">
        تاریخ
        <input name="date" defaultValue={v.date || today} dir="ltr" className={`${inputClass} w-28`} required />
      </label>
      <label className="grid gap-1 text-xs">
        مبلغ (تومان)
        <input name="amount" defaultValue={v.amount} inputMode="numeric" dir="ltr" className={`${inputClass} w-36`} required />
      </label>
      <fieldset className="grid gap-1 text-xs">
        <legend>چه کسی پرداخت کرد</legend>
        <span className="flex gap-3 pt-1">
          {MANUAL_DIRECTIONS.map((d) => (
            <label key={d.value} className="flex items-center gap-1 text-sm">
              <input type="radio" name="direction" value={d.value} defaultChecked={v.direction === d.value} required />
              {d.label}
            </label>
          ))}
        </span>
      </fieldset>
      <label className="grid min-w-64 flex-1 gap-1 text-xs">
        توضیح (از کجا، برای چه)
        <input name="description" defaultValue={v.description} className={inputClass} placeholder="مثلاً واریز از حساب ملت" required />
      </label>
      <label className="grid gap-1 text-xs">
        عکس رسید (اختیاری)
        <input type="file" name="receipt" accept="image/jpeg,image/png,image/webp" className="text-xs" />
      </label>
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "در حال ثبت…" : "ثبت سطر"}
      </Button>
      {state.error && <p className="text-destructive w-full">{state.error}</p>}
      {state.ok && !pending && <p className="w-full text-green-700">ثبت شد.</p>}
    </form>
  );
}

/** «باطل کردن» (manager): asks the reason, then makes the opposite line. */
export function VoidForm({ lineId }: { lineId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(voidLineAction, {});
  if (!open) {
    return (
      <Button type="button" size="xs" variant="outline" onClick={() => setOpen(true)}>
        باطل کردن
      </Button>
    );
  }
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-1">
      <input type="hidden" name="lineId" value={lineId} />
      <input name="reason" placeholder="دلیل" className={`${inputClass} w-40`} required />
      <Button type="submit" size="xs" variant="destructive" disabled={pending}>
        باطل شود
      </Button>
      <Button type="button" size="xs" variant="ghost" onClick={() => setOpen(false)}>
        انصراف
      </Button>
      {state.error && <span className="text-destructive w-full text-xs">{state.error}</span>}
    </form>
  );
}
