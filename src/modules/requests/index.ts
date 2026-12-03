// Public surface of the requests module (cart, requests, staff confirmation). Server-only.
// Depends on catalog, customers, warehouses, accounting, settings and staff through their index.ts;
// no module depends on requests (app pages only).

// Shop
export { AddToCartButton } from "./ui/add-to-cart";
export { CartPage } from "./ui/cart-page";
export { SiteHeaderLinks } from "./ui/site-header";
export { MyRequest, MyRequests } from "./ui/shopper-pages";
// Admin
export { RequestsTable, StaffRequest } from "./ui/staff-pages";
export { RequestsMenuBadge } from "./ui/admin-alert";
// Receipt photos: payments at /admin/receipts/<file> (staff only); refunds at
// /requests/refund-receipts/<file> (staff and the shopper of that request).
export { readMessagePhoto, readReceipt, readRefundReceipt } from "./service";
// «دفتر فروش» (#44), placed on accounting's pages: page, print page, Excel file.
export { SalesLedgerPage, SalesLedgerPrint } from "./ui/ledger";
export { salesLedgerXlsx } from "./ledger";
export { ledgerRange } from "./rules";
