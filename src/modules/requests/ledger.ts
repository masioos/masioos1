import "server-only";
import { and, asc, eq, gte, inArray, isNotNull, lt } from "drizzle-orm";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/db/client";
import { groupCard } from "@/lib/card";
import { xlsxBytes } from "@/lib/xlsx";
import { getCustomersByIds } from "@/modules/customers";
import { getAccountingStart } from "@/modules/settings";
import { canSee, getCurrentStaff, requireStaff } from "@/modules/staff";
import { listWarehouses } from "@/modules/warehouses";
import { ledgerAmounts, ledgerSheet, ledgerTotals, type LedgerAmounts, type LedgerLine } from "./rules";
import { requestsPayments, requestsRefunds, requestsRequests, requestsRows } from "./schema";

// «دفتر فروش» (#44): every request that became paid in a period, with the request page's numbers.
// Lives in requests because it reads only requests' tables; it is placed on accounting's pages.

export type SalesLedger = { lines: LedgerLine[]; totals: LedgerAmounts; start: Date | null };

/** Staff who may open accounting (#43) may open the ledger; anyone else goes back to the requests. */
export async function requireLedgerViewer() {
  const staff = await requireStaff();
  if (!canSee(staff, "accounting")) redirect("/admin/requests");
  return staff;
}

/** The ledger's lines between `from` and `toExclusive`, never before «تاریخ شروع حسابداری». */
export async function salesLedger(from: Date, toExclusive: Date): Promise<SalesLedger> {
  await connection();
  const start = await getAccountingStart();
  const since = start && start.getTime() > from.getTime() ? start : from;
  const requests = await db
    .select()
    .from(requestsRequests)
    .where(and(isNotNull(requestsRequests.paidAt), gte(requestsRequests.paidAt, since), lt(requestsRequests.paidAt, toExclusive)))
    .orderBy(asc(requestsRequests.paidAt), asc(requestsRequests.number));
  if (requests.length === 0) return { lines: [], totals: ledgerTotals([]), start };
  const ids = requests.map((r) => r.id);
  const [rows, payments, refunds, shoppers, warehouses] = await Promise.all([
    db.select().from(requestsRows).where(inArray(requestsRows.requestId, ids)),
    db
      .select({ requestId: requestsPayments.requestId, payeeCard: requestsPayments.payeeCard })
      .from(requestsPayments)
      .where(and(inArray(requestsPayments.requestId, ids), eq(requestsPayments.verdict, "confirmed")))
      .orderBy(asc(requestsPayments.createdAt)),
    db
      .select({ requestId: requestsRefunds.requestId, amountToman: requestsRefunds.amountToman })
      .from(requestsRefunds)
      .where(inArray(requestsRefunds.requestId, ids)),
    getCustomersByIds([...new Set(requests.map((r) => r.customerId))]),
    listWarehouses(),
  ]);
  const cardOwner = new Map(warehouses.map((w) => [w.cardNumber, w.name]));
  const lines = requests.map((r): LedgerLine => {
    const cards = [...new Set(payments.filter((p) => p.requestId === r.id).map((p) => p.payeeCard))];
    return {
      requestId: r.id,
      cancelled: r.status === "refunded",
      number: r.number,
      paidAt: r.paidAt ?? r.updatedAt,
      shopper: shoppers.get(r.customerId)?.fullName ?? "",
      cards: cards.map((c) => `${groupCard(c)} (${cardOwner.get(c) ?? "کارت ناشناس"})`).join("، "),
      ...ledgerAmounts({
        rows: rows.filter((x) => x.requestId === r.id),
        discountKind: r.discountKind,
        discountValue: r.discountValue,
        refunds: refunds.filter((x) => x.requestId === r.id),
        cancelled: r.status === "refunded",
      }),
    };
  });
  return { lines, totals: ledgerTotals(lines), start };
}

/** The ledger as an .xlsx file, for staff who may see accounting only (null for anyone else). */
export async function salesLedgerXlsx(from: Date, toExclusive: Date, period: string): Promise<Uint8Array | null> {
  const staff = await getCurrentStaff();
  if (!staff || !canSee(staff, "accounting")) return null;
  const { lines, totals, start } = await salesLedger(from, toExclusive);
  return xlsxBytes({ name: "دفتر فروش", rightToLeft: true, ...ledgerSheet(lines, totals, period, start) });
}
