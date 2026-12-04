"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveProductFitsAction } from "../actions";
import type { CarNode } from "../rules";

// «مناسبه» (#30): the cell «✅ تکمیل» / «❌ ناقص» in «کالاها», and the window it opens — the car
// tree like «فهرست‌ها» › «خودروها», with a tick on each car (all its types) and each type.

type Kids = Map<string | null, CarNode[]>;

/** Children by parent, in the manager's order. Built once per table. */
export function useCarKids(nodes: CarNode[]): Kids {
  return useMemo(() => {
    const m: Kids = new Map();
    for (const n of nodes) m.set(n.parentId, [...(m.get(n.parentId) ?? []), n]);
    for (const list of m.values()) list.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, "fa"));
    return m;
  }, [nodes]);
}

export function FitsCell({
  productId,
  productName,
  done,
  carIds,
  kids,
  manager,
  label,
}: {
  productId: string;
  productName: string;
  done: boolean;
  carIds: string[];
  kids: Kids;
  manager: boolean;
  /** The button's text; without it, «✅ تکمیل» / «❌ ناقص» (the goods table). */
  label?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // While a save runs, Escape does not close the window (its answer must be seen).
  const [saving, setSaving] = useState(false);
  return (
    <>
      <button
        type="button"
        className={
          label
            ? "rounded-lg border bg-white px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
            : `rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ${done ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`
        }
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {label ?? (done ? "✅ تکمیل" : "❌ ناقص")}
      </button>
      <dialog
        ref={dialog}
        dir="rtl"
        onClose={() => setOpen(false)}
        onCancel={(e) => {
          if (saving) e.preventDefault();
        }}
        className="m-auto w-[min(42rem,95vw)] rounded-xl border p-0 backdrop:bg-black/40"
      >
        {/* Mounted only while open: each opening starts from the product's saved ticks. */}
        {open && (
          <FitsForm
            productId={productId}
            productName={productName}
            carIds={carIds}
            kids={kids}
            manager={manager}
            onSaving={setSaving}
            close={() => dialog.current?.close()}
          />
        )}
      </dialog>
    </>
  );
}

/**
 * «خودروهای مناسب» on a good's edit page (#50): what is ticked now, and a button that opens the
 * same window as «مناسبه» in «کالاها». Saving there re-renders the page with the new list.
 */
export function ProductFits({
  productId,
  productName,
  done,
  carIds,
  cars,
  carNodes,
}: {
  productId: string;
  productName: string;
  done: boolean;
  carIds: string[];
  /** The ticked cars and types, labelled «کارخانه › خودرو › نوع». */
  cars: { id: string; label: string }[];
  carNodes: CarNode[];
}) {
  const kids = useCarKids(carNodes);
  return (
    <section className="flex flex-col gap-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold">خودروهای مناسب</h2>
        <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${done ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {done ? "✅ تکمیل" : "❌ ناقص"}
        </span>
      </div>
      {cars.length === 0 ? (
        <p className="text-muted-foreground text-sm">هنوز خودرویی انتخاب نشده.</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5 text-sm">
          {cars.map((c) => (
            <li key={c.id} className="rounded-md bg-[#fbf7f2] px-2 py-0.5">
              {c.label}
            </li>
          ))}
        </ul>
      )}
      <div>
        <FitsCell productId={productId} productName={productName} done={done} carIds={carIds} kids={kids} manager label="انتخاب خودروهای مناسب" />
      </div>
    </section>
  );
}

function FitsForm({
  productId,
  productName,
  carIds,
  kids,
  manager,
  onSaving,
  close,
}: {
  productId: string;
  productName: string;
  carIds: string[];
  kids: Kids;
  manager: boolean;
  onSaving: (saving: boolean) => void;
  close: () => void;
}) {
  const [ticked, setTicked] = useState(() => new Set(carIds));
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const makers = (kids.get(null) ?? []).filter((n) => n.kind === "maker");
  const term = q.trim();
  const has = (n: CarNode): boolean => n.name.includes(term) || (kids.get(n.id) ?? []).some(has);
  const shown = term ? makers.filter(has) : makers;
  // Cars with no maker yet (made from a file): often the product's own file car.
  const allLoose = (kids.get(null) ?? []).filter((n) => n.kind === "car");
  const loose = term ? allLoose.filter(has) : allLoose;
  const looseTicked = allLoose.reduce((sum, c) => sum + (ticked.has(c.id) ? 1 : 0) + tickedUnder(c), 0);
  // A maker row says how many of its cars and types are ticked, so closed rows still show it.

  function tickedUnder(n: CarNode): number {
    return (kids.get(n.id) ?? []).reduce((sum, c) => sum + (ticked.has(c.id) ? 1 : 0) + tickedUnder(c), 0);
  }

  const toggle = (id: string) => {
    const next = new Set(ticked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setTicked(next);
  };

  const tick = (n: CarNode) => (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        className="size-4"
        checked={ticked.has(n.id)}
        disabled={!manager || pending}
        onChange={() => toggle(n.id)}
      />
      <span className={n.kind === "car" ? "font-medium" : ""}>{n.name}</span>
    </label>
  );

  const car = (c: CarNode) => (
    <li key={c.id} className="flex flex-col gap-1">
      {tick(c)}
      {(kids.get(c.id) ?? []).length > 0 && (
        <ul className="flex flex-col gap-1 ps-6">
          {(kids.get(c.id) ?? []).map((t) => (
            <li key={t.id}>{tick(t)}</li>
          ))}
        </ul>
      )}
    </li>
  );

  return (
    <div className="flex max-h-[85vh] flex-col gap-3 p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">مناسب برای</h2>
        <p className="text-sm">{productName}</p>
        <p className="text-muted-foreground text-xs">
          تیک خودرو یعنی همه‌ی نوع‌هایش؛ تیک نوع یعنی فقط همان نوع. الان {ticked.size} انتخاب‌شده.
        </p>
      </div>
      <Input
        type="search"
        value={q}
        onChange={(e) => setQ(e.currentTarget.value)}
        placeholder="جست‌وجوی کارخانه، خودرو یا نوع"
        aria-label="جست‌وجوی خودرو"
      />
      {/* dir=ltr outside, rtl inside: the scrollbar sits on the right. */}
      <div dir="ltr" className="min-h-0 flex-1 overflow-auto rounded-lg border bg-[#fbf7f2] p-2">
        <ul dir="rtl" className="flex flex-col gap-1">
          {loose.length > 0 && (
            <li>
              <details open={!!term} className="rounded-md border bg-white">
                <summary className="flex cursor-pointer items-center gap-2 p-2">
                  <span className="font-medium">بدون کارخانه</span>
                  {looseTicked > 0 && <span className="rounded bg-green-100 px-1.5 text-xs text-green-800">{looseTicked} تیک</span>}
                </summary>
                <ul className="flex flex-col gap-1 p-2">{loose.map(car)}</ul>
              </details>
            </li>
          )}
          {shown.map((m) => {
            const count = tickedUnder(m);
            return (
              <li key={m.id}>
                <details open={!!term} className="rounded-md border bg-white">
                  <summary className="flex cursor-pointer items-center gap-2 p-2">
                    <span className="font-medium">{m.name}</span>
                    {count > 0 && <span className="rounded bg-green-100 px-1.5 text-xs text-green-800">{count} تیک</span>}
                  </summary>
                  <ul className="flex flex-col gap-2 border-t p-2">
                    {(kids.get(m.id) ?? [])
                      // While searching, a maker whose own name does not match shows only the matching cars.
                      .filter((n) => n.kind === "car" && (!term || m.name.includes(term) || has(n)))
                      .map(car)}
                    {(kids.get(m.id) ?? []).length === 0 && <li className="text-muted-foreground text-xs">خودرویی ندارد</li>}
                  </ul>
                </details>
              </li>
            );
          })}
          {shown.length === 0 && loose.length === 0 && <li className="text-muted-foreground p-2 text-sm">چیزی پیدا نشد.</li>}
        </ul>
      </div>
      {error && <p className="text-destructive text-sm">{error}</p>}
      <div className="flex gap-2">
        {manager && (
          <Button
            type="button"
            disabled={pending}
            onClick={() => {
              setError("");
              const fd = new FormData();
              fd.set("id", productId);
              for (const id of ticked) fd.append("carIds", id);
              onSaving(true);
              start(async () => {
                try {
                  const res = await saveProductFitsAction(fd);
                  if (res.error) setError(res.error);
                  else close();
                } catch {
                  setError("ذخیره نشد؛ دوباره «تکمیل شد» را بزنید");
                } finally {
                  onSaving(false);
                }
              });
            }}
          >
            {pending ? "در حال ذخیره…" : "تکمیل شد"}
          </Button>
        )}
        <Button type="button" variant="outline" disabled={pending} onClick={close}>
          بستن
        </Button>
      </div>
    </div>
  );
}
