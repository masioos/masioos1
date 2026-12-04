// Public surface of the catalog module. Code outside this folder imports ONLY from here:
//   import { ShopSearch } from "@/modules/catalog";
// Server-only: never import this file from a client component.

// Shop
export { ProductDetails, ShopSearch, type ProductAction } from "./ui/shop";
export { PriceText } from "./ui/product-card";
// Admin
export { EditProduct, NewProduct, ProductAdminTable } from "./ui/admin-products";
export { CatalogLists } from "./ui/lists-page";
export { CategoriesAdmin } from "./ui/categories-page";
// ISACO prices (#8): the page, and the upload route /admin/isaco (file too big for a server action)
export { WarehousePanel } from "./ui/warehouse-panel";
export { uploadIsacoFile } from "./isaco-upload";
// ISACO robot (#22): the 08:00 / 14:00 schedule, started by src/instrumentation.ts
export { startIsacoSchedule } from "./isaco-robot";
export { IsacoBanners } from "./ui/isaco-banners";
export { isacoReportXlsx } from "./isaco-report";
// Media route (/media/<file>), cart and requests (#5)
export { getCartProducts, getProductForStaff, getPurchasePrices, readPhoto, type CartProduct } from "./service";
export { canAddToCart, formatToman, maxQuantity, UNIT_NAMES, unitPriceLabel, type Unit } from "./rules";
export type { Product } from "./schema";
