import Link from "next/link";
import { notFound } from "next/navigation";
import { faDateTime } from "@/lib/date";
import { canSee, requireStaff } from "@/modules/staff";
import { carLabel, formatToman, isUuid } from "../rules";
import {
  getProductForEdit,
  priceHistory,
  listProductFormOptions,
  listAllProductsAdmin,
  listCarNodes,
} from "../service";
import { ProductFits } from "./fits-window";
import { FlagButton } from "./flag-button";
import { GoodsTable } from "./goods-table";
import { PhotoManager } from "./photo-manager";
import { ProductForm } from "./product-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const price = (n: number | null) => (n === null ? "—" : formatToman(n));

/** «کالاها» (#29): every product, filtered, sorted and edited in the browser table. */
export async function ProductAdminTable() {
  const viewer = await requireStaff();
  // Sellers: read-only cells; purchase price only when the manager allowed it.
  const showPurchase = canSee(viewer, "purchasePrice");
  // The rows go to the browser: no purchase price in them for a seller who may not see it.
  const [all, carNodes] = await Promise.all([listAllProductsAdmin(), listCarNodes()]);
  const rows = all.map((r) => (showPurchase ? r : { ...r, purchasePriceToman: null }));
  return <GoodsTable rows={rows} carNodes={carNodes} manager={viewer.role === "manager"} showPurchase={showPurchase} />;
}

export async function NewProduct() {
  const options = await listProductFormOptions();
  if (options.warehouses.length === 0) {
    return (
      <p>
        اول یک انبار بسازید:{" "}
        <Link className="text-primary underline" href="/admin/warehouses">
          انبارها
        </Link>
      </p>
    );
  }
  return <ProductForm options={options} />;
}

export async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const [data, options, history, carNodes] = await Promise.all([
    getProductForEdit(id),
    listProductFormOptions(),
    priceHistory(id),
    listCarNodes(),
  ]);
  if (!data) notFound();
  const { product, carIds, photos } = data;

  return (
    <div className="flex flex-col gap-6">
      {one(sp.saved) && <p className="text-sm text-green-700">کالا ثبت شد. حالا می‌توانید عکس و خودروهای مناسب را اضافه کنید.</p>}
      <div className="flex flex-wrap items-center gap-3">
        <FlagButton id={product.id} flag="isActive" value={product.isActive} />
        <FlagButton id={product.id} flag="isUnavailable" value={product.isUnavailable} />
        {product.isActive && (
          <Link className="text-primary text-sm underline" href={`/p/${encodeURIComponent(product.code)}`}>
            دیدن در فروشگاه
          </Link>
        )}
      </div>
      <ProductForm options={options} product={product} />
      <ProductFits
        productId={product.id}
        productName={product.name}
        done={product.fitsCheckedAt !== null}
        carIds={carIds}
        cars={carIds.map((id) => ({ id, label: carLabel(carNodes, id) })).sort((a, b) => a.label.localeCompare(b.label, "fa"))}
        carNodes={carNodes}
      />
      <PhotoManager productId={product.id} photos={photos} />
      <PriceHistory rows={history} />
    </div>
  );
}

const SOURCE_NAMES = { hand: "دستی", sheet: "فایل موجودی", isaco: "ایساکو" } as const;

/** «تاریخچه‌ی قیمت خرید» (#8): every purchase-price change, newest first. Manager only (edit page). */
function PriceHistory({ rows }: { rows: Awaited<ReturnType<typeof priceHistory>> }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">تاریخچه‌ی قیمت خرید</h2>
      {rows.length === 0 ? (
        <p className="text-muted-foreground text-sm">هنوز تغییری ثبت نشده است.</p>
      ) : (
        <div dir="ltr" className="max-h-80 overflow-auto rounded-lg border">
          <table dir="rtl" className="w-full bg-[#fbf7f2] text-sm">
            <thead className="sticky top-0 bg-blue-100">
              <tr className="text-right">
                <th className="p-2">زمان</th>
                <th className="p-2">قیمت قبلی</th>
                <th className="p-2">قیمت تازه</th>
                <th className="p-2">از کجا</th>
                <th className="p-2">چه کسی</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-[#ece3d6]">
                  <td className="p-2">{faDateTime(r.at)}</td>
                  <td className="p-2">{price(r.oldToman)}</td>
                  <td className="p-2">{price(r.newToman)}</td>
                  <td className="p-2">{SOURCE_NAMES[r.source]}</td>
                  <td className="p-2">{r.staffName || (!r.staffId && r.source === "isaco" ? "ربات ایساکو" : "—")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
