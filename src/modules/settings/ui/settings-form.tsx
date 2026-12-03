"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveAccountingStartAction, saveGatewayTaxAction, saveSettingsAction } from "../actions";

export function SettingsForm({ supportPhone }: { supportPhone: string }) {
  const [state, formAction, pending] = useActionState(saveSettingsAction, {});
  return (
    <form action={formAction} className="grid max-w-md gap-3">
      <Label htmlFor="supportPhone">شماره پشتیبانی (برای تماس و پیام مشتری‌ها)</Label>
      <Input id="supportPhone" name="supportPhone" defaultValue={supportPhone} inputMode="tel" dir="ltr" required />
      {state.error && <p className="text-destructive text-sm">{state.error}</p>}
      {state.ok && !pending && <p className="text-sm text-green-700">ذخیره شد.</p>}
      <Button type="submit" disabled={pending} className="justify-self-start">
        ذخیره
      </Button>
    </form>
  );
}

/** Tax and VAT percent added when the shopper pays by gateway. */
export function GatewayTaxForm({ percent }: { percent: number }) {
  const [state, formAction, pending] = useActionState(saveGatewayTaxAction, {});
  return (
    <form action={formAction} className="grid max-w-md gap-3">
      <Label htmlFor="gatewayTaxPercent">مالیات و ارزش افزوده‌ی پرداخت با درگاه (درصد)</Label>
      <div className="flex items-center gap-2">
        <Input
          id="gatewayTaxPercent"
          name="gatewayTaxPercent"
          defaultValue={String(percent)}
          inputMode="numeric"
          dir="ltr"
          className="w-24"
          required
        />
        <span>٪</span>
      </div>
      <p className="text-muted-foreground text-xs">
        روی مبلغ فاکتور اضافه می‌شود، فقط وقتی مشتری درگاه را انتخاب کند. کارت به کارت بدون آن است.
      </p>
      {state.error && <p className="text-destructive text-sm">{state.error}</p>}
      {state.ok && !pending && <p className="text-sm text-green-700">ذخیره شد.</p>}
      <Button type="submit" disabled={pending} className="justify-self-start">
        ذخیره
      </Button>
    </form>
  );
}

/** «تاریخ شروع حسابداری» (#43): orders and manual lines before it are not counted. */
export function AccountingStartForm({ start }: { start: string }) {
  const [state, formAction, pending] = useActionState(saveAccountingStartAction, {});
  return (
    <form action={formAction} className="grid max-w-md gap-3">
      <Label htmlFor="accountingStart">تاریخ شروع حسابداری</Label>
      <Input id="accountingStart" name="accountingStart" defaultValue={start} placeholder="۱۴۰۵/۰۹/۱۲" dir="ltr" className="w-40" />
      <p className="text-muted-foreground text-xs">
        سفارش‌ها و سطرهای دستی قبل از این روز در حساب‌ها نمی‌آیند (پاک هم نمی‌شوند). خالی یعنی همه حساب شوند. روز شروع
        واقعی کار، این تاریخ را روی همان روز بگذارید.
      </p>
      {state.error && <p className="text-destructive text-sm">{state.error}</p>}
      {state.ok && !pending && <p className="text-sm text-green-700">ذخیره شد.</p>}
      <Button type="submit" disabled={pending} className="justify-self-start">
        ذخیره
      </Button>
    </form>
  );
}
