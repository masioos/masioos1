import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { faDateTime } from "@/lib/date";
import { xlsxBytes } from "@/lib/xlsx";
import { getCurrentStaff } from "@/modules/staff";
import { isacoReportSheet } from "./rules";
import { catalogIsacoReportRows, catalogProducts } from "./schema";
import { lastIsacoRun } from "./service";

// «دانلود گزارش» (#22): the newest ISACO price run as a coloured Excel file — green changed,
// orange big changes, yellow same price, red not found / no price. Manager only.

export async function isacoReportXlsx(): Promise<{ name: string; bytes: Uint8Array } | null> {
  const staff = await getCurrentStaff();
  if (!staff || staff.role !== "manager") return null;
  const run = await lastIsacoRun();
  if (!run) return null;
  const rows = await db
    .select({
      productId: catalogIsacoReportRows.productId,
      kind: catalogIsacoReportRows.kind,
      oldToman: catalogIsacoReportRows.oldToman,
      newToman: catalogIsacoReportRows.newToman,
      code: catalogProducts.code,
      name: catalogProducts.name,
    })
    .from(catalogIsacoReportRows)
    .innerJoin(catalogProducts, eq(catalogProducts.id, catalogIsacoReportRows.productId))
    .where(eq(catalogIsacoReportRows.runId, run.id))
    .orderBy(asc(catalogProducts.code));
  const who = run.staffName || "ربات ایساکو";
  const title = `گزارش قیمت ایساکو — ${faDateTime(run.at)} — ${who}`;
  const day = run.at.toISOString().slice(0, 16).replace(/[-:T]/g, "");
  return {
    name: `isaco-prices-${day}.xlsx`,
    bytes: xlsxBytes({ name: "گزارش قیمت ایساکو", rightToLeft: true, ...isacoReportSheet(title, rows, !!run.approvedAt) }),
  };
}
