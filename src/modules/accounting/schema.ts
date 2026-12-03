import { sql } from "drizzle-orm";
import { bigint, boolean, index, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { staffUsers } from "@/modules/staff/schema";
import { warehouses } from "@/modules/warehouses/schema";

// Tables owned by the accounting module (#43). Foreign keys to other modules' tables are
// schema-level links only. Requests and their rows are referred to by id without a foreign key:
// accounting never depends on the requests module (requests writes its lines here).

const ts = (name: string) => timestamp(name, { withTimezone: true });

/**
 * Someone we keep a money account with (طرف حساب): one per warehouse (made from the warehouses
 * list, its name follows the warehouse) and people typed on free rows (name only).
 */
export const accountingCounterparties = pgTable(
  "accounting_counterparties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind", { enum: ["warehouse", "person"] }).notNull(),
    warehouseId: uuid("warehouse_id")
      .unique()
      .references(() => warehouses.id),
    name: text("name").notNull(),
    // rules.normalizeName(name): two people may not share it.
    nameKey: text("name_key").notNull(),
    createdBy: uuid("created_by").references(() => staffUsers.id),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("accounting_counterparties_person_name").on(t.nameKey).where(sql`${t.kind} = 'person'`)],
);

export const lineKinds = [
  // A paid order: what we owe a supplier for its rows (+).
  "order_share",
  // A paid order: the money that landed on this warehouse's card (−).
  "order_received",
  // «لغو و برگشت پول»: what was left of a supplier's share in that order, taken back (−).
  "share_reversed",
  // A partial refund for this supplier's good (−).
  "refund_cut",
  // «عوض کردن تأمین‌کننده»: − on the old supplier, + on the new one.
  "supplier_change",
  // Typed by staff: money moved outside the site, an opening balance.
  "manual",
  // «باطل کردن» of a manual line: its opposite.
  "void",
] as const;

/**
 * One line of a counterparty's account. amount > 0: we owe them more; < 0: they owe us more.
 * Never edited or deleted; a wrong manual line gets a «void» line (voidsLineId).
 */
export const accountingLines = pgTable(
  "accounting_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    counterpartyId: uuid("counterparty_id")
      .notNull()
      .references(() => accountingCounterparties.id),
    // When it happened: the order's paid time, the refund time, or the date typed on a manual line.
    // «تاریخ شروع حسابداری» is compared with this.
    at: ts("at").notNull(),
    kind: text("kind", { enum: lineKinds }).notNull(),
    amount: bigint("amount", { mode: "number" }).notNull(),
    requestId: uuid("request_id"),
    requestNumber: bigint("request_number", { mode: "number" }),
    rowId: uuid("row_id"),
    paymentId: uuid("payment_id"),
    refundId: uuid("refund_id"),
    description: text("description").notNull().default(""),
    // "<uuid>.<jpg|png|webp>" under UPLOAD_DIR/receipts. Staff only.
    receiptFile: text("receipt_file"),
    voidsLineId: uuid("voids_line_id").unique(),
    // An order row with no purchase price and no typed profit: counted as 0 («قیمت خرید نامعلوم»).
    unknownCost: boolean("unknown_cost").notNull().default(false),
    createdBy: uuid("created_by").references(() => staffUsers.id),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("accounting_lines_account_idx").on(t.counterpartyId, t.at),
    index("accounting_lines_request_idx").on(t.requestId),
    // A paid order is never written twice.
    uniqueIndex("accounting_lines_one_share").on(t.rowId).where(sql`${t.kind} = 'order_share'`),
    uniqueIndex("accounting_lines_one_received").on(t.paymentId).where(sql`${t.kind} = 'order_received'`),
    uniqueIndex("accounting_lines_one_refund").on(t.refundId).where(sql`${t.kind} = 'refund_cut'`),
  ],
);

export type AccountingLine = typeof accountingLines.$inferSelect;
export type Counterparty = typeof accountingCounterparties.$inferSelect;
