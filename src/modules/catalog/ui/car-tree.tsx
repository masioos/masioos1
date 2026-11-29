"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveCarNodeAction, setMakerVisibleAction } from "../actions";
import type { CarNode } from "../rules";

// «فهرست‌ها» › «خودروها» (#13): makers › cars › types. Each maker is a closed row with its tick
// «نمایش در سایت»; open it to rename, add cars (with their English code) and types.

const selectClass =
  "h-8 rounded-lg border border-input bg-background px-2 text-sm";

/** One row: rename an existing node, or (no node) add a new one under `parentId`. */
function NodeForm({
  kind,
  node,
  parentId,
  makers,
  placeholder,
}: {
  kind: CarNode["kind"];
  node?: CarNode;
  parentId?: string | null;
  /** Cars with no maker: a select to place them. */
  makers?: CarNode[];
  placeholder?: string;
}) {
  const [state, action, pending] = useActionState(saveCarNodeAction, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="kind" value={kind} />
      {node && <input type="hidden" name="id" value={node.id} />}
      {!makers && parentId && (
        <input type="hidden" name="parentId" value={parentId} />
      )}
      <Input
        key={`${node?.name ?? ""}-${state.ok ? "ok" : ""}`}
        name="name"
        aria-label="نام"
        defaultValue={node?.name}
        placeholder={placeholder}
        className="h-8 w-56"
        required
      />
      {kind === "car" && (
        <Input
          name="shortCode"
          aria-label="کد انگلیسی خودرو"
          title="برای کد کالاهای لیست قیمت، مثل RF.PR.012"
          placeholder="کد"
          dir="ltr"
          maxLength={5}
          defaultValue={node?.shortCode ?? ""}
          className="h-8 w-20 uppercase"
        />
      )}
      {makers && (
        <select
          name="parentId"
          aria-label="کارخانه"
          defaultValue=""
          className={selectClass}
        >
          <option value="">— بدون کارخانه —</option>
          {makers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      )}
      <Button
        type="submit"
        size="sm"
        variant={node ? "outline" : "default"}
        disabled={pending}
      >
        {node ? "ذخیره" : "افزودن"}
      </Button>
      {state.error && (
        <span className="text-destructive text-xs">{state.error}</span>
      )}
      {state.ok && !pending && node && (
        <span className="text-xs text-green-700">✓</span>
      )}
    </form>
  );
}

/** «نمایش در سایت»: saves as soon as it is ticked. */
function VisibleTick({ maker }: { maker: CarNode }) {
  const [on, setOn] = useState(maker.isVisible);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <input
        type="checkbox"
        className="size-4"
        aria-label={`نمایش ${maker.name} در سایت`}
        title="نمایش در سایت"
        checked={on}
        disabled={pending}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const next = e.currentTarget.checked;
          setOn(next);
          const fd = new FormData();
          fd.set("id", maker.id);
          fd.set("visible", String(next));
          setError("");
          start(async () => {
            const res = await setMakerVisibleAction(fd);
            if (res.error) {
              setOn(!next);
              setError(res.error);
            }
          });
        }}
      />
      {error && <span className="text-destructive text-xs">{error}</span>}
    </>
  );
}

export function CarTreeEditor({ nodes }: { nodes: CarNode[] }) {
  const [q, setQ] = useState("");
  const kids = useMemo(() => {
    const m = new Map<string | null, CarNode[]>();
    for (const n of nodes) m.set(n.parentId, [...(m.get(n.parentId) ?? []), n]);
    for (const list of m.values())
      list.sort(
        (a, b) => a.position - b.position || a.name.localeCompare(b.name, "fa"),
      );
    return m;
  }, [nodes]);
  const makers = (kids.get(null) ?? []).filter((n) => n.kind === "maker");
  const loose = (kids.get(null) ?? []).filter((n) => n.kind === "car");
  const term = q.trim();
  // A maker shows when its name, or one of its cars or types, has the searched words.
  const has = (n: CarNode): boolean =>
    n.name.includes(term) || (kids.get(n.id) ?? []).some(has);
  const shown = term ? makers.filter(has) : makers;
  const visible = makers.filter((m) => m.isVisible).length;

  return (
    <section className="flex flex-col gap-3 rounded-xl border p-4 lg:col-span-2">
      <h2 className="text-lg font-bold">خودروها</h2>
      <p className="text-muted-foreground text-xs">
        کارخانه › خودرو › نوع. فقط کارخانه‌های تیک‌خورده («نمایش در سایت») در
        فروشگاه دیده می‌شوند — الان {visible} از {makers.length}. کد انگلیسی هر
        خودرو برای کد کالاهای لیست قیمت است (مثل RF.PR.012).
      </p>
      <Input
        type="search"
        value={q}
        onChange={(e) => setQ(e.currentTarget.value)}
        placeholder="جست‌وجوی کارخانه، خودرو یا نوع"
        className="h-9 w-72"
      />

      {loose.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3">
          <h3 className="font-bold">بدون کارخانه ({loose.length})</h3>
          <p className="text-xs">
            این خودروها از فایل‌ها آمده‌اند و هنوز کارخانه ندارند؛ کارخانه‌شان
            را انتخاب و «ذخیره» کنید.
          </p>
          {loose.map((c) => (
            <NodeForm key={c.id} kind="car" node={c} makers={makers} />
          ))}
        </div>
      )}

      <ul className="flex flex-col gap-1">
        {shown.map((m) => {
          const cars = (kids.get(m.id) ?? []).filter((n) => n.kind === "car");
          return (
            <li key={m.id}>
              <details open={!!term} className="rounded-lg border">
                <summary className="flex cursor-pointer items-center gap-2 p-2">
                  <VisibleTick maker={m} />
                  <span className="font-medium">{m.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {cars.length > 0
                      ? `${cars.length} خودرو، ${cars.reduce((sum, c) => sum + (kids.get(c.id) ?? []).length, 0)} نوع`
                      : "بدون خودرو"}
                  </span>
                </summary>
                <div className="flex flex-col gap-3 border-t p-3">
                  <NodeForm kind="maker" node={m} />
                  {cars.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col gap-1 rounded-md border bg-[#fbf7f2] p-2"
                    >
                      <NodeForm kind="car" node={c} parentId={m.id} />
                      <ul className="flex flex-col gap-1 ps-6">
                        {(kids.get(c.id) ?? []).map((t) => (
                          <li key={t.id}>
                            <NodeForm kind="type" node={t} parentId={c.id} />
                          </li>
                        ))}
                        <li>
                          <NodeForm
                            kind="type"
                            parentId={c.id}
                            placeholder={`نوع تازه‌ی ${c.name}`}
                          />
                        </li>
                      </ul>
                    </div>
                  ))}
                  <NodeForm
                    kind="car"
                    parentId={m.id}
                    placeholder={`خودروی تازه‌ی ${m.name}`}
                  />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <NodeForm kind="maker" placeholder="کارخانه‌ی تازه" />
    </section>
  );
}
