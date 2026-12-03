import Image from "next/image";
import { ChatScroll } from "./chat-scroll";
import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { quantityTotal, rowProfit, rowTotal, seenByShopper, type ProfitRow, type Status } from "../rules";
import type { RequestDetails } from "../service";
import { fa, faDateTime, toman, UNIT_NAMES } from "./format";

const STATUS_COLORS: Record<Status, string> = {
  awaiting: "bg-amber-100 text-amber-900",
  confirmed: "bg-blue-100 text-blue-900",
  accepted: "bg-green-100 text-green-900",
  cancelled: "bg-muted text-muted-foreground",
  rejected: "bg-destructive/10 text-destructive",
  declined: "bg-muted text-muted-foreground",
  expired: "bg-muted text-muted-foreground",
  payment_sent: "bg-violet-100 text-violet-900",
  paid: "bg-emerald-100 text-emerald-900",
  collecting: "bg-sky-100 text-sky-900",
  shipped: "bg-green-200 text-green-900",
  refunded: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status, names }: { status: Status; names: Record<Status, string> }) {
  return <span className={`rounded-md px-2 py-0.5 text-sm font-medium ${STATUS_COLORS[status]}`}>{names[status]}</span>;
}

/** The staff «پرافیت» column: last, lighter, set a little apart from the others. */
export const profitCellClass = "text-muted-foreground border-s border-dashed ps-6";

/** A loss (negative profit) shows in red. */
const lossClass = "text-destructive";

/** One row's profit for staff, or «—» when unknown. */
export function ProfitCell({ row }: { row: ProfitRow }) {
  const p = rowProfit(row);
  return <TableCell className={`${profitCellClass} ${p !== null && p < 0 ? lossClass : ""}`}>{p === null ? "—" : toman(p)}</TableCell>;
}

/** Shown under a total that still misses some prices. */
export const UNPRICED_NOTE = "به‌اضافه‌ی قیمت کالاهایی که بعد از تأیید مشخص می‌شود";

/** The box goods tables sit in: border, rounded, light header. */
export const goodsBoxClass = "overflow-hidden rounded-xl border [&_thead]:bg-muted/50";

/** Numbered rows with the total inside the box. Shared by the shopper and staff pages (staff add the warehouse column). */
export function RowsTable({
  rows,
  total,
  hasUnpriced,
  warehouseNames,
  supplierNames,
  unknownCostRowIds,
  subtotal,
  discount,
  discountKind,
  discountValue,
  profit,
  staffView = false,
}: Pick<RequestDetails, "rows" | "total" | "hasUnpriced" | "subtotal" | "discount" | "discountKind" | "discountValue"> & {
  warehouseNames?: Record<string, string>;
  /** Staff: who really supplies each row (by row id), shown in place of the warehouse. */
  supplierNames?: Record<string, string>;
  /** Staff: rows counted as 0 in accounting, flagged «قیمت خرید نامعلوم». */
  unknownCostRowIds?: readonly string[];
  /** Staff only: adds the «پرافیت» column and its total. */
  profit?: { total: number; incomplete: boolean };
  /** Staff pages: adds «جمع تعداد» under the quantity column. */
  staffView?: boolean;
}) {
  if (rows.length === 0) return <p className="text-muted-foreground text-sm">این درخواست ردیف کالا ندارد.</p>;
  const hasDiscount = rows.some((r) => r.discountPercent > 0);
  const cols = 5 + (warehouseNames ? 1 : 0) + (hasDiscount ? 1 : 0);
  return (
    <div className={goodsBoxClass}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-center">ردیف</TableHead>
            <TableHead>کالا</TableHead>
            {warehouseNames && <TableHead>{supplierNames ? "تأمین‌کننده" : "انبار"}</TableHead>}
            <TableHead>تعداد</TableHead>
            <TableHead>قیمت واحد</TableHead>
            {hasDiscount && <TableHead>تخفیف</TableHead>}
            <TableHead>جمع</TableHead>
            {profit && <TableHead className={profitCellClass}>پرافیت</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={r.id} className={r.isUnavailable ? "text-muted-foreground line-through" : ""}>
              <TableCell className="text-center">{fa(i + 1)}</TableCell>
              <TableCell className="max-w-72 whitespace-normal">
                {r.name}
                {r.code && (
                  <span className="text-muted-foreground block text-end text-xs" dir="ltr">
                    {r.code}
                  </span>
                )}
                {r.isUnavailable && <span className="text-destructive ms-2 text-xs no-underline">ناموجود</span>}
                {unknownCostRowIds?.includes(r.id) && <span className="ms-2 rounded bg-red-100 px-1 text-xs text-red-800">قیمت خرید نامعلوم</span>}
              </TableCell>
              {warehouseNames && (
                <TableCell>{supplierNames?.[r.id] || (r.warehouseId ? warehouseNames[r.warehouseId] : "") || "—"}</TableCell>
              )}
              <TableCell>
                {fa(r.quantity)} {UNIT_NAMES[r.unit]}
              </TableCell>
              <TableCell>{r.priceToman === null ? "برای قیمت تماس بگیرید" : toman(r.priceToman)}</TableCell>
              {hasDiscount && <TableCell>{r.discountPercent > 0 ? `${fa(r.discountPercent)}٪` : "—"}</TableCell>}
              <TableCell>
                {r.priceToman === null || r.isUnavailable ? "—" : toman(rowTotal({ ...r, priceToman: r.priceToman }))}
              </TableCell>
              {profit && <ProfitCell row={r} />}
            </TableRow>
          ))}
        </TableBody>
        <TotalFooter
          cols={cols}
          total={total}
          hasUnpriced={hasUnpriced}
          discount={{ subtotal, amount: discount, label: discountLabel(discountKind, discountValue) }}
          profit={profit}
          quantity={staffView ? { col: warehouseNames ? 3 : 2, total: quantityTotal(rows) } : undefined}
        />
      </Table>
    </div>
  );
}

/** The «جمع کل» row at the bottom of a goods table. */
export function TotalFooter({
  cols,
  total,
  hasUnpriced,
  trailing = 0,
  discount,
  control,
  profit,
  quantity,
}: {
  cols: number;
  total: number;
  hasUnpriced: boolean;
  /** Empty cells after the total (a «ذخیره» or «حذف» column). */
  trailing?: number;
  /** The whole-invoice discount; its rows show only when it is more than zero. */
  discount?: { subtotal: number; amount: number; label: string };
  /** Shown beside «جمع کل» (the staff «تخفیف» box). */
  control?: ReactNode;
  /** Staff only: the «پرافیت» total under its column (the last one). */
  profit?: { total: number; incomplete: boolean };
  /** Staff only: the «تعداد» total under that column (`col` = its 0-based place). */
  quantity?: { col: number; total: number };
}) {
  const after = (
    <>
      {trailing > 0 && <TableCell colSpan={trailing} />}
      {profit && <TableCell className={profitCellClass} />}
    </>
  );
  return (
    <TableFooter>
      {discount && discount.amount > 0 && (
        <>
          <TableRow>
            <TableCell colSpan={cols - 1} className="text-end">
              جمع ردیف‌ها
            </TableCell>
            <TableCell>{toman(discount.subtotal)}</TableCell>
            {after}
          </TableRow>
          <TableRow>
            <TableCell colSpan={cols - 1} className="text-end text-green-700">
              {discount.label}
            </TableCell>
            <TableCell className="text-green-700">− {toman(discount.amount)}</TableCell>
            {after}
          </TableRow>
        </>
      )}
      <TableRow>
        {quantity ? (
          <>
            <TableCell colSpan={quantity.col} className="font-bold">
              <div className="flex items-center justify-between gap-x-4">
                <div>{control}</div>
                <span className="whitespace-nowrap">جمع تعداد</span>
              </div>
            </TableCell>
            <TableCell className="font-bold">{fa(quantity.total)}</TableCell>
            <TableCell colSpan={cols - 2 - quantity.col} className="text-end font-bold">
              جمع کل
            </TableCell>
          </>
        ) : (
          <TableCell colSpan={cols - 1} className="font-bold">
            <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-2">
              {control}
              <span>جمع کل</span>
            </div>
          </TableCell>
        )}
        <TableCell className="text-base font-bold">
          {toman(total)}
          {hasUnpriced && <span className="text-muted-foreground block text-xs font-normal whitespace-normal">{UNPRICED_NOTE}</span>}
        </TableCell>
        {trailing > 0 && <TableCell colSpan={trailing} />}
        {profit && (
          <TableCell className={`${profitCellClass} font-bold ${profit.total < 0 ? lossClass : ""}`}>
            {toman(profit.total)}
            {profit.incomplete && (
              <span className="block text-xs font-normal whitespace-normal">بدون ردیف‌هایی که پرافیت ندارند</span>
            )}
          </TableCell>
        )}
      </TableRow>
    </TableFooter>
  );
}

/** The conversation on a request. `viewer` decides whose messages are «you». */
export function Messages({
  messages,
  viewer,
  customerSeenAt = null,
  children,
}: Pick<RequestDetails, "messages"> & { viewer: "shopper" | "staff"; customerSeenAt?: Date | null; children?: ReactNode }) {
  if (messages.length === 0 && !children) return null;
  const title = viewer === "shopper" ? "گفتگو با فروشگاه" : "گفتگو با مشتری";
  const photoCount = messages.reduce((n, m) => n + m.photos.length, 0);
  return (
    <section className="overflow-hidden rounded-2xl border border-sky-200 shadow-sm">
      <header className="flex items-center justify-between gap-2 bg-gradient-to-l from-sky-600 to-sky-500 px-4 py-3 text-white">
        <h2 className="flex items-center gap-2 font-bold">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-white/20 text-base">
            💬
          </span>
          {title}
        </h2>
        <span className="text-xs text-sky-50">
          {fa(messages.length)} پیام{photoCount > 0 && ` · ${fa(photoCount)} عکس`}
        </span>
      </header>
      <ChatScroll
        count={messages.length}
        className="flex max-h-[32rem] flex-col gap-3 overflow-y-auto bg-sky-50/60 bg-[radial-gradient(circle_at_1px_1px,rgb(14_165_233/0.12)_1px,transparent_0)] [background-size:18px_18px] p-4"
      >
        {messages.length === 0 && <p className="text-muted-foreground py-6 text-center text-sm">هنوز پیامی نیست. اولین پیام را بنویسید.</p>}
        {messages.map((m) => {
          const mine = viewer === "shopper" ? m.fromShopper : !m.fromShopper;
          const who = m.fromShopper ? (viewer === "shopper" ? "شما" : "مشتری") : viewer === "staff" ? "فروشگاه (شما)" : "فروشگاه";
          return (
            <div key={m.id} className={`flex items-end gap-2 ${mine ? "flex-row" : "flex-row-reverse"}`}>
              <span
                aria-hidden
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${m.fromShopper ? "bg-amber-500" : "bg-sky-600"}`}
              >
                {m.fromShopper ? "م" : "ف"}
              </span>
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                  mine ? "rounded-br-sm bg-sky-600 text-white" : "rounded-bl-sm border border-amber-200 bg-white"
                }`}
              >
                <p className={`mb-0.5 text-xs font-bold ${mine ? "text-sky-100" : "text-amber-700"}`}>{who}</p>
                {m.body && <p className="leading-6 whitespace-pre-line">{m.body}</p>}
                {m.photos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.photos.map((p, i) => (
                      <a key={p} href={`/requests/message-photos/${p}`} target="_blank" rel="noreferrer" title="باز کردن عکس در اندازه‌ی بزرگ">
                        <Image
                          src={`/requests/message-photos/${p}`}
                          alt={`عکس ${fa(i + 1)} پیام`}
                          width={112}
                          height={112}
                          unoptimized
                          className="size-28 rounded-lg border-2 border-white/70 bg-white object-cover transition hover:scale-[1.03]"
                        />
                      </a>
                    ))}
                  </div>
                )}
                <p className={`mt-1 flex items-center justify-end gap-1.5 text-[11px] ${mine ? "text-sky-100" : "text-muted-foreground"}`}>
                  {faDateTime(m.createdAt)}
                  {/* Staff: did the shopper see the shop's message? */}
                  {viewer === "staff" &&
                    !m.fromShopper &&
                    (seenByShopper(m.createdAt, customerSeenAt) ? (
                      <span className="font-bold text-white" title="مشتری این پیام را دیده است">
                        ✓✓ دیده شد
                      </span>
                    ) : (
                      <span title="فرستاده شد؛ مشتری هنوز ندیده است">✓ هنوز دیده نشده</span>
                    ))}
                </p>
              </div>
            </div>
          );
        })}
      </ChatScroll>
      {children && <div className="border-t border-sky-200 bg-white p-3">{children}</div>}
    </section>
  );
}

/** «تخفیف فاکتور (۵٪)» or «تخفیف فاکتور». */
export function discountLabel(kind: RequestDetails["discountKind"], value: number): string {
  return kind === "percent" ? `تخفیف فاکتور (${fa(value)}٪)` : "تخفیف فاکتور";
}
