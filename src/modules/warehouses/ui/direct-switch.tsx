"use client";

import { useOptimistic, useState, useTransition } from "react";
import { directPurchaseAction } from "../actions";

/**
 * «خرید مستقیم» under a warehouse's buttons (#6): a tick box, green when on. A cart of only such
 * warehouses' goods (all priced, no note) is sent without staff confirmation.
 */
export function DirectSwitch({ id, on }: { id: string; on: boolean }) {
  const [shown, setShown] = useOptimistic(on);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="mt-2 flex w-40 flex-col gap-1">
      <label
        className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap ${shown ? "border-green-400 bg-green-100 text-green-900" : "hover:bg-muted"}`}
        title="سبدی که فقط کالای انبارهای «خرید مستقیم» دارد، همه قیمت دارند و توضیحات ندارد، بدون تأیید فروشنده ثبت می‌شود"
      >
        <input
          type="checkbox"
          checked={shown}
          disabled={pending}
          onChange={(e) => {
            const next = e.currentTarget.checked;
            const fd = new FormData();
            fd.set("id", id);
            fd.set("on", next ? "1" : "0");
            setError("");
            start(async () => {
              setShown(next);
              const res = await directPurchaseAction(fd);
              if (res.error) setError(res.error);
            });
          }}
        />
        خرید مستقیم
      </label>
      {error && <span className="text-destructive text-xs">{error}</span>}
    </div>
  );
}
