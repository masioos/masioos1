import Link from "next/link";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faDateTime } from "@/lib/date";
import { groupFa } from "@/lib/money";
import { requireLedgerViewer, salesLedger, type SalesLedger } from "../ledger";
import { CANCELLED_LABEL, LEDGER_HEADERS, ledgerRange, type LedgerRange } from "../rules";
import { PrintButton } from "./print-button";

// «دفتر فروش» (#44): the page, its print version and the Excel link share one table.

type Search = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;
const toman = (n: number) => `${groupFa(n)} تومان`;
const faNumber = (n: number) => n.toLocaleString("fa-IR", { useGrouping: false });
const faDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

async function load(searchParams: Search): Promise<{ range: LedgerRange; ledger: SalesLedger | null }> {
  await requireLedgerViewer();
  const q = await searchParams;
  const range = ledgerRange({ from: one(q.from), to: one(q.to) }, new Date());
  return { range, ledger: range.ok ? await salesLedger(range.from, range.toExclusive) : null };
}

const period = (r: LedgerRange) => `از ${faDigits(r.fromText)} تا ${faDigits(r.toText)}`;
const query = (r: LedgerRange) => `from=${encodeURIComponent(r.fromText)}&to=${encodeURIComponent(r.toText)}`;

function Totals({ ledger }: { ledger: SalesLedger }) {
  const t = ledger.totals;
  const boxes = [
    { label: "تعداد فاکتور", value: groupFa(ledger.lines.length) },
    { label: "جمع فروش", value: toman(t.amount) },
    { label: "جمع تخفیف", value: toman(t.discount) },
    { label: "جمع پرافیت", value: toman(t.profit) + (t.profitIncomplete ? " *" : "") },
    { label: "جمع برگشت داده شده", value: toman(t.refunded) },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {boxes.map((b) => (
        <div key={b.label} className="rounded-xl border p-3">
          <p className="text-muted-foreground text-xs">{b.label}</p>
          <p className="font-bold">{b.value}</p>
        </div>
      ))}
    </div>
  );
}

function LedgerTable({ ledger, links }: { ledger: SalesLedger; links: boolean }) {
  return (
    <div className="overflow-x-auto rounded-xl border print:overflow-visible">
      <Table>
        <TableHeader>
          <TableRow>
            {LEDGER_HEADERS.map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ledger.lines.length === 0 && (
            <TableRow>
              <TableCell colSpan={LEDGER_HEADERS.length} className="text-muted-foreground text-center">
                در این بازه سفارش پرداخت‌شده‌ای نیست.
              </TableCell>
            </TableRow>
          )}
          {ledger.lines.map((l) => (
            <TableRow key={l.requestId}>
              <TableCell className="text-xs whitespace-nowrap">{faDateTime(l.paidAt)}</TableCell>
              <TableCell>
                {links ? (
                  <Link href={`/admin/requests/${l.requestId}`} className="text-primary hover:underline">
                    {faNumber(l.number)}
                  </Link>
                ) : (
                  faNumber(l.number)
                )}
                {l.cancelled && <span className="ms-2 rounded bg-red-100 px-1 text-xs whitespace-nowrap text-red-800">{CANCELLED_LABEL}</span>}
              </TableCell>
              <TableCell>{l.shopper || "—"}</TableCell>
              <TableCell className="whitespace-nowrap">{toman(l.amount)}</TableCell>
              <TableCell className="whitespace-nowrap">{l.discount ? toman(l.discount) : "—"}</TableCell>
              <TableCell className="whitespace-nowrap">
                {toman(l.profit)}
                {l.profitIncomplete && " *"}
              </TableCell>
              <TableCell className="text-xs whitespace-normal" dir="auto">
                {l.cards || "—"}
              </TableCell>
              <TableCell className="whitespace-nowrap">{l.refunded ? toman(l.refunded) : "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow className="font-bold">
            <TableCell>جمع</TableCell>
            <TableCell>{groupFa(ledger.lines.length)}</TableCell>
            <TableCell />
            <TableCell className="whitespace-nowrap">{toman(ledger.totals.amount)}</TableCell>
            <TableCell className="whitespace-nowrap">{toman(ledger.totals.discount)}</TableCell>
            <TableCell className="whitespace-nowrap">
              {toman(ledger.totals.profit)}
              {ledger.totals.profitIncomplete && " *"}
            </TableCell>
            <TableCell />
            <TableCell className="whitespace-nowrap">{toman(ledger.totals.refunded)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

function Notes({ ledger }: { ledger: SalesLedger }) {
  return (
    <div className="text-muted-foreground flex flex-col gap-1 text-xs">
      <p>هر سفارش با تاریخی که پرداختش تأیید شد می‌آید؛ برگشت پول‌هایش هم کنار همان سفارش است.</p>
      <p>پرافیت سفارش «{CANCELLED_LABEL}» (لغو و برگشت پول) صفر حساب می‌شود.</p>
      {ledger.start && <p>از تاریخ شروع حسابداری ({faDateTime(ledger.start)}) به بعد.</p>}
      {ledger.totals.profitIncomplete && <p>* پرافیت بعضی کالاها معلوم نیست (قیمت خرید ندارند) و حساب نشده.</p>}
    </div>
  );
}

/** `/admin/accounting/sales`: dates, totals, the table, «دانلود اکسل» and «PDF چاپی». */
export async function SalesLedgerPage({ searchParams }: { searchParams: Search }) {
  const { range, ledger } = await load(searchParams);
  return (
    <div className="flex flex-col gap-6">
      <form method="get" className="flex flex-wrap items-end gap-3 text-sm">
        <label className="grid gap-1 text-xs">
          از
          <input name="from" defaultValue={range.fromText} dir="ltr" className="border-input h-9 w-32 rounded-lg border px-2 text-sm" />
        </label>
        <label className="grid gap-1 text-xs">
          تا
          <input name="to" defaultValue={range.toText} dir="ltr" className="border-input h-9 w-32 rounded-lg border px-2 text-sm" />
        </label>
        <button type="submit" className="bg-primary text-primary-foreground h-9 rounded-lg px-4">
          نمایش
        </button>
        {range.ok && (
          <>
            <a href={`/admin/accounting/sales/excel?${query(range)}`} className="h-9 rounded-lg border px-4 leading-9 hover:bg-gray-50">
              دانلود اکسل
            </a>
            <a href={`/admin/accounting/sales/print?${query(range)}`} target="_blank" rel="noreferrer" className="h-9 rounded-lg border px-4 leading-9 hover:bg-gray-50">
              PDF چاپی
            </a>
          </>
        )}
      </form>
      {!range.ok || !ledger ? (
        <p className="text-destructive text-sm">{range.ok ? "" : range.error}</p>
      ) : (
        <>
          <p className="text-sm font-medium">دفتر فروش {period(range)}</p>
          <Totals ledger={ledger} />
          <LedgerTable ledger={ledger} links />
          <Notes ledger={ledger} />
        </>
      )}
    </div>
  );
}

/** `/admin/accounting/sales/print`: the same table to print or save as PDF. */
export async function SalesLedgerPrint({ searchParams }: { searchParams: Search }) {
  const { range, ledger } = await load(searchParams);
  if (!range.ok || !ledger) return <p className="text-destructive text-sm">{range.ok ? "" : range.error}</p>;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">دفتر فروش {period(range)}</h1>
        <PrintButton />
      </div>
      <Totals ledger={ledger} />
      <LedgerTable ledger={ledger} links={false} />
      <Notes ledger={ledger} />
      <p className="text-muted-foreground text-xs">چاپ: {faDateTime(new Date())}</p>
    </div>
  );
}
