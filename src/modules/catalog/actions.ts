"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readSheet } from "read-excel-file/node";
import { z } from "zod";
import { groupFa } from "@/lib/money";
import { runIsacoRobot } from "./isaco-robot";
import {
  carNodeSchema,
  categoryBulkSchema,
  categoryMoveSchema,
  categoryWordSchema,
  isValidCode,
  listItemSchema,
  parseStockSheetRows,
  productCellSchema,
  productFitsSchema,
  sameIds,
  productFlagsSchema,
  productFormSchema,
  type StockRowError,
  type WordSuggestion,
} from "./rules";
import {
  addPhoto,
  saveCarNode,
  setMakerVisible,
  approveIsacoWaiting,
  addCategoryWord,
  applyReguess,
  confirmCategories,
  countReguess,
  removeCategoryWord,
  moveToCategory,
  chooseIsacoWarehouse,
  createProduct,
  dropSheetFile,
  importStockSheet,
  keepSheetFile,
  previewStockSheet,
  readSheetFile,
  type ImportPreview,
  warehouseExists,
  removePhoto,
  saveListItem,
  saveProductCell,
  saveProductFits,
  setProductFlag,
  updateProduct,
  type ImportReport,
  type ReguessItem,
} from "./service";
import { requireManager } from "@/modules/staff";
import { readPdfStockRows } from "./pdf-list";

// Server actions for the catalog admin. Each validates on the server with zod (rules.ts).
// Admin has no sign-in yet (#9): fine on a local PC, must be solved before the site goes public.

export type FormState = { error?: string; ok?: boolean };

/** Catalog changes show on shop pages, admin pages and product pages. */
function refreshAll() {
  revalidatePath("/", "layout");
}

function firstError(e: z.ZodError) {
  return e.issues[0]?.message ?? "اطلاعات فرم درست نیست";
}

// ── Lists ──────────────────────────────────────────────────────────────────────────────

export async function saveListItemAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireManager();
  const parsed = listItemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const res = await saveListItem(parsed.data);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return { ok: true };
}

// ── Products ───────────────────────────────────────────────────────────────────────────

/** What staff typed, sent back on an error so the form shows it again (React clears a form after an action). */
export type ProductFormState = FormState & {
  values?: Record<string, string | string[]>;
  // Changes after every submit, so the form re-mounts with fresh defaults.
  attempt?: number;
};

function typedValues(formData: FormData): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of formData) if (typeof v === "string" && k !== "carIds" && k !== "loadedCarIds") out[k] = v;
  out.carIds = formData.getAll("carIds").filter((v): v is string => typeof v === "string");
  return out;
}

function productError(prev: ProductFormState, formData: FormData, error: string): ProductFormState {
  return { error, values: typedValues(formData), attempt: (prev.attempt ?? 0) + 1 };
}

function readProductForm(formData: FormData) {
  return productFormSchema.safeParse({
    ...Object.fromEntries(formData),
    carIds: formData.getAll("carIds"),
  });
}

export async function createProductAction(
  prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const staff = await requireManager();
  const parsed = readProductForm(formData);
  if (!parsed.success) return productError(prev, formData, firstError(parsed.error));
  const res = await createProduct(parsed.data, staff.id);
  if (!res.ok) return productError(prev, formData, res.error);
  refreshAll();
  // Open the edit page, where photos can be added.
  redirect(`/admin/catalog/${res.id}?saved=1`);
}

export async function updateProductAction(
  prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const staff = await requireManager();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "کالا پیدا نشد" };
  const parsed = readProductForm(formData);
  if (!parsed.success) return productError(prev, formData, firstError(parsed.error));
  // The car ticks as the form loaded them: unchanged → the links are left alone (#30).
  const loaded = formData.getAll("loadedCarIds").filter((v): v is string => typeof v === "string");
  // The category the form opened with (#27): unchanged → a move or guess made meanwhile stays.
  const loadedCategory = z.uuid().safeParse(formData.get("loadedCategoryId"));
  const res = await updateProduct(
    id.data,
    parsed.data,
    staff.id,
    !sameIds(loaded, parsed.data.carIds),
    loadedCategory.success ? loadedCategory.data : null,
  );
  if (!res.ok) return productError(prev, formData, res.error);
  refreshAll();
  return { ok: true, attempt: (prev.attempt ?? 0) + 1 };
}

export async function setProductFlagAction(formData: FormData): Promise<void> {
  await requireManager();
  const parsed = productFlagsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  await setProductFlag(parsed.data.id, parsed.data.flag, parsed.data.value);
  refreshAll();
}

// ── Photos ─────────────────────────────────────────────────────────────────────────────

export async function addPhotoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireManager();
  const productId = z.uuid().safeParse(formData.get("productId"));
  const file = formData.get("photo");
  if (!productId.success || !(file instanceof File)) return { error: "فایلی انتخاب نشده است" };
  const res = await addPhoto(productId.data, file);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return { ok: true };
}

export async function removePhotoAction(formData: FormData): Promise<void> {
  await requireManager();
  const id = z.uuid().safeParse(formData.get("photoId"));
  if (!id.success) return;
  await removePhoto(id.data);
  refreshAll();
}

// ── Excel import ───────────────────────────────────────────────────────────────────────

/**
 * «ورود از Excel» in steps (#2): «preview» (file read and kept, nothing written) → the manager
 * ticks new goods → «done» (written, with the report).
 */
export type ImportState =
  | { step?: undefined; error?: string }
  | { step: "preview"; error?: string; token: string; warehouseId: string; preview: ImportPreview; fileErrors: StockRowError[] }
  | { step: "done"; report: ImportReport & { fileErrors: StockRowError[] } };

const MAX_SHEET_BYTES = 5 * 1024 * 1024;

/** An Excel stock sheet, or a warehouse's PDF price list (#3) read into the same rows. */
async function readRows(bytes: Buffer, kind: "xlsx" | "pdf", warehouseId: string): Promise<ReturnType<typeof parseStockSheetRows>> {
  if (kind === "pdf") return readPdfStockRows(warehouseId, new Uint8Array(bytes));
  try {
    return parseStockSheetRows(await readSheet(bytes));
  } catch {
    return { ok: false, error: "فایل خوانده نشد. آیا فایل Excel سالم است؟" };
  }
}

/** A PDF may be bigger than a sheet (pictures, fonts); both stay under the 11 MB action limit. */
const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Step 1 → 2: reads the sheet, keeps it on the server, and shows what it would change. */
export async function previewStockSheetAction(_prev: ImportState, formData: FormData): Promise<ImportState> {
  await requireManager();
  const warehouseId = z.uuid().safeParse(formData.get("warehouseId"));
  if (!warehouseId.success || !(await warehouseExists(warehouseId.data))) {
    return { error: "انبار را انتخاب کنید" };
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "فایل اکسل یا PDF را انتخاب کنید" };
  const name = file.name.toLowerCase();
  const kind = name.endsWith(".xlsx") ? "xlsx" : name.endsWith(".pdf") ? "pdf" : null;
  if (!kind) return { error: "فقط فایل اکسل (.xlsx) یا PDF قبول می‌شود" };
  if (kind === "xlsx" && file.size > MAX_SHEET_BYTES) return { error: "حجم فایل اکسل باید کمتر از ۵ مگابایت باشد" };
  if (kind === "pdf" && file.size > MAX_PDF_BYTES) return { error: "حجم فایل PDF باید کمتر از ۱۰ مگابایت باشد" };

  const bytes = Buffer.from(await file.arrayBuffer());
  const sheet = await readRows(bytes, kind, warehouseId.data);
  if (!sheet.ok) return { error: sheet.error };
  const preview = await previewStockSheet(warehouseId.data, sheet.rows, sheet.errors);
  if (!preview) return { error: "انبار را انتخاب کنید" };
  const token = await keepSheetFile(bytes, { warehouseId: warehouseId.data, mode: preview.mode, kind });
  return { step: "preview", token, warehouseId: warehouseId.data, preview, fileErrors: sheet.errors };
}

const applySchema = z.object({
  token: z.uuid(),
  confirmed: z.literal("on").optional(),
});

/**
 * Step 2 → 3: reads the kept sheet again on the server (rows never come from the browser) and
 * writes it. Only the ticked new codes are created.
 */
export async function applyStockSheetAction(prev: ImportState, formData: FormData): Promise<ImportState> {
  const staff = await requireManager();
  const parsed = applySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "فایل را دوباره انتخاب کنید" };
  const selected = new Set(formData.getAll("newCode").map(String).filter(isValidCode));
  // The warehouse and mode come from what was saved with the file, never from the form.
  const kept = await readSheetFile(parsed.data.token);
  if (!kept) return { error: "فایل پیدا نشد. دوباره انتخابش کنید." };
  const sheet = await readRows(kept.bytes, kept.kept.kind ?? "xlsx", kept.kept.warehouseId);
  if (!sheet.ok) return { error: sheet.error };

  // English codes typed in the preview (#3): «codePrefix», and «carCode:<car name>» per car.
  const code = (v: FormDataEntryValue | null, re: RegExp) => {
    const s = String(v ?? "").trim().toUpperCase();
    return re.test(s) ? s : null;
  };
  const typedPrefix = formData.get("codePrefix");
  if (typedPrefix !== null && String(typedPrefix).trim() !== "" && !code(typedPrefix, /^[A-Z]{1,5}$/)) {
    return prev.step === "preview" ? { ...prev, error: "کد انبار فقط ۱ تا ۵ حرف انگلیسی است، مثل RF" } : { error: "کد انبار درست نیست" };
  }
  const carCodes = new Map<string, string>();
  for (const [k, v] of formData) {
    if (!k.startsWith("carCode:") || String(v).trim() === "") continue;
    const c = code(v, /^[A-Z0-9]{1,5}$/);
    if (!c) return prev.step === "preview" ? { ...prev, error: `کد خودروی «${k.slice(8)}» فقط ۱ تا ۵ حرف یا عدد انگلیسی است` } : { error: "کد خودرو درست نیست" };
    carCodes.set(k.slice(8), c);
  }
  const res = await importStockSheet(kept.kept.warehouseId, sheet.rows, {
    given: { prefix: code(typedPrefix, /^[A-Z]{1,5}$/), cars: carCodes },
    selectedNew: selected,
    confirmed: parsed.data.confirmed === "on",
    rejected: sheet.errors,
    previewMode: kept.kept.mode,
    staffId: staff.id,
  });
  if (!res.ok) return prev.step === "preview" ? { ...prev, error: res.error } : { error: res.error };
  await dropSheetFile(parsed.data.token);
  refreshAll();
  return { step: "done", report: { ...res.report, fileErrors: sheet.errors } };
}

// ── ISACO prices (#8) ──────────────────────────────────────────────────────────────────

/** «انبار ایساکو»: the one warehouse ISACO's price file updates. Saves as soon as it is picked. */
export async function chooseIsacoWarehouseAction(formData: FormData): Promise<{ error?: string }> {
  await requireManager();
  const id = z.uuid().safeParse(formData.get("warehouseId"));
  if (!id.success) return { error: "انبار را انتخاب کنید" };
  const res = await chooseIsacoWarehouse(id.data);
  if (!res.ok) return { error: res.error };
  revalidatePath("/admin/warehouses");
  return {};
}

/** «تأیید تغییرهای بزرگ» of the newest ISACO file. */
export async function approveIsacoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireManager();
  const runId = z.uuid().safeParse(formData.get("runId"));
  if (!runId.success) return { error: "صفحه را دوباره باز کنید" };
  const res = await approveIsacoWaiting(staff.id, runId.data);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return { ok: true };
}

/** «همین الان قیمت بگیر» (#22): the ISACO robot, now. Manager only; the robot keeps its own record. */
export async function runIsacoRobotAction(): Promise<FormState & { message?: string }> {
  const staff = await requireManager();
  const res = await runIsacoRobot({ trigger: "button", staffId: staff.id });
  refreshAll();
  if (!res.ok) return { error: res.error };
  return {
    ok: true,
    message: `قیمت‌ها گرفته شد: ${groupFa(res.changed)} قیمت عوض شد${res.waiting ? `، ${groupFa(res.waiting)} تغییر بزرگ منتظر تأیید` : ""}.`,
  };
}

// ── Car tree (#13) ─────────────────────────────────────────────────────────────────────

export async function saveCarNodeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireManager();
  const parsed = carNodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const res = await saveCarNode(parsed.data);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return { ok: true };
}

const visibleSchema = z.object({ id: z.uuid(), visible: z.enum(["true", "false"]) });

/** The tick «نمایش در سایت» next to a maker; saves at once. */
export async function setMakerVisibleAction(formData: FormData): Promise<{ error?: string }> {
  await requireManager();
  const parsed = visibleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "درخواست درست نیست" };
  await setMakerVisible(parsed.data.id, parsed.data.visible === "true");
  refreshAll();
  return {};
}

// ── Goods table (#29) ──────────────────────────────────────────────────────────────────

export type CellState = { ok?: boolean; error?: string; value?: string };

/** A name or technical code typed in «کالاها»; saves by itself. Manager only. */
export async function saveProductCellAction(formData: FormData): Promise<CellState> {
  await requireManager();
  const parsed = productCellSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const res = await saveProductCell(parsed.data);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return { ok: true, value: res.value };
}

// ── «مناسبه» (#30) ─────────────────────────────────────────────────────────────────────

/** «تکمیل شد» in a product's «مناسبه» window: its cars become the ticked ones. Manager only. */
export async function saveProductFitsAction(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  await requireManager();
  const parsed = productFitsSchema.safeParse({ id: formData.get("id"), carIds: formData.getAll("carIds") });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const res = await saveProductFits(parsed.data.id, parsed.data.carIds);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return { ok: true };
}

// ── «دسته‌بندی» (#27) ───────────────────────────────────────────────────────────────────

export type CategoryBulkState = {
  ok?: boolean;
  error?: string;
  message?: string;
  /** After «انتقال به…» (#33): words the manager may add to the category. */
  suggestions?: WordSuggestion[];
  categoryId?: string;
};

/** «تأیید» on ticked goods of «منتظر تأیید». Manager only. */
export async function confirmCategoriesAction(formData: FormData): Promise<CategoryBulkState> {
  await requireManager();
  const parsed = categoryBulkSchema.safeParse({ ids: formData.getAll("ids") });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const done = await confirmCategories(parsed.data.ids);
  refreshAll();
  return { ok: true, message: `${done.toLocaleString("fa-IR")} کالا تأیید شد` };
}

/** «انتقال به…»: ticked goods go to the chosen category, confirmed. Manager only. */
export async function moveToCategoryAction(formData: FormData): Promise<CategoryBulkState> {
  await requireManager();
  const parsed = categoryMoveSchema.safeParse({ ids: formData.getAll("ids"), categoryId: formData.get("categoryId") || undefined });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const res = await moveToCategory(parsed.data.ids, parsed.data.categoryId);
  if (!res.ok) return { error: res.error };
  refreshAll();
  return {
    ok: true,
    message: `${res.moved.toLocaleString("fa-IR")} کالا منتقل و تأیید شد`,
    suggestions: res.suggestions,
    categoryId: parsed.data.categoryId,
  };
}

// ── Guess words (#33) ──────────────────────────────────────────────────────────────────

export type WordState = { ok?: boolean; error?: string; /** The word is in this category: ask to move it. */ conflict?: string };

/** «+ کلمه» in a category's ✎ card, or a ticked suggestion. Manager only. */
export async function addCategoryWordAction(formData: FormData): Promise<WordState> {
  await requireManager();
  const parsed = categoryWordSchema.safeParse({
    categoryId: formData.get("categoryId"),
    word: formData.get("word"),
    move: formData.get("move") || undefined,
  });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const res = await addCategoryWord(parsed.data);
  if (!res.ok) return { error: res.error, conflict: res.conflict };
  refreshAll();
  return { ok: true };
}

/** ✕ on a word tag. Manager only. */
export async function removeCategoryWordAction(formData: FormData): Promise<WordState> {
  await requireManager();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "کلمه پیدا نشد" };
  await removeCategoryWord(id.data);
  refreshAll();
  return { ok: true };
}

/** «دوباره حدس بزن», first step: the count. Manager only. */
export async function countReguessAction(): Promise<{ count: number; items: ReguessItem[]; stamp: string }> {
  await requireManager();
  return countReguess();
}

/** «دوباره حدس بزن» after «بله». Manager only. */
export async function applyReguessAction(stamp: string): Promise<{ count?: number; error?: string }> {
  await requireManager();
  const parsed = z.string().regex(/^[0-9a-f]{64}$/).safeParse(stamp);
  if (!parsed.success) return { error: "دوباره «دوباره حدس بزن» را بزنید" };
  const count = await applyReguess(parsed.data);
  if (count === null) return { error: "کلمه‌ها یا کالاها از وقتی جدول باز شد عوض شده‌اند. دوباره «دوباره حدس بزن» را بزنید." };
  refreshAll();
  return { count };
}
