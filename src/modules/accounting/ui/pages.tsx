import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { z } from "zod";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faDateTime } from "@/lib/date";
import { toJalaliText } from "@/lib/jalali";
import { kindSummary } from "../rules";
import { getAccount, listAccounts, listCounterparties, requireAccounting } from "../service";
import { ManualLineForm, VoidForm } from "./account-forms";
import { CounterpartyPicker } from "./counterparty-picker";
import { balanceText, lineLabel, summaryLabel, toman } from "./format";

/** Pages only the manager and sellers with «حسابداری» may open. */
export async function AccountingOnly({ children }: { children: ReactNode }) {
  await requireAccounting();
  return children;
}

type ReportLine = { label: string; amount: number };
/** A report line's amount: + (red) adds to what we owe, − (green) to what they owe us. */
type Report = { title: string; lines: ReportLine[]; empty: string; footer?: string; legend?: boolean };

/**
 * One box. Its report opens while the mouse is on it (or when it is tapped, on a phone). Plain CSS,
 * so no extra package: the box takes focus, and the report shows on hover or focus.
 */
function Box({ title, amount, tone, report }: { title: string; amount: number; tone: "red" | "green"; report: Report }) {
  const box = tone === "red" ? "border-red-200 bg-red-50 text-red-900" : "border-green-200 bg-green-50 text-green-900";
  const big = tone === "red" ? "text-red-800" : "text-green-800";
  return (
    <div tabIndex={0} className={`group relative cursor-help rounded-xl border p-3 outline-none focus-visible:ring-3 ${box}`}>
      <p className="text-sm">{title} <span className="text-xs opacity-60">ⓘ</span></p>
      <p className={`text-xl font-bold ${big}`}>{toman(amount)}</p>
      <div className="invisible absolute start-0 top-full z-30 mt-1 w-80 max-w-[85vw] rounded-lg border bg-white p-3 text-xs text-gray-900 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100">
        <p className="mb-2 font-bold">{report.title}</p>
        {report.lines.length === 0 ? (
          <p className="text-muted-foreground">{report.empty}</p>
        ) : (
          <ul className="grid gap-1">
            {report.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span>{l.label}</span>
                <span className={`whitespace-nowrap ${l.amount > 0 ? "text-red-800" : "text-green-800"}`}>
                  {toman(Math.abs(l.amount))}
                </span>
              </li>
            ))}
          </ul>
        )}
        {report.footer && <p className="mt-2 border-t pt-2 font-bold">{report.footer}</p>}
        {report.legend && (
          <p className="text-muted-foreground mt-1">
            <span className="text-red-800">قرمز</span> = بدهکاری ما بیشتر شد، <span className="text-green-800">سبز</span> = بستانکاری ما بیشتر شد
          </p>
        )}
      </div>
    </div>
  );
}

/** «مبلغ بدهکاری ما» and «مبلغ بستانکاری ما», always side by side, each with its report. */
function Boxes({ weOwe, theyOwe, reports }: { weOwe: number; theyOwe: number; reports: { weOwe: Report; theyOwe: Report } }) {
  return (
    <div className="grid max-w-xl grid-cols-2 gap-3">
      <Box title="مبلغ بدهکاری ما" amount={weOwe} tone="red" report={reports.weOwe} />
      <Box title="مبلغ بستانکاری ما" amount={theyOwe} tone="green" report={reports.theyOwe} />
    </div>
  );
}

/** `/admin/accounting`: every counterparty with its two amounts. */
export async function AccountsList() {
  await requireAccounting();
  const { accounts, weOwe, theyOwe, start } = await listAccounts();
  const people = await listCounterparties();
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/accounting/sales" className="text-primary w-fit text-sm font-medium hover:underline">
        دفتر فروش (اکسل و PDF) ←
      </Link>
      <Boxes
        weOwe={weOwe}
        theyOwe={theyOwe}
        reports={{
          weOwe: {
            title: "به این طرف حساب‌ها بدهکاریم:",
            empty: "به هیچ‌کس بدهکار نیستیم.",
            lines: accounts.filter((a) => a.weOwe > 0).sort((a, b) => b.weOwe - a.weOwe).map((a) => ({ label: a.name, amount: a.weOwe })),
          },
          theyOwe: {
            title: "این طرف حساب‌ها به ما بدهکارند:",
            empty: "هیچ‌کس به ما بدهکار نیست.",
            lines: accounts.filter((a) => a.theyOwe > 0).sort((a, b) => b.theyOwe - a.theyOwe).map((a) => ({ label: a.name, amount: -a.theyOwe })),
          },
        }}
      />
      <p className="text-muted-foreground text-xs">
        {start ? `از ${faDateTime(start)} حساب می‌شود (تاریخ شروع حسابداری در «تنظیمات»).` : "همه‌ی سفارش‌ها و سطرها حساب می‌شوند (تاریخ شروع حسابداری خالی است)."}
      </p>
      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>طرف حساب</TableHead>
              <TableHead>نوع</TableHead>
              <TableHead>مبلغ بدهکاری ما</TableHead>
              <TableHead>مبلغ بستانکاری ما</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((a) => (
              <TableRow key={a.id}>
                <TableCell>
                  <Link href={`/admin/accounting/${a.id}`} className="text-primary font-medium hover:underline">
                    {a.name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">{a.kind === "warehouse" ? "انبار" : "شخص"}</TableCell>
                <TableCell className={a.weOwe ? "font-medium text-red-800" : "text-muted-foreground"}>{toman(a.weOwe)}</TableCell>
                <TableCell className={a.theyOwe ? "font-medium text-green-800" : "text-muted-foreground"}>{toman(a.theyOwe)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <section className="flex flex-col gap-2">
        <h2 className="font-bold">طرف حساب تازه</h2>
        <p className="text-muted-foreground text-xs">انبارها خودشان اینجا هستند. برای شخصی که فقط با او حساب داریم، نامش را بنویسید.</p>
        <CounterpartyPicker name="none" people={people} label="نام" />
      </section>
    </div>
  );
}

/** `/admin/accounting/<id>`: one account, its lines (newest first), a manual line form. */
export async function AccountView({ id }: { id: string }) {
  const staff = await requireAccounting();
  const a = z.uuid().safeParse(id).success ? await getAccount(id) : null;
  if (!a) notFound();
  // Both boxes show how this balance is made up: + adds to what we owe, − to what they owe us.
  const accountReport: Report = {
    title: "این مانده از این‌ها درست شده:",
    empty: "هنوز سطری نیست.",
    lines: kindSummary(a.lines).map((s) => ({ label: summaryLabel(s.kind, s.amount), amount: s.amount })),
    footer: `مانده: ${balanceText(a.weOwe - a.theyOwe)}`,
    legend: true,
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{a.name}</h1>
        <span className="text-muted-foreground text-sm">{a.kind === "warehouse" ? "انبار" : "شخص"}</span>
        <Link href="/admin/accounting" className="text-primary text-sm hover:underline">
          همه‌ی حساب‌ها
        </Link>
      </div>
      <Boxes weOwe={a.weOwe} theyOwe={a.theyOwe} reports={{ weOwe: accountReport, theyOwe: accountReport }} />
      {a.unknownCost && (
        <p className="w-fit rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">
          بعضی کالاهای این حساب «قیمت خرید نامعلوم» دارند و صفر حساب شده‌اند.
        </p>
      )}
      <ManualLineForm counterpartyId={a.id} today={toJalaliText(new Date())} />
      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>تاریخ</TableHead>
              <TableHead>شرح</TableHead>
              <TableHead>بدهکاری ما +</TableHead>
              <TableHead>بستانکاری ما +</TableHead>
              <TableHead>مانده</TableHead>
              <TableHead>ثبت</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {a.lines.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground text-center">
                  هنوز سطری نیست.
                </TableCell>
              </TableRow>
            )}
            {a.lines.map((l) => (
              <TableRow key={l.id} className={l.voided ? "text-muted-foreground line-through" : ""}>
                <TableCell className="text-xs whitespace-nowrap">{faDateTime(l.at)}</TableCell>
                <TableCell className="max-w-96 text-sm whitespace-normal">
                  <span className="font-medium">{lineLabel(l.kind, l.amount)}</span>
                  {l.requestId && l.requestNumber !== null && (
                    <Link href={`/admin/requests/${l.requestId}`} className="text-primary ms-2 hover:underline">
                      درخواست {l.requestNumber.toLocaleString("fa-IR", { useGrouping: false })}
                    </Link>
                  )}
                  {l.unknownCost && <span className="ms-2 rounded bg-red-100 px-1 text-xs text-red-800">قیمت خرید نامعلوم</span>}
                  {l.description && <span className="text-muted-foreground block text-xs">{l.description}</span>}
                  {l.receiptFile && (
                    <a href={`/admin/accounting/receipts/${l.receiptFile}`} target="_blank" rel="noreferrer" className="text-primary text-xs underline">
                      عکس رسید
                    </a>
                  )}
                </TableCell>
                <TableCell className="text-red-800">{l.amount > 0 ? toman(l.amount) : ""}</TableCell>
                <TableCell className="text-green-800">{l.amount < 0 ? toman(-l.amount) : ""}</TableCell>
                <TableCell className="text-xs whitespace-nowrap">{balanceText(l.balanceAfter)}</TableCell>
                <TableCell className="text-muted-foreground text-xs">{l.createdByName || "سایت"}</TableCell>
                <TableCell>{l.canVoid && staff.role === "manager" && <VoidForm lineId={l.id} />}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
