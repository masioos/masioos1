import "server-only";
import { asc, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { moveInOrder, type NewWarehouse, type OffMode } from "./rules";
import { warehouses } from "./schema";

// Server-side use cases of the warehouses module. Only this module touches its tables.

/** In the manager's order (▲ ▼); a new warehouse goes to the end. */
export async function listWarehouses() {
  return db.select().from(warehouses).orderBy(asc(warehouses.position), desc(warehouses.createdAt));
}

export async function createWarehouse(input: NewWarehouse) {
  const [row] = await db
    .insert(warehouses)
    .values({ ...input, position: sql`(select coalesce(max(${warehouses.position}), -1) + 1 from ${warehouses})` })
    .returning();
  return row;
}

/** ▲ ▼: one place up or down; the whole list is numbered again 0, 1, 2… */
export async function moveWarehouse(id: string, direction: "up" | "down") {
  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: warehouses.id })
      .from(warehouses)
      .orderBy(asc(warehouses.position), desc(warehouses.createdAt))
      .for("update");
    const order = moveInOrder(
      rows.map((r) => r.id),
      id,
      direction,
    );
    for (const [position, wid] of order.entries()) {
      await tx.update(warehouses).set({ position }).where(eq(warehouses.id, wid));
    }
  });
}

export async function setWarehouseInfo(id: string, name: string, ownerName: string) {
  await db.update(warehouses).set({ name, ownerName }).where(eq(warehouses.id, id));
}

/** null when another warehouse already has the code. */
export async function setWarehouseCodePrefix(id: string, codePrefix: string | null): Promise<boolean> {
  if (codePrefix) {
    const [other] = await db.select({ id: warehouses.id }).from(warehouses).where(eq(warehouses.codePrefix, codePrefix));
    if (other && other.id !== id) return false;
  }
  try {
    await db.update(warehouses).set({ codePrefix }).where(eq(warehouses.id, id));
  } catch (e) {
    // Another save took the code between the check and the update (unique rule).
    if ((e as { code?: string; cause?: { code?: string } }).code === "23505" || (e as { cause?: { code?: string } }).cause?.code === "23505") {
      return false;
    }
    throw e;
  }
  return true;
}

export async function setWarehouseCard(id: string, cardNumber: string, cardHolder: string) {
  await db.update(warehouses).set({ cardNumber, cardHolder }).where(eq(warehouses.id, id));
}

export async function setWarehouseProfit(id: string, profitBp: number) {
  await db.update(warehouses).set({ profitBp }).where(eq(warehouses.id, id));
}

/** Profit (basis points) per warehouse id. Used by catalog to compute shop prices. */
export async function getWarehouseProfits(ids: readonly string[]): Promise<Map<string, number>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({ id: warehouses.id, profitBp: warehouses.profitBp })
    .from(warehouses)
    .where(inArray(warehouses.id, [...new Set(ids)]));
  return new Map(rows.map((r) => [r.id, r.profitBp]));
}

/** «خاموش کردن انبار» with a mode, or null = «روشن کردن انبار» (#4). Goods are not touched. */
export async function setWarehouseOffMode(id: string, offMode: OffMode | null): Promise<boolean> {
  const rows = await db.update(warehouses).set({ offMode }).where(eq(warehouses.id, id)).returning({ id: warehouses.id });
  return rows.length > 0;
}

/** The warehouses that are off, with their mode (the shop reads apply it, #4). Few rows. */
export async function getWarehouseOffModes(): Promise<Map<string, OffMode>> {
  const rows = await db
    .select({ id: warehouses.id, offMode: warehouses.offMode })
    .from(warehouses)
    .where(isNotNull(warehouses.offMode));
  return new Map(rows.flatMap((r) => (r.offMode ? [[r.id, r.offMode] as const] : [])));
}

/** «خرید مستقیم» on or off for one warehouse (#6). False when there is no such warehouse. */
export async function setWarehouseDirect(id: string, on: boolean): Promise<boolean> {
  const rows = await db.update(warehouses).set({ directPurchase: on }).where(eq(warehouses.id, id)).returning({ id: warehouses.id });
  return rows.length > 0;
}

/** The warehouses with «خرید مستقیم» on (#6): the cart and submit decide with it. Few rows. */
export async function getDirectWarehouseIds(): Promise<Set<string>> {
  const rows = await db.select({ id: warehouses.id }).from(warehouses).where(eq(warehouses.directPurchase, true));
  return new Set(rows.map((r) => r.id));
}
