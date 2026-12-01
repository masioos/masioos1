"use client";

import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { groupFa } from "@/lib/money";
import { confirmCategoriesAction, moveToCategoryAction, type CategoryBulkState } from "../actions";
import {
  filterCategoryRows,
  NO_CATEGORY_ROW_FILTERS,
  sortGoodsByName,
  type CategoryQueue,
  type CategoryRow,
  type CategoryRowFilters,
  type StoredWord,
} from "../rules";
import { CategoryTree, type TreeNode } from "./category-tree";
import { WordSuggestions } from "./category-words";
import { EditCell } from "./goods-table";
import { selectClass } from "./options";

// «دسته‌بندی» (#27): the tree beside one work list. The list filters and sorts in the browser like
// «کالاها»; tick goods, then «تأیید» (the site's guess becomes confirmed) or «انتقال به…».

export function CategoryWorkspace({
  queue,
  rows,
  nodes,
  words,
}: {
  queue: CategoryQueue;
  rows: CategoryRow[];
  nodes: TreeNode[];
  words: StoredWord[];
}) {
  const [f, setF] = useState<CategoryRowFilters>(NO_CATEGORY_ROW_FILTERS);
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [target, setTarget] = useState("");
  const [result, setResult] = useState<CategoryBulkState>({});
  const [pending, start] = useTransition();
  const set = (k: keyof CategoryRowFilters) => (e: { currentTarget: { value: string } }) => setF({ ...f, [k]: e.currentTarget.value });

  const parentOf = useMemo(() => new Map(nodes.map((n) => [n.id, n.parentId])), [nodes]);
  const options = useMemo(() => {
    const mains = nodes.filter((n) => !n.parentId);
    return mains.flatMap((m) => [
      { id: m.id, label: m.name, main: true },
      ...nodes.filter((n) => n.parentId === m.id).map((s) => ({ id: s.id, label: `${m.name} › ${s.name}`, main: false })),
    ]);
  }, [nodes]);
  const label = useMemo(() => new Map(options.map((o) => [o.id, o.label])), [options]);
  const brands = useMemo(() => [...new Set(rows.map((r) => r.brandName ?? "-"))].sort((a, b) => a.localeCompare(b, "fa")), [rows]);
  const warehouses = useMemo(
    () => [...new Map(rows.map((r) => [r.warehouseId, r.warehouseName]))].sort((a, b) => a[1].localeCompare(b[1], "fa")),
    [rows],
  );
  const shown = useMemo(() => sortGoodsByName(filterCategoryRows(rows, f, parentOf), dir), [rows, f, parentOf, dir]);
  const filtered = Object.values(f).some(Boolean);

  // Only goods still shown count (after a filter or a save some may have left the list).
  const visible = new Set(shown.map((r) => r.id));
  const ticked = [...picked].filter((id) => visible.has(id));
  const all = shown.length > 0 && ticked.length === shown.length;
  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
  };

  const run = (action: (fd: FormData) => Promise<CategoryBulkState>, extra?: [string, string], only?: string) => {
    const fd = new FormData();
    // `only`: one row's «ویرایش دسته» (#36); otherwise the ticked goods.
    for (const id of only ? [only] : ticked) fd.append("ids", id);
    if (extra) fd.set(extra[0], extra[1]);
    setResult({});
    // Resolves with the answer, so one row's editor can stay open on an error.
    return new Promise<CategoryBulkState>((resolve) =>
      start(async () => {
        let res: CategoryBulkState;
        try {
          res = await action(fd);
        } catch {
          res = { error: "ذخیره نشد؛ دوباره امتحان کنید" };
        }
        setResult(res);
        // One row's save leaves the other ticks alone.
        if (res.ok && !only) setPicked(new Set());
        resolve(res);
      }),
    );
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[21rem_1fr]">
      <CategoryTree
        nodes={nodes}
        words={words}
        selected={f.category}
        onSelect={(id) => setF({ ...f, category: id })}
        total={rows.length}
      />

      <section className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-white p-2 shadow-sm">
          <span className="rounded-md bg-blue-50 px-2 py-1 text-sm">{groupFa(ticked.length)} انتخاب‌شده</span>
          {queue === "guess" && (
            <Button type="button" size="sm" disabled={pending || ticked.length === 0} onClick={() => run(confirmCategoriesAction)}>
              ✔ تأیید دسته‌ی پیشنهادی
            </Button>
          )}
          <span className="text-muted-foreground text-sm">یا</span>
          <select
            aria-label="دسته‌ی مقصد"
            className={selectClass}
            value={target}
            disabled={pending}
            onChange={(e) => setTarget(e.currentTarget.value)}
          >
            <option value="">— دسته را انتخاب کنید —</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pending || ticked.length === 0 || !target}
            onClick={() => run(moveToCategoryAction, ["categoryId", target])}
          >
            انتقال به این دسته
          </Button>
          {pending && <span className="text-muted-foreground text-sm">در حال ذخیره…</span>}
          {result.error && <span className="text-destructive text-sm">{result.error}</span>}
          {result.ok && !pending && <span className="text-sm text-green-700">✓ {result.message}</span>}
        </div>

        {result.ok && result.categoryId && (result.suggestions?.length ?? 0) > 0 && (
          <WordSuggestions
            key={JSON.stringify(result.suggestions)}
            categoryId={result.categoryId}
            categoryLabel={label.get(result.categoryId) ?? ""}
            suggestions={result.suggestions ?? []}
            ownerLabel={(id) => label.get(id) ?? ""}
            close={() => setResult({ ...result, suggestions: [] })}
          />
        )}

        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground">
            {filtered ? `${groupFa(shown.length)} از ${groupFa(rows.length)} کالا` : `${groupFa(rows.length)} کالا`}
          </span>
          {filtered && (
            <button type="button" className="text-primary underline" onClick={() => setF(NO_CATEGORY_ROW_FILTERS)}>
              پاک کردن فیلترها
            </button>
          )}
        </div>

        {/* dir=ltr outside, rtl inside: the scrollbar sits on the right. */}
        <div dir="ltr" className="max-h-[72vh] overflow-auto rounded-lg border">
          <table dir="rtl" className="w-full bg-[#fbf7f2] text-sm">
            <thead className="sticky top-0 z-10 bg-blue-100">
              <tr className="text-right">
                <th className="w-10 p-2 text-center">
                  <input
                    type="checkbox"
                    className="size-4"
                    aria-label="انتخاب همه"
                    title="انتخاب همه‌ی کالاهای نشان‌داده‌شده"
                    checked={all}
                    disabled={pending || shown.length === 0}
                    onChange={() => setPicked(all ? new Set() : new Set(shown.map((r) => r.id)))}
                  />
                </th>
                <th className="p-2">کد فنی</th>
                <th className="p-2">
                  <button type="button" className="font-bold" title="مرتب‌سازی الفبایی" onClick={() => setDir(dir === "asc" ? "desc" : "asc")}>
                    نام {dir === "asc" ? "(آ → ی) ▼" : "(ی → آ) ▲"}
                  </button>
                </th>
                <th className="p-2">برند</th>
                <th className="p-2">انبار</th>
                <th className="p-2 whitespace-nowrap">{queue === "guess" ? "دسته‌ی پیشنهادی" : "دسته"}</th>
                {queue === "confirmed" && <th className="p-2 whitespace-nowrap">ویرایش دسته</th>}
              </tr>
              <tr className="text-right">
                <th />
                <th className="p-1">
                  <Input value={f.code} onChange={set("code")} dir="ltr" placeholder="کد" aria-label="فیلتر کد فنی" className="h-8 w-36 bg-white" />
                </th>
                <th className="p-1">
                  <Input value={f.name} onChange={set("name")} placeholder="نام، مثلاً «لنت»" aria-label="فیلتر نام" className="h-8 bg-white" />
                </th>
                <th className="p-1">
                  <select value={f.brand} onChange={set("brand")} aria-label="فیلتر برند" className={`${selectClass} min-w-24 bg-white`}>
                    <option value="">همه</option>
                    {brands.map((b) => (
                      <option key={b} value={b}>
                        {b === "-" ? "بدون برند" : b}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="p-1">
                  <select value={f.warehouse} onChange={set("warehouse")} aria-label="فیلتر انبار" className={`${selectClass} min-w-24 bg-white`}>
                    <option value="">همه</option>
                    {warehouses.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="p-1">
                  <select value={f.category} onChange={set("category")} aria-label="فیلتر دسته" className={`${selectClass} min-w-32 max-w-56 bg-white`}>
                    <option value="">همه</option>
                    <option value="-">بدون دسته</option>
                    {options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </th>
                {queue === "confirmed" && <th />}
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr>
                  <td colSpan={queue === "confirmed" ? 7 : 6} className="text-muted-foreground p-4 text-center">
                    کالایی در این فهرست نیست.
                  </td>
                </tr>
              )}
              {shown.map((r) => (
                <tr key={r.id} className={`border-t border-[#ece3d6] align-top ${picked.has(r.id) ? "bg-blue-50" : ""}`}>
                  <td className="p-2 text-center">
                    <input
                      type="checkbox"
                      className="mt-2 size-4"
                      aria-label={`انتخاب ${r.name}`}
                      checked={picked.has(r.id)}
                      disabled={pending}
                      onChange={() => toggle(r.id)}
                    />
                  </td>
                  <td className="p-2">
                    <EditCell id={r.id} field="code" value={r.code} />
                  </td>
                  <td className="p-2">
                    <div className="flex w-full items-start gap-2">
                      <EditCell id={r.id} field="name" value={r.name} width="w-full min-w-64" />
                      <a className="text-primary mt-1.5 text-xs underline" href={`/admin/catalog/${r.id}`}>
                        ویرایش
                      </a>
                    </div>
                  </td>
                  <td className="p-2 pt-3.5">{r.brandName ?? "—"}</td>
                  <td className="p-2 pt-3.5">{r.warehouseName}</td>
                  <td className="p-2 pt-3.5 whitespace-nowrap">
                    {r.categoryId ? (
                      <span className={queue === "guess" ? "rounded bg-amber-100 px-1.5 py-0.5 text-amber-900" : ""}>
                        {label.get(r.categoryId) ?? ""}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  {queue === "confirmed" && (
                    <td className="p-2">
                      <RowCategoryEdit
                        current={r.categoryId}
                        options={options}
                        pending={pending}
                        save={(categoryId) => run(moveToCategoryAction, ["categoryId", categoryId], r.id)}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/** «ویرایش دسته» at the end of a row in «تأییدشده» (#36): pick a category and save, for this one good. */
function RowCategoryEdit({
  current,
  options,
  pending,
  save,
}: {
  current: string | null;
  options: { id: string; label: string }[];
  pending: boolean;
  save: (categoryId: string) => Promise<CategoryBulkState>;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(current ?? "");
  const [error, setError] = useState("");
  if (!open) {
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="mt-0.5 whitespace-nowrap"
        onClick={() => {
          // Each opening starts from the good's category now.
          setValue(current ?? "");
          setError("");
          setOpen(true);
        }}
      >
        ✎ ویرایش دسته
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <select
        aria-label="دسته‌ی تازه"
        className={`${selectClass} max-w-64 bg-white`}
        value={value}
        disabled={pending}
        onChange={(e) => setValue(e.currentTarget.value)}
      >
        <option value="">— دسته را انتخاب کنید —</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      <Button
        type="button"
        size="sm"
        disabled={pending || !value || value === current}
        onClick={async () => {
          setError("");
          const res = await save(value);
          if (res.ok) setOpen(false);
          else setError(res.error ?? "ذخیره نشد؛ دوباره امتحان کنید");
        }}
      >
        ذخیره
      </Button>
      <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => setOpen(false)}>
        انصراف
      </Button>
      {error && <span className="text-destructive basis-full text-xs">{error}</span>}
    </div>
  );
}
