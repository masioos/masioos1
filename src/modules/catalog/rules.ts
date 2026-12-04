import { z } from "zod";
import { groupFa } from "@/lib/money";

// Pure rules of the catalog module: no DB, no React, no I/O. Tests live next to this file.
// The shop-price rule lives here until the `pricing` module is built (#8), then moves there.

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function toAsciiDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

// ── Money ──────────────────────────────────────────────────────────────────────────────

/**
 * Shop price = purchase price × (1 + profit), rounded DOWN to the nearest 1,000 Toman.
 * Integer math only: profit is in basis points (1000 = 10%). null (no price) stays null.
 * 2,352,000 at 1000 bp → 2,587,200 → 2,587,000.
 */
export function shopPriceToman(purchaseToman: number | null, profitBp: number): number | null {
  if (purchaseToman === null) return null;
  const withProfit = Math.floor((purchaseToman * (10_000 + profitBp)) / 10_000);
  return Math.floor(withProfit / 1000) * 1000;
}

/** Supplier sheets are in Rial. Toman = Rial ÷ 10, rounded down. 0 or empty → null (no price). */
export function rialToToman(rial: number | null | undefined): number | null {
  if (rial === null || rial === undefined || !Number.isFinite(rial) || rial <= 0) return null;
  const toman = Math.floor(rial / 10);
  return toman > 0 ? toman : null;
}

/** 2587000 → «۲٬۵۸۷٬۰۰۰ تومان». */
export function formatToman(toman: number): string {
  return `${groupFa(toman)} تومان`;
}

/** Reads a price typed by staff: Persian digits and thousands separators allowed. "" → null. */
export function parsePriceText(input: string): number | null | "invalid" {
  const text = toAsciiDigits(input).replace(/[,،٬/\s]/g, "");
  if (text === "") return null;
  if (!/^\d+$/.test(text)) return "invalid";
  const n = Number(text);
  return n <= MAX_PRICE_TOMAN ? n : "invalid";
}

/** 1,000 billion Toman: far above any part, and small enough that price × profit stays exact. */
export const MAX_PRICE_TOMAN = 1_000_000_000_000;

// ── Text ───────────────────────────────────────────────────────────────────────────────

/**
 * One form for searching: Arabic ي/ك → Persian ی/ک, آ/أ/إ → ا, ة/ۀ → ه, ؤ → و, ئ → ی,
 * short vowels and tatweel removed, Persian/Arabic digits → ASCII, ZWNJ (half-space) → space,
 * Latin lower-case, spaces collapsed. Used on stored text and on queries, so «ارم» finds «آرم».
 * Keep in step with the SQL in migration 0004_search_letters.
 */
export function normalizeSearch(input: string): string {
  return toAsciiDigits(input)
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/[ةۀ]/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/[يىئ]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\u200e\u200f]/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Technical code: ASCII digits, no spaces or dashes. «۰۲۷۰-۲۰۲۴۲۰» → "0270202420". */
export function normalizeCode(input: string): string {
  return toAsciiDigits(input).replace(/[\s\-_]/g, "").toUpperCase();
}

/** Technical codes use only Latin letters, digits and dots, so /p/<code> is always a clean link. */
export function isValidCode(code: string): boolean {
  return /^[A-Z0-9.]{1,40}$/.test(code);
}

/**
 * One spelling for list names (cars, brands, ...): Arabic ي/ك → Persian, digits → ASCII, spaces
 * collapsed. So «پژو ۴۰۵» typed by staff and «پژو 405» from an Excel sheet are the same car.
 */
export function normalizeName(input: string): string {
  return toAsciiDigits(input)
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();
}

/** The text stored in `search_text`: name + code + brand, normalized. */
export function buildSearchText(name: string, code: string, brandName: string | null): string {
  return normalizeSearch([name, code, brandName ?? ""].join(" "));
}

/** A query split into normalized words; every word must match. */
export function searchWords(query: string): string[] {
  return normalizeSearch(query).split(" ").filter(Boolean).slice(0, 8);
}

// ── Shop pages ─────────────────────────────────────────────────────────────────────────

/** How many goods one shop page shows; the shopper picks one. */
export const SHOP_PAGE_SIZES = [12, 24, 48, 96] as const;
export const DEFAULT_SHOP_PAGE_SIZE = 24;

/** A page size from the address bar; anything not offered → the default. */
export function shopPageSize(raw: string): number {
  const n = Number(raw);
  return (SHOP_PAGE_SIZES as readonly number[]).includes(n) ? n : DEFAULT_SHOP_PAGE_SIZE;
}

// ── Cart ───────────────────────────────────────────────────────────────────────────────

/** Used by the cart (#5). A product with no price can still be added («برای قیمت تماس بگیرید»). */
export function canAddToCart(p: { isActive: boolean; isUnavailable: boolean }): boolean {
  return p.isActive && !p.isUnavailable;
}

// ── Forms ──────────────────────────────────────────────────────────────────────────────

const optionalId = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .pipe(z.uuid().nullable());

export const productFormSchema = z.object({
  warehouseId: z.uuid("انبار را انتخاب کنید"),
  code: z
    .string()
    .transform(normalizeCode)
    .pipe(
      z
        .string()
        .min(1, "کد فنی لازم است")
        .max(40, "کد فنی خیلی بلند است")
        .refine(isValidCode, "کد فنی فقط می‌تواند حروف انگلیسی، عدد و نقطه داشته باشد"),
    ),
  name: z.string().trim().min(2, "نام کالا حداقل ۲ حرف است").max(300),
  brandId: optionalId,
  categoryId: optionalId,
  countryId: optionalId,
  partGroupId: optionalId,
  carIds: z
    .array(z.uuid())
    .default([])
    .transform((ids) => [...new Set(ids)]),
  description: z.string().trim().max(5000).default(""),
  unit: z.enum(["piece", "pair"]).default("piece"),
  purchasePriceToman: z
    .string()
    .default("")
    .transform((s, ctx) => {
      const n = parsePriceText(s);
      if (n === "invalid") {
        ctx.addIssue({ code: "custom", message: "قیمت خرید باید یک عدد مثبت به تومان باشد" });
        return z.NEVER;
      }
      return n;
    }),
});

export type ProductInput = z.infer<typeof productFormSchema>;

// Cars are not here: the car tree (#13) has its own form, saveCarNodeAction.
export const listKinds = ["brands", "countries", "categories", "partGroups"] as const;
export type ListKind = (typeof listKinds)[number];

export const listItemSchema = z.object({
  kind: z.enum(listKinds),
  id: optionalId,
  name: z.string().transform(normalizeName).pipe(z.string().min(2, "نام حداقل ۲ حرف است").max(200)),
  parentId: optionalId,
});

export type ListItemInput = z.infer<typeof listItemSchema>;

export const productFlagsSchema = z.object({
  id: z.uuid(),
  flag: z.enum(["isActive", "isUnavailable"]),
  value: z.enum(["true", "false"]).transform((v) => v === "true"),
});

// ── Photos ─────────────────────────────────────────────────────────────────────────────

export { detectImageType, isSafePhotoName, MAX_PHOTO_BYTES, PHOTO_CONTENT_TYPES } from "@/lib/image";
export const MAX_PHOTOS_PER_PRODUCT = 6;

// ── Stock sheet (supplier Excel) ─────────────────────────────────────────────────────

export const STOCK_SHEET_HEADERS = {
  code: "کد فنی قطعه",
  name: "نام قطعه",
  car: "گروه خودرو",
  priceRial: "قیمت فروش (ریال)",
} as const;

export type StockRow = {
  row: number;
  code: string;
  name: string;
  car: string | null;
  purchaseToman: number | null;
  unit?: Unit;
  /** Price-list goods (#3): name + car, how the next list finds the good. */
  listKey?: string;
};
export type StockRowError = { row: number; code: string; reason: string };
export type StockSheet =
  | { ok: true; rows: StockRow[]; errors: StockRowError[] }
  | { ok: false; error: string };

function cellText(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  return String(cell).trim();
}

function headerKey(cell: unknown): string {
  return normalizeSearch(cellText(cell)).replace(/\s*\(\s*/g, " (").replace(/\s*\)/g, ")");
}

function cellRial(cell: unknown): number | null | "invalid" {
  if (cell === null || cell === undefined || cell === "") return null;
  const rial = typeof cell === "number" ? cell : parsePriceText(String(cell));
  if (rial === null || rial === "invalid") return rial;
  return Number.isFinite(rial) && rial >= 0 && rial <= MAX_PRICE_TOMAN * 10 ? rial : "invalid";
}

/**
 * Reads a supplier stock sheet (shape of Mojoodi_4104070_*.xlsx): title rows, then a header row
 * with the four columns in STOCK_SHEET_HEADERS (in any order, other columns ignored), then data.
 * Row numbers in the result are the Excel row numbers (1-based), so staff can find them.
 */
export function parseStockSheetRows(rows: readonly (readonly unknown[])[]): StockSheet {
  const wanted = Object.entries(STOCK_SHEET_HEADERS).map(([k, v]) => [k, headerKey(v)] as const);
  const headerIndex = rows.findIndex((r) => {
    const keys = r.map(headerKey);
    return wanted.every(([, h]) => keys.includes(h));
  });
  if (headerIndex === -1) {
    return {
      ok: false,
      error: `ستون‌های «${Object.values(STOCK_SHEET_HEADERS).join("»، «")}» در فایل پیدا نشد.`,
    };
  }
  const keys = rows[headerIndex].map(headerKey);
  const col = Object.fromEntries(wanted.map(([k, h]) => [k, keys.indexOf(h)])) as Record<
    keyof typeof STOCK_SHEET_HEADERS,
    number
  >;

  const out: StockRow[] = [];
  const errors: StockRowError[] = [];
  const seen = new Set<string>();

  rows.slice(headerIndex + 1).forEach((r, i) => {
    const row = headerIndex + 2 + i;
    if (r.every((c) => cellText(c) === "")) return;
    const code = normalizeCode(cellText(r[col.code]));
    const name = cellText(r[col.name]);
    const car = normalizeName(cellText(r[col.car])) || null;
    const rial = cellRial(r[col.priceRial]);
    if (!code) return void errors.push({ row, code: "", reason: "کد فنی خالی است" });
    if (!isValidCode(code)) {
      return void errors.push({ row, code, reason: "کد فنی فقط می‌تواند حروف انگلیسی، عدد و نقطه داشته باشد" });
    }
    if (name.length < 2) return void errors.push({ row, code, reason: "نام قطعه خالی است" });
    if (rial === "invalid") return void errors.push({ row, code, reason: "قیمت نامعتبر است" });
    if (seen.has(code)) return void errors.push({ row, code, reason: "این کد در فایل تکراری است" });
    seen.add(code);
    out.push({ row, code, name, car, purchaseToman: rialToToman(rial) });
  });

  return { ok: true, rows: out, errors };
}

/** A real UUID (not just 36 dashes): ids from the URL are checked before they reach the database. */
export function isUuid(value: string): boolean {
  return z.uuid().safeParse(value).success;
}

// ── Unit (piece / pair) ────────────────────────────────────────────────────────────────

export const units = ["piece", "pair"] as const;
export type Unit = (typeof units)[number];

export const UNIT_NAMES: Record<Unit, string> = { piece: "عدد", pair: "جفت" };

/** The small text next to a price: «قیمت یک عدد» / «قیمت یک جفت». */
export function unitPriceLabel(unit: Unit): string {
  return `قیمت یک ${UNIT_NAMES[unit]}`;
}

/** Most a shopper can put in the cart per product: 4 pieces or 2 pairs. More → the cart note. */
export function maxQuantity(unit: Unit): number {
  return unit === "pair" ? 2 : 4;
}

// ── Stock sheet: what an import changes (#2) ───────────────────────────────────────────

/** What a stock sheet changes: stock and prices, or only stock. */
export type SheetMode = "stock_and_price" | "stock_only";

/**
 * The ISACO warehouse takes its prices from ISACO's price file (#8), so its stock sheet changes
 * only stock; every other warehouse's sheet changes stock and prices.
 */
export function sheetModeFor(warehouseId: string, isacoWarehouseId: string | null): SheetMode {
  return warehouseId === isacoWarehouseId ? "stock_only" : "stock_and_price";
}

/** A good already in the shop with one of the sheet's codes, or of the importing warehouse. */
export type ExistingGood = {
  id: string;
  code: string;
  name: string;
  /** A brand staff chose stays; only an empty one becomes the warehouse brand. */
  brandId?: string | null;
  warehouseId: string;
  purchasePriceToman: number | null;
  fromSheet: boolean;
  isUnavailable: boolean;
  unavailableSource: "hand" | "sheet" | null;
};

/** One purchase-price change from a sheet, shown to the manager (old → new). */
export type PriceChange = { id: string; code: string; name: string; oldToman: number | null; purchaseToman: number | null };

/**
 * How much a price moved: Toman (new − old) and percent of the old price, one decimal
 * (null when there was no old price or it was 0, or there is no new price).
 */
export function priceMove(oldToman: number | null, newToman: number | null): { amount: number | null; percent: number | null } {
  if (oldToman === null || newToman === null) return { amount: null, percent: null };
  const amount = newToman - oldToman;
  return { amount, percent: oldToman === 0 ? null : Math.round((amount * 1000) / oldToman) / 10 };
}

export type StockImportPlan = {
  /** Codes not in the shop yet: shown to the manager with a tick each. */
  newRows: StockRow[];
  /** The ticked new rows, with the price they get (none in «فقط موجودی»). */
  create: StockRow[];
  /** Goods of this warehouse found in the sheet (car links, «from sheet»). */
  matched: { id: string; row: StockRow }[];
  priceUpdates: PriceChange[];
  makeAvailable: { id: string; code: string; name: string }[];
  makeUnavailable: { id: string; code: string; name: string }[];
  skipped: StockRowError[];
  /** More than half of this warehouse's sheet goods would go «ناموجود»: ask «مطمئنی؟» first. */
  needsConfirm: boolean;
};

/**
 * Every code the supplier still lists: the good rows, plus rows rejected only for their name or
 * price (a row whose code itself is empty or wrong names no product).
 */
export function sheetCodes(rows: readonly StockRow[], rejected: readonly StockRowError[]): Set<string> {
  const codes = new Set(rows.map((r) => r.code));
  for (const e of rejected) if (e.code && isValidCode(e.code)) codes.add(e.code);
  return codes;
}

/**
 * What importing a stock sheet into one warehouse changes. Pure; the service writes it.
 * - A new code is created only when ticked (`selectedNew`); «فقط موجودی» creates it without price.
 * - A code of another warehouse is skipped.
 * - A good of this warehouse in the sheet: price updated (only «موجودی و قیمت»), available again
 *   if a sheet had made it «ناموجود» (never if staff did, by hand).
 * - A good of this warehouse that came from a sheet and is missing now → «ناموجود» (sheet).
 *   Goods made by hand and never in a sheet are left alone.
 */
export function planStockImport(input: {
  warehouseId: string;
  mode: SheetMode;
  rows: readonly StockRow[];
  existing: readonly ExistingGood[];
  selectedNew: ReadonlySet<string>;
  /** Codes rejected for another reason (bad name or price): still in the sheet, never «ناموجود». */
  rejected?: readonly StockRowError[];
}): StockImportPlan {
  const { warehouseId, mode, rows, existing, selectedNew } = input;
  const byCode = new Map(existing.map((g) => [g.code, g]));
  const inSheet = sheetCodes(rows, input.rejected ?? []);
  const plan: StockImportPlan = {
    newRows: [],
    create: [],
    matched: [],
    priceUpdates: [],
    makeAvailable: [],
    makeUnavailable: [],
    skipped: [],
    needsConfirm: false,
  };

  for (const r of rows) {
    const g = byCode.get(r.code);
    if (!g) {
      plan.newRows.push(r);
      if (selectedNew.has(r.code)) plan.create.push(mode === "stock_only" ? { ...r, purchaseToman: null } : r);
      continue;
    }
    if (g.warehouseId !== warehouseId) {
      plan.skipped.push({ row: r.row, code: r.code, reason: "این کد در انبار دیگری ثبت شده است" });
      continue;
    }
    plan.matched.push({ id: g.id, row: r });
    if (mode === "stock_and_price" && g.purchasePriceToman !== r.purchaseToman) {
      plan.priceUpdates.push({ id: g.id, code: g.code, name: g.name, oldToman: g.purchasePriceToman, purchaseToman: r.purchaseToman });
    }
    if (g.isUnavailable && g.unavailableSource === "sheet") plan.makeAvailable.push({ id: g.id, code: g.code, name: g.name });
  }

  const sheetGoods = existing.filter((g) => g.warehouseId === warehouseId && g.fromSheet);
  for (const g of sheetGoods) {
    if (!inSheet.has(g.code) && !g.isUnavailable) plan.makeUnavailable.push({ id: g.id, code: g.code, name: g.name });
  }
  plan.needsConfirm = sheetGoods.length > 0 && plan.makeUnavailable.length > sheetGoods.length / 2;
  return plan;
}

// ── ISACO price file (#8) ──────────────────────────────────────────────────────────────

export const ISACO_HEADERS = { code: "کد تدارکاتی", price: "قیمت خرده فروشی" } as const;

export type IsacoSheet =
  | { ok: true; prices: Map<string, number | null>; fileRows: number; badRows: number }
  | { ok: false; error: string };

/**
 * Reads ISACO's full price file: a header row with «کد تدارکاتی» and «قیمت خرده فروشی» (any order,
 * other columns ignored), then one row per part. Prices are Rial → Toman; 0 or empty → null (no
 * price). Rows with a bad code or price are counted, not fatal.
 */
export function parseIsacoSheet(rows: readonly (readonly unknown[])[]): IsacoSheet {
  const want = { code: headerKey(ISACO_HEADERS.code), price: headerKey(ISACO_HEADERS.price) };
  const headerIndex = rows.findIndex((r) => {
    const keys = r.map(headerKey);
    return keys.includes(want.code) && keys.includes(want.price);
  });
  if (headerIndex === -1) {
    return { ok: false, error: `ستون‌های «${ISACO_HEADERS.code}» و «${ISACO_HEADERS.price}» در فایل پیدا نشد.` };
  }
  const keys = rows[headerIndex].map(headerKey);
  const codeCol = keys.indexOf(want.code);
  const priceCol = keys.indexOf(want.price);
  const prices = new Map<string, number | null>();
  let fileRows = 0;
  let badRows = 0;
  for (const r of rows.slice(headerIndex + 1)) {
    if (r.every((c) => cellText(c) === "")) continue;
    fileRows++;
    const code = normalizeCode(cellText(r[codeCol]));
    const rial = cellRial(r[priceCol]);
    if (!isValidCode(code) || rial === "invalid") {
      badRows++;
      continue;
    }
    prices.set(code, rialToToman(rial));
  }
  return { ok: true, prices, fileRows, badRows };
}

/** A price move bigger than this (percent of the old price) is a «big jump». */
export const BIG_JUMP_PERCENT = 30;
/** More big jumps than this in one file → they wait for the manager's «تأیید». */
export const MAX_JUMPS_WITHOUT_APPROVAL = 50;

export type IsacoGood = { id: string; code: string; name: string; warehouseId: string; purchasePriceToman: number | null };
export type IsacoChange = { id: string; code: string; name: string; oldToman: number | null; newToman: number };

export type IsacoPlan = {
  /** Applied at once. */
  apply: IsacoChange[];
  /** Big jumps waiting for «تأیید» (only when there are more than MAX_JUMPS_WITHOUT_APPROVAL). */
  waiting: IsacoChange[];
  unchanged: number;
  /** Goods of the ISACO warehouse not in the file: price kept. */
  missing: number;
  /** Goods whose file price is 0 / empty: price kept. */
  noPrice: number;
};

/** |new − old| more than 30% of the old price. No old price (or 0) is never a jump. */
export function isBigJump(oldToman: number | null, newToman: number): boolean {
  if (oldToman === null || oldToman <= 0) return false;
  return Math.abs(newToman - oldToman) * 100 > oldToman * BIG_JUMP_PERCENT;
}

/**
 * What ISACO's file changes: purchase prices of the goods of the ISACO warehouse only. Missing
 * goods and file prices of 0 keep the old price. More than 50 big jumps → those wait for «تأیید»
 * and the rest apply.
 */
export function planIsacoPrices(
  isacoWarehouseId: string,
  goods: readonly IsacoGood[],
  prices: ReadonlyMap<string, number | null>,
): IsacoPlan {
  const plan: IsacoPlan = { apply: [], waiting: [], unchanged: 0, missing: 0, noPrice: 0 };
  const jumps: IsacoChange[] = [];
  for (const g of goods) {
    if (g.warehouseId !== isacoWarehouseId) continue;
    if (!prices.has(g.code)) {
      plan.missing++;
      continue;
    }
    const price = prices.get(g.code) ?? null;
    if (price === null) {
      plan.noPrice++;
      continue;
    }
    if (price === g.purchasePriceToman) {
      plan.unchanged++;
      continue;
    }
    const change = { id: g.id, code: g.code, name: g.name, oldToman: g.purchasePriceToman, newToman: price };
    if (isBigJump(g.purchasePriceToman, price)) jumps.push(change);
    else plan.apply.push(change);
  }
  if (jumps.length > MAX_JUMPS_WITHOUT_APPROVAL) plan.waiting = jumps;
  else plan.apply.push(...jumps);
  return plan;
}

/**
 * «تأیید تغییرهای بزرگ»: a waiting jump is applied only if its good is still in the ISACO warehouse
 * and still has the old price the file was compared with (else it changed since: leave it).
 */
export function waitingToApply<W extends { productId: string; oldToman: number | null }>(
  waiting: readonly W[],
  goods: ReadonlyMap<string, { warehouseId: string; purchasePriceToman: number | null }>,
  isacoWarehouseId: string | null,
): W[] {
  return waiting.filter((w) => {
    const g = goods.get(w.productId);
    return !!g && !!isacoWarehouseId && g.warehouseId === isacoWarehouseId && g.purchasePriceToman === w.oldToman;
  });
}

// ── PDF price lists (#3) ───────────────────────────────────────────────────────────────

/** One line of a PDF page: its text pieces with their x position (bigger x = further right). */
export type PdfLine = { items: { x: number; s: string }[]; pageStart?: boolean };

/**
 * Some PDF writers (رفیع نیا's lists, made from Excel) store the «لا» ligature as «ال», so
 * «لاستیک» comes out as «الستیک». A real «ال» (e.g. «ال 90») looks the same, so only known
 * spellings are fixed. Names are shown in the preview before anything is saved.
 */
const LAM_ALEF_FIXES: [RegExp, string][] = [
  [/اال/g, "الا"], // «کاال» → «کالا» (Persian never has two alefs in a row)
  [/الستیک/g, "لاستیک"],
  [/محصوالت/g, "محصولات"],
  [/کالچ/g, "کلاچ"],
  [/پالتین/g, "پلاتین"],
  [/(^|\s)المپ/g, "$1لامپ"],
];

export function fixLamAlef(text: string): string {
  return LAM_ALEF_FIXES.reduce((s, [re, to]) => s.replace(re, to), text);
}

export type PdfListRow = { name: string; car: string | null; unit: Unit; priceRial: number };

export type PdfList = { ok: true; rows: PdfListRow[]; badLines: number } | { ok: false; error: string };

const PRICE_TOKEN = /^\d{1,3}(,\d{3})+$|^\d+$/;
const tidy = (s: string) =>
  normalizeName(fixLamAlef(s))
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();
const unitOf = (s: string): Unit => (tidy(s) === "جفت" ? "pair" : "piece");

/**
 * Reads a price list PDF's lines (shape of رفیع نیا's: a header «ردیف · نام کالا · تعداد در کارتن ·
 * واحد · فی (بر) ریال» on every page, car headings between goods, one good per line).
 * A line with a price in the price column is a good; a line after the header with no price and no
 * row number is a car heading for the goods under it (also across pages). Lines before the first
 * header are the list title.
 */
export function parsePriceListLines(lines: readonly PdfLine[]): PdfList {
  const rows: PdfListRow[] = [];
  let cols: { name: number; qty: number; unit: number; price: number } | null = null;
  let car: string | null = null;
  let badLines = 0;

  for (const line of lines) {
    const items = [...line.items].sort((a, b) => b.x - a.x);
    const text = tidy(items.map((i) => i.s).join(" "));
    if (text.includes("نام کالا") && text.includes("فی")) {
      const at = (word: string) => items.find((i) => tidy(i.s).includes(word))?.x;
      const name = at("نام کالا");
      const unit = at("واحد");
      const price = at("فی");
      if (name === undefined || unit === undefined || price === undefined) continue;
      cols = { name, qty: at("تعداد") ?? (name + unit) / 2, unit, price };
      continue;
    }
    // Before the first header: the list title. After it, goods may also come before a later page's
    // header (a page can start with goods): those are read too, under the car heading so far.
    if (!cols) continue;
    if (text === "ردیف") continue;

    const unitFrom = (cols.unit + cols.price) / 2;
    const qtyFrom = (cols.qty + cols.unit) / 2;
    const nameFrom = (cols.name + cols.qty) / 2;
    const priceItem = items.find((i) => i.x < unitFrom && PRICE_TOKEN.test(i.s.trim()));
    if (!priceItem) {
      // No price, every word in the name column, no row number: the rest of the name above it.
      const last = rows[rows.length - 1];
      if (last && items.every((i) => i.x >= nameFrom) && !/^\d+$/.test(items[0].s.trim())) {
        last.name = tidy(`${last.name} ${text}`);
        continue;
      }
      // Otherwise a car heading (or a page title / empty line, which then has no goods under it).
      const words = items.filter((i) => !/^\d+$/.test(i.s.trim()) || i.x < nameFrom);
      if (words.length > 0 && words.every((i) => i.x < nameFrom + 40)) car = tidy(words.map((i) => i.s).join(" "));
      continue;
    }
    const nameWords = items.filter((i) => i.x >= nameFrom);
    // The row number sits at the far right of the name column: drop a leading plain number.
    if (nameWords.length > 0 && /^\d+$/.test(nameWords[0].s.trim()) && nameWords[0].x > cols.name + 60) nameWords.shift();
    const name = tidy(nameWords.map((i) => i.s).join(" "));
    const unitWord = items.find((i) => i.x >= unitFrom && i.x < qtyFrom);
    const priceRial = Number(priceItem.s.replace(/,/g, ""));
    if (name.length < 2 || !Number.isFinite(priceRial)) {
      badLines++;
      continue;
    }
    rows.push({ name, car, unit: unitWord ? unitOf(unitWord.s) : "piece", priceRial });
  }
  if (rows.length === 0) {
    return { ok: false, error: "در این PDF ردیف کالا و قیمت پیدا نشد. ستون‌های «نام کالا» و «فی ریال» لازم است." };
  }
  return { ok: true, rows, badLines };
}

/** What identifies a good of a PDF list from month to month: its name and car. */
export function listKey(name: string, car: string | null): string {
  return `${normalizeSearch(name)}|${normalizeSearch(car ?? "")}`;
}

/**
 * PDF rows → stock-sheet rows for the #2 import. Lists have no technical code, so the site makes
 * one: «L» + 9 hex characters of a hash of warehouse + name + car (`hash` is sha256 hex, passed in
 * so this stays pure). The same name and car get the same code every month. Rial → Toman.
 */
export function pdfListToStockRows(
  warehouseId: string,
  rows: readonly PdfListRow[],
  hash: (text: string) => string,
): { rows: StockRow[]; errors: StockRowError[] } {
  const out: StockRow[] = [];
  const errors: StockRowError[] = [];
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    const key = listKey(r.name, r.car);
    const code = `L${hash(`${warehouseId}|${key}`).slice(0, 9).toUpperCase()}`;
    if (seen.has(code)) {
      errors.push({ row: i + 1, code, reason: `«${r.name}» دو بار در لیست آمده است` });
      return;
    }
    seen.add(code);
    out.push({ row: i + 1, code, name: r.name, car: r.car, purchaseToman: rialToToman(r.priceRial), unit: r.unit, listKey: key });
  });
  return { rows: out, errors };
}

/** A price-list good's name in the shop ends with its warehouse (its brand): «… - رفیع نیا». */
export function withBrand(name: string, brand: string): string {
  return name.endsWith(` - ${brand}`) ? name : `${name} - ${brand}`;
}

/**
 * Readable codes for new price-list goods: «RF.PR.012» = warehouse code . car code . number,
 * numbered after the highest code already used for that warehouse and car (no car → «GEN»).
 * Cars with no English code yet are listed instead, so the manager can add them first.
 */
export function makeListCodes(
  rows: readonly { key: string; car: string | null }[],
  prefix: string,
  carCodes: ReadonlyMap<string, string | null>,
  usedCodes: readonly string[],
): { codes: Map<string, string>; missingCars: string[] } {
  const codes = new Map<string, string>();
  const missing = new Set<string>();
  const next = new Map<string, number>();
  for (const used of usedCodes) {
    const m = /^([A-Z]+\.[A-Z0-9]+)\.(\d+)$/.exec(used);
    if (m) next.set(m[1], Math.max(next.get(m[1]) ?? 0, Number(m[2])));
  }
  for (const r of rows) {
    const car = r.car ? carCodes.get(r.car) : "GEN";
    if (!car) {
      if (r.car) missing.add(r.car);
      continue;
    }
    const stem = `${prefix}.${car}`;
    const n = (next.get(stem) ?? 0) + 1;
    next.set(stem, n);
    codes.set(r.key, `${stem}.${String(n).padStart(3, "0")}`);
  }
  return { codes, missingCars: [...missing] };
}

/** The name the shop shows: the technical code at the end, as parts shops do («… 0750401199»). */
export function shopName(name: string, code: string): string {
  return name.includes(code) ? name : `${name} ${code}`;
}

// ── Car tree (#13): maker › car › type ────────────────────────────────────────────────

export type CarKind = "maker" | "car" | "type";
export type CarNode = {
  id: string;
  name: string;
  kind: CarKind;
  parentId: string | null;
  isVisible: boolean;
  position: number;
  shortCode: string | null;
};

const byPlace = (a: CarNode, b: CarNode) => a.position - b.position || a.name.localeCompare(b.name, "fa");

/**
 * The car ids a choice in the shop covers: a maker → its cars and their types; a car → itself and
 * its types; a type → itself and its car (goods linked to the car fit all its types).
 */
export function carMatchIds(nodes: readonly CarNode[], id: string): string[] {
  const node = nodes.find((n) => n.id === id);
  if (!node) return [];
  const children = (pid: string) => nodes.filter((n) => n.parentId === pid);
  if (node.kind === "maker") {
    const cars = children(node.id);
    return [...cars.map((c) => c.id), ...cars.flatMap((c) => children(c.id).map((t) => t.id))];
  }
  if (node.kind === "car") return [node.id, ...children(node.id).map((t) => t.id)];
  return node.parentId ? [node.id, node.parentId] : [node.id];
}

export type CarTree = { id: string; name: string; cars: { id: string; name: string; types: { id: string; name: string }[] }[] }[];

/** The shop's boxes: ticked makers only, with their cars and types, in the manager's order. */
export function visibleTree(nodes: readonly CarNode[]): CarTree {
  const children = (pid: string, kind: CarKind) => nodes.filter((n) => n.parentId === pid && n.kind === kind).sort(byPlace);
  return nodes
    .filter((n) => n.kind === "maker" && n.isVisible)
    .sort(byPlace)
    .map((m) => ({
      id: m.id,
      name: m.name,
      cars: children(m.id, "car").map((c) => ({
        id: c.id,
        name: c.name,
        types: children(c.id, "type").map((t) => ({ id: t.id, name: t.name })),
      })),
    }));
}

/** «ایران خودرو › دنا › دنا پلاس» — a car or type with the levels above it (admin lists). */
export function carLabel(nodes: readonly CarNode[], id: string): string {
  const names: string[] = [];
  let n = nodes.find((x) => x.id === id);
  while (n) {
    names.unshift(n.name);
    const pid: string | null = n.parentId;
    n = pid ? nodes.find((x) => x.id === pid) : undefined;
  }
  return names.join(" › ");
}

/** One maker, car or type typed in «فهرست‌ها» › «خودروها». */
export const carNodeSchema = z.object({
  id: optionalId,
  kind: z.enum(["maker", "car", "type"]),
  name: z.string().transform(normalizeName).pipe(z.string().min(2, "نام حداقل ۲ حرف است").max(200)),
  parentId: optionalId,
  shortCode: z
    .string()
    .default("")
    .transform((s) => s.trim().toUpperCase())
    .pipe(z.string().regex(/^[A-Z0-9]{0,5}$/, "کد خودرو فقط ۱ تا ۵ حرف یا عدد انگلیسی است، مثل PR"))
    .transform((s) => s || null),
});

/** A maker has no parent; a car's parent is a maker (or none: «بدون کارخانه»); a type's is a car. */
export function parentFits(kind: CarKind, parentKind: CarKind | null): boolean {
  if (kind === "maker") return parentKind === null;
  if (kind === "car") return parentKind === null || parentKind === "maker";
  return parentKind === "car";
}

/**
 * Car names from a file that the tree has no car for yet (#13). Each is made as a car; when a
 * maker has the very same name (e.g. «ام وی ام»), the car goes under that maker, since a car
 * with no maker may not share a maker's name.
 */
export function carsToCreate(
  names: readonly string[],
  knownCars: readonly string[],
  makers: readonly { id: string; name: string }[],
): { name: string; parentId: string | null }[] {
  const known = new Set(knownCars);
  return [...new Set(names)]
    .filter((n) => !known.has(n))
    .map((name) => ({ name, parentId: makers.find((m) => m.name === name)?.id ?? null }));
}

// ── Goods table (#29): every product on one page, filtered and sorted in the browser ─────────

export type GoodsRow = {
  id: string;
  code: string;
  name: string;
  brandName: string | null;
  warehouseId: string;
  warehouseName: string;
  purchasePriceToman: number | null;
  shopPriceToman: number | null;
  isActive: boolean;
  isUnavailable: boolean;
  /** From a warehouse's file: its name ends with the warehouse name (#3). */
  fromFile: boolean;
  /** «مناسبه» (#30): the manager pressed «تکمیل شد» for its cars. */
  fitsDone: boolean;
  /** The cars and types it fits. */
  carIds: string[];
};

export type GoodsFilters = {
  code: string;
  name: string;
  /** Brand name; "-" = goods with no brand. */
  brand: string;
  warehouse: string;
  status: "" | "active" | "inactive";
  stock: "" | "available" | "unavailable";
  /** «مناسبه»: "done" = ✅ تکمیل, "todo" = ❌ ناقص. */
  fits: "" | "done" | "todo";
};

export const NO_GOODS_FILTERS: GoodsFilters = { code: "", name: "", brand: "", warehouse: "", status: "", stock: "", fits: "" };

/** The goods that pass every filter at once. Code and name match by words, like the search. */
export function filterGoods(rows: readonly GoodsRow[], f: GoodsFilters): GoodsRow[] {
  const codeWords = searchWords(f.code);
  const nameWords = searchWords(f.name);
  return rows.filter((r) => {
    if (codeWords.length) {
      const code = normalizeSearch(r.code);
      if (!codeWords.every((w) => code.includes(w))) return false;
    }
    if (nameWords.length) {
      const name = normalizeSearch(r.name);
      if (!nameWords.every((w) => name.includes(w))) return false;
    }
    if (f.brand && (r.brandName ?? "-") !== f.brand) return false;
    if (f.warehouse && r.warehouseId !== f.warehouse) return false;
    if (f.status && r.isActive !== (f.status === "active")) return false;
    if (f.stock && r.isUnavailable !== (f.stock === "unavailable")) return false;
    if (f.fits && r.fitsDone !== (f.fits === "done")) return false;
    return true;
  });
}

/** Alphabetical by name (Persian order), آ→ی or ی→آ. */
export function sortGoodsByName<T extends { name: string }>(rows: readonly T[], dir: "asc" | "desc"): T[] {
  const sorted = [...rows].sort((a, b) => a.name.localeCompare(b.name, "fa"));
  return dir === "asc" ? sorted : sorted.reverse();
}

/** One name or technical code typed in the goods table (manager only). Same rules as the form. */
export const productCellSchema = z.discriminatedUnion("field", [
  z.object({ id: z.uuid(), field: z.literal("name"), value: productFormSchema.shape.name }),
  z.object({ id: z.uuid(), field: z.literal("code"), value: productFormSchema.shape.code }),
]);

/** A file good keeps its warehouse name at the end of its name, even if it was typed away. */
export function nameForSave(name: string, warehouseName: string, fromFile: boolean): string {
  return fromFile ? withBrand(name, warehouseName) : name;
}

// ── «مناسبه» (#30) ─────────────────────────────────────────────────────────────────────

/** The cars and types one product fits, sent from the «مناسبه» window (manager only). */
export const productFitsSchema = z.object({
  id: z.uuid("کالا پیدا نشد"),
  carIds: z
    .array(z.uuid("خودروی انتخاب‌شده پیدا نشد"))
    .default([])
    .transform((ids) => [...new Set(ids)]),
});

/** Ticks are on cars and types only: a maker or an id the tree does not have is refused. */
export function fitsIdsOk(nodes: readonly CarNode[], ids: readonly string[]): boolean {
  const kinds = new Map(nodes.map((n) => [n.id, n.kind]));
  return ids.every((id) => {
    const kind = kinds.get(id);
    return kind === "car" || kind === "type";
  });
}

/**
 * How the shop names one fitting car or type: a car by its name; a type by its name when that
 * already says the car («پژو 405 GLX»), otherwise «car › type» («دانگ فنگ H30 › H30 کراس»).
 */
export function shopCarLabel(nodes: readonly CarNode[], id: string): string {
  const n = nodes.find((x) => x.id === id);
  if (!n) return "";
  if (n.kind !== "type") return n.name;
  const car = nodes.find((x) => x.id === n.parentId);
  return car && !n.name.includes(car.name) ? `${car.name} › ${n.name}` : n.name;
}

/** A file's car links, without those of products the manager marked «✅ تکمیل» (his ticks win). */
export function linksToAdd<T extends { productId: string }>(links: readonly T[], checked: ReadonlySet<string>): T[] {
  return links.filter((l) => !checked.has(l.productId));
}

/** The same ids, in any order (the product form's cars were not changed). */
export function sameIds(a: readonly string[], b: readonly string[]): boolean {
  const x = new Set(a);
  const y = new Set(b);
  return x.size === y.size && [...x].every((id) => y.has(id));
}

// ── «دسته‌بندی» (#27) ───────────────────────────────────────────────────────────────────

/**
 * How a guess word and a name are read (#33): normalized like the search, punctuation as a space.
 * «لنت-ترمز» and «لنت ترمز» are the same word.
 */
export function wordKey(text: string): string {
  return normalizeSearch(text).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** A guess word: a product whose name has it is guessed into the (sub-)category. */
export type CategoryWord = { word: string; categoryId: string };

/**
 * The site's guess for a product's category, from its name. Persian part names start with what the
 * part is («لنت ترمز جلو پژو»), so the word found earliest in the name wins; at the same place the
 * longest («بلبرینگ کلاچ» over «بلبرینگ»). A word must start where a name word starts («لنت» is not
 * found in «پلنت») and may run into the rest of it («فیلتر» in «فیلترهوا»). No word → null.
 */
export function guessCategory(name: string, words: readonly CategoryWord[]): string | null {
  const text = ` ${wordKey(name)} `;
  let best: { at: number; len: number; categoryId: string } | null = null;
  for (const w of words) {
    const word = wordKey(w.word);
    if (!word) continue;
    const at = text.indexOf(` ${word}`);
    if (at < 0) continue;
    if (!best || at < best.at || (at === best.at && word.length > best.len)) {
      best = { at, len: word.length, categoryId: w.categoryId };
    }
  }
  return best?.categoryId ?? null;
}

/**
 * What saving the product form does to the category (#27). The form's choice is compared with the
 * category the page opened with: left as it was → null (keep what the product has now — a move in
 * «دسته‌بندی» or a guess made meanwhile is not undone); changed → the manager's own, confirmed;
 * emptied → «بدون حدس».
 */
export function categoryAfterForm(
  loaded: string | null,
  chosen: string | null,
): { categoryId: string | null; categoryState: "confirmed" | "none" } | null {
  if (loaded === chosen) return null;
  return { categoryId: chosen, categoryState: chosen ? "confirmed" : "none" };
}

/** The three work lists of «دسته‌بندی». */
export const CATEGORY_QUEUES = ["guess", "none", "confirmed"] as const;
export type CategoryQueue = (typeof CATEGORY_QUEUES)[number];

/** A queue from the address bar; anything else → «منتظر تأیید». */
export function categoryQueueParam(value: string | undefined): CategoryQueue {
  return (CATEGORY_QUEUES as readonly string[]).includes(value ?? "") ? (value as CategoryQueue) : "guess";
}

/** «تأیید» / «انتقال به…» on ticked goods. */
export const categoryBulkSchema = z.object({
  ids: z
    .array(z.uuid("کالا پیدا نشد"))
    .min(1, "هیچ کالایی انتخاب نشده است")
    .max(2000, "حداکثر ۲۰۰۰ کالا با هم")
    .transform((ids) => [...new Set(ids)]),
});

export const categoryMoveSchema = categoryBulkSchema.extend({
  categoryId: z.uuid("دسته را انتخاب کنید"),
});

export type CategoryCount = { confirmed: number; guess: number };

/**
 * Counts per category for the tree: goods directly in it, and for a main category also those in its
 * subs. `rows` = one row per (category, state) with how many goods.
 */
export function categoryCounts(
  categories: readonly { id: string; parentId: string | null }[],
  rows: readonly { categoryId: string; state: string | null; n: number }[],
): Map<string, CategoryCount> {
  const parent = new Map(categories.map((c) => [c.id, c.parentId]));
  const out = new Map<string, CategoryCount>(categories.map((c) => [c.id, { confirmed: 0, guess: 0 }]));
  for (const r of rows) {
    const key = r.state === "confirmed" ? "confirmed" : r.state === "guess" ? "guess" : null;
    if (!key) continue;
    for (const id of [r.categoryId, parent.get(r.categoryId)]) {
      const c = id ? out.get(id) : undefined;
      if (c) c[key] += r.n;
    }
  }
  return out;
}

/** A product in a «دسته‌بندی» work list. */
export type CategoryRow = {
  id: string;
  code: string;
  name: string;
  brandName: string | null;
  warehouseId: string;
  warehouseName: string;
  categoryId: string | null;
};

export type CategoryRowFilters = {
  code: string;
  name: string;
  /** Brand name; "-" = goods with no brand. */
  brand: string;
  warehouse: string;
  /** A category id (a main one also matches its subs); "-" = goods with no category. */
  category: string;
};

export const NO_CATEGORY_ROW_FILTERS: CategoryRowFilters = { code: "", name: "", brand: "", warehouse: "", category: "" };

/** The goods of a work list that pass every filter. Code and name match by words, like the search. */
export function filterCategoryRows(
  rows: readonly CategoryRow[],
  f: CategoryRowFilters,
  parentOf: ReadonlyMap<string, string | null>,
): CategoryRow[] {
  const codeWords = searchWords(f.code);
  const nameWords = searchWords(f.name);
  return rows.filter((r) => {
    if (codeWords.length && !codeWords.every((w) => normalizeSearch(r.code).includes(w))) return false;
    if (nameWords.length && !nameWords.every((w) => normalizeSearch(r.name).includes(w))) return false;
    if (f.brand && (r.brandName ?? "-") !== f.brand) return false;
    if (f.warehouse && r.warehouseId !== f.warehouse) return false;
    if (f.category === "-") return r.categoryId === null;
    if (f.category && r.categoryId !== f.category && (!r.categoryId || parentOf.get(r.categoryId) !== f.category)) return false;
    return true;
  });
}

// ── Guess words, re-guess and learning (#33) ───────────────────────────────────────────

/** A guess word as stored, with its row id. */
export type StoredWord = CategoryWord & { id: string };

/** A word typed in a category's ✎ card (or ticked after a move). */
export const categoryWordSchema = z.object({
  categoryId: z.uuid("دسته پیدا نشد"),
  word: z
    .string()
    .trim()
    .min(1, "کلمه را بنویسید")
    .max(60, "کلمه حداکثر ۶۰ حرف باشد")
    // Stored as guessing reads it: punctuation as one space («لنت - ترمز» → «لنت ترمز»).
    .transform((w) => w.replace(/[^\p{L}\p{N}]+/gu, " ").trim())
    .refine((w) => /\p{L}/u.test(w), "کلمه باید حرف داشته باشد، نه فقط عدد یا علامت"),
  move: z.literal("1").optional(),
});

/** The stored word that is the same as `word` (same after normalizing), or null. */
export function wordOwner<T extends { word: string }>(words: readonly T[], word: string): T | null {
  const key = wordKey(word);
  return words.find((w) => wordKey(w.word) === key) ?? null;
}

/** The letters-only words of a name, normalized («(لنت) ترمز - 405» → ["لنت", "ترمز"]). */
function nameWords(name: string): string[] {
  return wordKey(name)
    .split(" ")
    .filter((w) => /\p{L}/u.test(w));
}

export type WordSuggestion = { word: string; ownerId: string | null };

/**
 * Learning (#33): words to offer after goods are moved to `targetId` — from each name its first word
 * and its first two words. Words already in the target are left out; a word of another category
 * carries that category (`ownerId`), so the page can say it will move.
 */
export function suggestWords(
  names: readonly string[],
  words: readonly CategoryWord[],
  targetId: string,
  max = 8,
): WordSuggestion[] {
  const out: WordSuggestion[] = [];
  const seen = new Set<string>();
  for (const name of names) {
    const ws = nameWords(name);
    for (const word of [ws[0], ws.length > 1 ? `${ws[0]} ${ws[1]}` : undefined]) {
      if (!word || seen.has(word)) continue;
      seen.add(word);
      const owner = wordOwner(words, word);
      if (owner?.categoryId === targetId) continue;
      out.push({ word, ownerId: owner?.categoryId ?? null });
      if (out.length >= max) return out;
    }
  }
  return out;
}

/**
 * «دوباره حدس بزن» (#33): the goods whose guess changes with the current words. Only goods in
 * «منتظر تأیید» or «بدون حدس»; confirmed ones are never listed.
 */
export function reguessChanges(
  products: readonly { id: string; name: string; categoryId: string | null; state: string | null }[],
  words: readonly CategoryWord[],
): { id: string; categoryId: string | null }[] {
  const out: { id: string; categoryId: string | null }[] = [];
  for (const p of products) {
    if (p.state !== "guess" && p.state !== "none") continue;
    const next = guessCategory(p.name, words);
    const now = p.state === "guess" ? p.categoryId : null;
    if (next !== now) out.push({ id: p.id, categoryId: next });
  }
  return out;
}

/**
 * Switched-off warehouses (#4) split for the shop's SQL: goods of `hidden` ones leave the shop,
 * goods of `unavailable` ones show «ناموجود». Must match warehouses' `effectiveShopState`.
 */
export function offWarehouseLists(modes: ReadonlyMap<string, "hidden" | "unavailable">): {
  hidden: string[];
  unavailable: string[];
} {
  const all = [...modes];
  return {
    hidden: all.filter(([, m]) => m === "hidden").map(([id]) => id),
    unavailable: all.filter(([, m]) => m === "unavailable").map(([id]) => id),
  };
}

// ── ISACO robot (#22) ──────────────────────────────────────────────────────────────────

const TEHRAN_MS = 3.5 * 60 * 60 * 1000; // Iran has no daylight saving since 2022.

/** The robot's times, Tehran: 08:00 and 14:00, every day of the week. */
export const ISACO_ROBOT_HOURS = [8, 14] as const;

/** A slot may still start this long after its time (a short restart of the server). */
export const ISACO_SLOT_GRACE_MINUTES = 120;
/** A robot run not finished after this long is taken as dead (the server stopped in the middle). */
export const ISACO_STALE_MINUTES = 10;

/**
 * The scheduled slot to run now, e.g. "2026-12-03 08" (Tehran date and hour), or null. A slot runs
 * once: `done` holds the slots already run (their unique key in the DB, too).
 */
export function isacoSlotDue(now: Date, done: ReadonlySet<string>): string | null {
  const t = new Date(now.getTime() + TEHRAN_MS);
  const minutes = t.getUTCHours() * 60 + t.getUTCMinutes();
  const day = t.toISOString().slice(0, 10);
  for (const h of ISACO_ROBOT_HOURS) {
    const slot = `${day} ${String(h).padStart(2, "0")}`;
    if (minutes >= h * 60 && minutes < h * 60 + ISACO_SLOT_GRACE_MINUTES && !done.has(slot)) return slot;
  }
  return null;
}

/** Why a robot run failed, in words staff understand. */
export const ISACO_ROBOT_ERRORS = {
  notSetUp: "ربات ایساکو تنظیم نشده (مشخصات ورود یا مرورگر روی سرور نیست)",
  siteDown: "سایت ایساکو باز نشد (قطع یا خیلی کند بود)",
  login: "ورود به سایت ایساکو نشد (کد نمایندگی، نام کاربری یا رمز را روی سرور بررسی کنید)",
  captcha: "سایت ایساکو کد امنیتی خواست؛ ربات ایستاد. فایل را دستی بگذارید.",
  noFile: "فایل قیمت از سایت ایساکو نرسید (شاید صفحه‌ی سایت عوض شده)",
  tooBig: "فایل قیمت ایساکو بیشتر از ۳۰ مگابایت بود",
  busy: "ربات همین حالا در حال گرفتن قیمت است",
  interrupted: "کار ربات نیمه‌کاره ماند (سرور وسط کار خاموش شد یا خطا داد)",
  unknown: "خطای ناشناخته در ربات ایساکو",
} as const;

export type IsacoRobotError = keyof typeof ISACO_ROBOT_ERRORS;

/**
 * Any text the robot keeps or shows, with the ISACO sign-in values taken out (they may appear in a
 * browser error). Short: the reason line of a run.
 */
export function maskSecrets(text: string, secrets: readonly (string | undefined)[]): string {
  let out = text;
  for (const s of secrets) if (s && s.length >= 3) out = out.split(s).join("***");
  return out.slice(0, 300);
}

/** The red line at the top of the admin (every staff member): only while the newest robot run failed. */
export function robotFailureBanner(last: { ok: boolean; error: string } | null): string | null {
  return last && !last.ok ? `ربات ایساکو قیمت‌ها را نگرفت: ${last.error}` : null;
}

/** The yellow line (manager only): the newest ISACO price run has big changes not yet approved. */
export function isacoWaitingBanner(last: { waiting: number; approvedAt: Date | null } | null, isManager: boolean): string | null {
  if (!isManager || !last || last.waiting === 0 || last.approvedAt) return null;
  return `${groupFa(last.waiting)} تغییر بزرگ قیمت ایساکو منتظر تأیید است`;
}

// ── ISACO price report (#22) ───────────────────────────────────────────────────────────

/** What one ISACO-warehouse good did in a price run (the «دانلود گزارش» Excel). */
/** `skipped`: a big jump that was approved but not applied, as the good's price changed meanwhile. */
export type IsacoReportKind = "changed" | "waiting" | "same" | "missing" | "no_price" | "skipped";

export type IsacoReportRow = { productId: string; kind: IsacoReportKind; oldToman: number | null; newToman: number | null };

/** Every good of the ISACO warehouse with what the run did to it (same decisions as `planIsacoPrices`). */
export function isacoReportRows(
  isacoWarehouseId: string,
  goods: readonly IsacoGood[],
  prices: ReadonlyMap<string, number | null>,
  plan: IsacoPlan,
): IsacoReportRow[] {
  const waiting = new Set(plan.waiting.map((c) => c.id));
  return goods
    .filter((g) => g.warehouseId === isacoWarehouseId)
    .map((g): IsacoReportRow => {
      const base = { productId: g.id, oldToman: g.purchasePriceToman };
      if (!prices.has(g.code)) return { ...base, kind: "missing", newToman: null };
      const price = prices.get(g.code) ?? null;
      if (price === null) return { ...base, kind: "no_price", newToman: null };
      if (price === g.purchasePriceToman) return { ...base, kind: "same", newToman: price };
      return { ...base, kind: waiting.has(g.id) ? "waiting" : "changed", newToman: price };
    });
}

export const ISACO_REPORT_LABELS: Record<IsacoReportKind, string> = {
  changed: "قیمت عوض شد",
  waiting: "تغییر بزرگ، منتظر تأیید",
  same: "قیمت همان بود",
  missing: "در فایل ایساکو پیدا نشد (قیمت قبلی ماند)",
  no_price: "قیمت صفر یا خالی در فایل (قیمت قبلی ماند)",
  skipped: "تغییر بزرگ، اعمال نشد (قیمت در این فاصله عوض شده بود)",
};

/** Row colours: green changed, orange waiting, yellow same, red not found / no price. */
export const ISACO_REPORT_FILLS = { changed: "green", waiting: "orange", same: "yellow", missing: "red", no_price: "red", skipped: "red" } as const;

const REPORT_ORDER: IsacoReportKind[] = ["changed", "waiting", "skipped", "same", "missing", "no_price"];

/** The report sheet: a title, the counts, the headers, then one coloured row per good (grouped, by code). */
export function isacoReportSheet(
  title: string,
  rows: readonly (IsacoReportRow & { code: string; name: string })[],
  approved: boolean,
) {
  const sorted = [...rows].sort((a, b) => REPORT_ORDER.indexOf(a.kind) - REPORT_ORDER.indexOf(b.kind) || a.code.localeCompare(b.code));
  const count = (k: IsacoReportKind) => rows.filter((r) => r.kind === k).length;
  const label = (k: IsacoReportKind) => (k === "waiting" && approved ? "تغییر بزرگ، تأیید شد" : ISACO_REPORT_LABELS[k]);
  const head: (string | number | null)[][] = [
    [title],
    REPORT_ORDER.filter((k) => k !== "skipped" || count(k) > 0).map((k) => `${label(k)}: ${count(k)}`),
    [],
    ["کد کالا", "نام کالا", "قیمت خرید قبلی (تومان)", "قیمت خرید جدید (تومان)", "درصد تغییر", "وضعیت"],
  ];
  const body = sorted.map((r) => [r.code, r.name, r.oldToman, r.newToman, priceChange(r.oldToman, r.newToman), label(r.kind)]);
  const fills: Record<number, (typeof ISACO_REPORT_FILLS)[IsacoReportKind]> = {};
  sorted.forEach((r, i) => (fills[head.length + i] = ISACO_REPORT_FILLS[r.kind]));
  return { rows: [...head, ...body], boldRows: [0, 3], fills, changeColumns: [4], widths: [22, 50, 22, 22, 14, 40] };
}

/** (new − old) / old, e.g. 0.125 for +12.5%; null without both prices or with an old price of 0. */
export function priceChange(oldToman: number | null, newToman: number | null): number | null {
  if (oldToman === null || newToman === null || oldToman <= 0) return null;
  return (newToman - oldToman) / oldToman;
}
