"use server";

import { revalidatePath } from "next/cache";
import { requireManager, requireStaff } from "@/modules/staff";
import { counterpartyNameSchema, manualAmount, manualLineSchema, voidSchema } from "./rules";
import { addManualLine, createPerson, requireAccounting, voidLine } from "./service";

export type FormState = { error?: string; ok?: boolean; attempt?: number; values?: Record<string, string> };

const fail = (prev: FormState, error: string | undefined): FormState => ({ error: error ?? "درخواست درست نیست", attempt: (prev.attempt ?? 0) + 1 });
const done = (prev: FormState): FormState => ({ ok: true, attempt: (prev.attempt ?? 0) + 1 });

/**
 * «ثبت به‌عنوان طرف حساب جدید». Any staff member: a free row on a request needs a supplier even
 * when the seller does not see accounting.
 */
export async function createPersonAction(name: string): Promise<{ id?: string; name?: string; error?: string }> {
  const staff = await requireStaff();
  const parsed = counterpartyNameSchema.safeParse(name);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const res = await createPerson(staff.id, parsed.data);
  if (!res.ok) return { error: res.error };
  revalidatePath("/admin/accounting");
  return { id: res.id, name: res.name };
}

/** A manual line on an account (manager and sellers with «حسابداری»). */
export async function addManualLineAction(prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireAccounting();
  // On an error the form shows again with what was typed (the receipt photo must be picked again).
  const values = Object.fromEntries(
    ["date", "amount", "direction", "description"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const again = (error: string | undefined) => ({ ...fail(prev, error), values });
  const parsed = manualLineSchema(new Date()).safeParse({
    counterpartyId: formData.get("counterpartyId"),
    date: formData.get("date"),
    amount: formData.get("amount"),
    direction: formData.get("direction"),
    description: formData.get("description"),
  });
  if (!parsed.success) return again(parsed.error.issues[0]?.message);
  const file = formData.get("receipt");
  const res = await addManualLine(staff.id, {
    counterpartyId: parsed.data.counterpartyId,
    at: parsed.data.date,
    amount: manualAmount(parsed.data.direction, parsed.data.amount),
    description: parsed.data.description,
    receipt: file instanceof File ? file : null,
  });
  if (!res.ok) return again(res.error);
  revalidatePath("/admin/accounting", "layout");
  return done(prev);
}

/** «باطل کردن» a manual line. Manager only. */
export async function voidLineAction(prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireManager();
  const parsed = voidSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(prev, parsed.error.issues[0]?.message);
  const res = await voidLine(staff.id, parsed.data.lineId, parsed.data.reason);
  if (!res.ok) return fail(prev, res.error);
  revalidatePath("/admin/accounting", "layout");
  return done(prev);
}
