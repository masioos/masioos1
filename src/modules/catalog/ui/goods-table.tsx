"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { groupFa } from "@/lib/money";
import { Input } from "@/components/ui/input";
import { saveProductCellAction } from "../actions";
import {
  filterGoods,
  formatToman,
  NO_GOODS_FILTERS,
  sortGoodsByName,
  type CarNode,
  type GoodsFilters,
  type GoodsRow,
} from "../rules";
import { FitsCell, useCarKids } from "./fits-window";
import { FlagButton } from "./flag-button";
import { selectClass } from "./options";

// «کالاها» (#29): every product on one page, filtered and sorted here in the browser.
// The manager edits name and technical code in place; each saves by itself.

const price = (n: number | null) => (n === null ? "—" : formatToman(n));

/**
 * A name or code the manager types; saves by itself. A name saves 800 ms after typing stops or on
 * leaving the cell; a code only on leaving it (a half-typed code must not be saved).
 */
export function EditCell({
  id,
  field,
  value,
  width,
}: {
  id: string;
  field: "name" | "code";
  value: string;
  /** Width classes in place of the default. */
  width?: string;
}) {
  const [text, setText] = useState(value);
  const [saved, setSaved] = useState(value);
  const [msg, setMsg] = useState<{ ok?: boolean; error?: string }>({});
  const [focused, setFocused] = useState(false);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The latest typed text, and the value a save is sending now (so it is not sent twice).
  const typed = useRef(value);
  const sending = useRef<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  // A save elsewhere (a file, the full form) changes the value: show it only when this cell has
  // no typing of its own (not focused, nothing being saved, nothing unsaved).
  const [shownValue, setShownValue] = useState(value);
  if (value !== shownValue && !focused && !pending && text === saved) {
    setShownValue(value);
    setText(value);
    setSaved(value);
  }

  const save = (next: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (next.trim() === saved || next === sending.current) return;
    sending.current = next;
    const fd = new FormData();
    fd.set("id", id);
    fd.set("field", field);
    fd.set("value", next);
    start(async () => {
      const res = await saveProductCellAction(fd);
      sending.current = null;
      if (res.error) {
        setMsg({ error: res.error });
        return;
      }
      const v = res.value ?? next;
      setSaved(v);
      // Show the saved value (e.g. with « - ایساکو» added) only once the cell is left, and only if
      // nothing more was typed meanwhile: never move the cursor or undo typing.
      if (typed.current === next && document.activeElement !== input.current) {
        setText(v);
        typed.current = v;
      }
      setMsg({ ok: true });
    });
  };

  return (
    <div className={`flex flex-col gap-0.5 ${width ? "min-w-0 flex-1" : ""}`}>
      <Input
        ref={input}
        value={text}
        dir={field === "code" ? "ltr" : undefined}
        aria-label={field === "code" ? "کد فنی" : "نام"}
        aria-invalid={!!msg.error}
        className={`h-8 ${field === "code" ? "font-mono" : ""} ${width ?? (field === "code" ? "w-36" : "w-80 lg:w-[28rem]")}`}
        onFocus={() => setFocused(true)}
        onChange={(e) => {
          const next = e.currentTarget.value;
          typed.current = next;
          setText(next);
          setMsg({});
          if (timer.current) clearTimeout(timer.current);
          if (field === "name") timer.current = setTimeout(() => save(next), 800);
        }}
        onBlur={() => {
          setFocused(false);
          save(typed.current);
        }}
      />
      {field === "code" && (focused || text !== saved) && (
        <span className="text-xs text-amber-700">این کد در فایل انبار هم باید همین باشد</span>
      )}
      {pending && <span className="text-muted-foreground text-xs">در حال ذخیره…</span>}
      {!pending && msg.error && <span className="text-destructive text-xs">{msg.error}</span>}
      {!pending && msg.ok && <span className="text-xs text-green-700">✓ ذخیره شد</span>}
    </div>
  );
}

export function GoodsTable({
  rows,
  carNodes,
  manager,
  showPurchase,
}: {
  rows: GoodsRow[];
  /** The whole car tree, for the «مناسبه» window (#30). */
  carNodes: CarNode[];
  manager: boolean;
  showPurchase: boolean;
}) {
  const kids = useCarKids(carNodes);
  const [f, setF] = useState<GoodsFilters>(NO_GOODS_FILTERS);
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const set = (k: keyof GoodsFilters) => (e: { currentTarget: { value: string } }) =>
    setF({ ...f, [k]: e.currentTarget.value });

  const brands = useMemo(() => [...new Set(rows.map((r) => r.brandName ?? "-"))].sort((a, b) => a.localeCompare(b, "fa")), [rows]);
  const warehouses = useMemo(() => {
    const m = new Map(rows.map((r) => [r.warehouseId, r.warehouseName]));
    return [...m].sort((a, b) => a[1].localeCompare(b[1], "fa"));
  }, [rows]);
  const shown = useMemo(() => sortGoodsByName(filterGoods(rows, f), dir), [rows, f, dir]);
  const filtered = Object.values(f).some(Boolean);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3 text-sm">
        <span className="text-muted-foreground">
          {filtered ? `${groupFa(shown.length)} از ${groupFa(rows.length)} کالا` : `${groupFa(rows.length)} کالا`}
        </span>
        {filtered && (
          <button type="button" className="text-primary underline" onClick={() => setF(NO_GOODS_FILTERS)}>
            پاک کردن فیلترها
          </button>
        )}
      </div>
      {/* dir=ltr outside, rtl inside: the scrollbar sits on the right. */}
      <div dir="ltr" className="max-h-[75vh] overflow-auto rounded-lg border">
        <table dir="rtl" className="w-full bg-[#fbf7f2] text-sm">
          <thead className="sticky top-0 z-10 bg-blue-100">
            <tr className="text-right">
              <th className="p-2">کد فنی</th>
              <th className="p-2">
                <button
                  type="button"
                  className="font-bold"
                  title="مرتب‌سازی الفبایی"
                  onClick={() => setDir(dir === "asc" ? "desc" : "asc")}
                >
                  نام {dir === "asc" ? "(آ → ی) ▼" : "(ی → آ) ▲"}
                </button>
              </th>
              <th className="p-2">برند</th>
              <th className="p-2">انبار</th>
              {showPurchase && <th className="p-2">قیمت خرید</th>}
              <th className="p-2">قیمت سایت</th>
              <th className="p-2">مناسبه</th>
              <th className="p-2">وضعیت</th>
              <th className="p-2">موجودی</th>
            </tr>
            <tr className="text-right">
              <th className="p-1">
                <Input value={f.code} onChange={set("code")} dir="ltr" placeholder="کد" aria-label="فیلتر کد فنی" className="h-8 w-36 bg-white" />
              </th>
              <th className="p-1">
                <Input value={f.name} onChange={set("name")} placeholder="نام" aria-label="فیلتر نام" className="h-8 bg-white" />
              </th>
              <th className="p-1">
                <select value={f.brand} onChange={set("brand")} aria-label="فیلتر برند" className={`${selectClass} bg-white`}>
                  <option value="">همه</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b === "-" ? "بدون برند" : b}
                    </option>
                  ))}
                </select>
              </th>
              <th className="p-1">
                <select value={f.warehouse} onChange={set("warehouse")} aria-label="فیلتر انبار" className={`${selectClass} bg-white`}>
                  <option value="">همه</option>
                  {warehouses.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </th>
              {showPurchase && <th />}
              <th />
              <th className="p-1">
                <select value={f.fits} onChange={set("fits")} aria-label="فیلتر مناسبه" className={`${selectClass} bg-white`}>
                  <option value="">همه</option>
                  <option value="todo">❌ ناقص</option>
                  <option value="done">✅ تکمیل</option>
                </select>
              </th>
              <th className="p-1">
                <select value={f.status} onChange={set("status")} aria-label="فیلتر وضعیت" className={`${selectClass} bg-white`}>
                  <option value="">همه</option>
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                </select>
              </th>
              <th className="p-1">
                <select value={f.stock} onChange={set("stock")} aria-label="فیلتر موجودی" className={`${selectClass} bg-white`}>
                  <option value="">همه</option>
                  <option value="available">موجود</option>
                  <option value="unavailable">ناموجود</option>
                </select>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr>
                <td colSpan={showPurchase ? 9 : 8} className="p-4 text-center">
                  کالایی پیدا نشد.
                </td>
              </tr>
            )}
            {shown.map((p) => (
              <tr key={p.id} className="border-t border-[#ece3d6] align-top">
                <td className="p-2">
                  {manager ? (
                    <EditCell id={p.id} field="code" value={p.code} />
                  ) : (
                    <span dir="ltr" className="font-mono">
                      {p.code}
                    </span>
                  )}
                </td>
                <td className="p-2">
                  {manager ? (
                    <div className="flex items-start gap-2">
                      <EditCell id={p.id} field="name" value={p.name} />
                      <Link className="text-primary mt-1.5 text-xs underline" href={`/admin/catalog/${p.id}`}>
                        ویرایش
                      </Link>
                    </div>
                  ) : (
                    p.name
                  )}
                </td>
                <td className="p-2">{p.brandName ?? "—"}</td>
                <td className="p-2">{p.warehouseName}</td>
                {showPurchase && <td className="p-2">{price(p.purchasePriceToman)}</td>}
                <td className="p-2">{price(p.shopPriceToman)}</td>
                <td className="p-2">
                  <FitsCell
                    productId={p.id}
                    productName={p.name}
                    done={p.fitsDone}
                    carIds={p.carIds}
                    kids={kids}
                    manager={manager}
                  />
                </td>
                <td className="p-2">
                  {manager ? <FlagButton id={p.id} flag="isActive" value={p.isActive} /> : p.isActive ? "فعال" : "غیرفعال"}
                </td>
                <td className="p-2">
                  {manager ? (
                    <FlagButton id={p.id} flag="isUnavailable" value={p.isUnavailable} />
                  ) : p.isUnavailable ? (
                    "ناموجود"
                  ) : (
                    "موجود"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
