"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { switchWarehouseAction } from "../actions";
import { OFF_MODES, type OffMode } from "../rules";

/**
 * «خاموش کردن انبار» under a warehouse's panel button (#4). Pressing it asks what happens to the
 * goods (hidden, or «ناموجود»); an off warehouse shows a red «خاموش» with the mode and «روشن کردن انبار».
 */
export function WarehouseSwitch({ id, name, offMode }: { id: string; name: string; offMode: OffMode | null }) {
  const [asking, setAsking] = useState(false);
  const [mode, setMode] = useState<OffMode | "">("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const send = (m: OffMode | "on") => {
    const fd = new FormData();
    fd.set("id", id);
    fd.set("mode", m);
    setError("");
    start(async () => {
      const res = await switchWarehouseAction(fd);
      if (res.error) setError(res.error);
      else setAsking(false);
    });
  };

  if (offMode) {
    return (
      <div className="mt-2 flex w-40 flex-col gap-1">
        <span className="rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
          خاموش — {OFF_MODES.find((o) => o.value === offMode)?.label}
        </span>
        <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => send("on")}>
          روشن کردن انبار
        </Button>
        {error && <span className="text-destructive text-xs">{error}</span>}
      </div>
    );
  }

  if (!asking) {
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="mt-2 whitespace-nowrap"
        onClick={() => {
          setMode("");
          setError("");
          setAsking(true);
        }}
      >
        خاموش کردن انبار
      </Button>
    );
  }

  return (
    <fieldset className="mt-2 flex w-56 flex-col gap-1.5 rounded-md border border-red-300 bg-red-50 p-2 text-sm">
      <legend className="px-1 text-xs font-medium">بعد از خاموش شدن «{name}»:</legend>
      {OFF_MODES.map((o) => (
        <label key={o.value} className="flex items-center gap-1.5">
          <input type="radio" name={`off-${id}`} value={o.value} checked={mode === o.value} onChange={() => setMode(o.value)} />
          {o.label}
        </label>
      ))}
      <span className="flex gap-1.5">
        <Button type="button" size="sm" variant="destructive" disabled={pending || !mode} onClick={() => mode && send(mode)}>
          خاموش شود
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => setAsking(false)}>
          انصراف
        </Button>
      </span>
      {error && <span className="text-destructive text-xs">{error}</span>}
    </fieldset>
  );
}
