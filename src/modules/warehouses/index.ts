// Public surface of the warehouses module. Code outside this folder imports ONLY from here:
//   import { WarehouseTable } from "@/modules/warehouses";
// Add an export here when another module or a page needs it. Keep everything else private.
// listWarehouses / getWarehouseProfits are server-only: never import this file from a client component.

export { CreateWarehouseForm } from "./ui/create-warehouse-form";
export { selectedWarehouse, WarehouseTable } from "./ui/warehouse-table";
export { getWarehouseProfits, listWarehouses } from "./service";
// The import of a price list (#3, catalog) sets a missing warehouse code typed in its preview.
export { setWarehouseCodePrefix } from "./service";
export type { Warehouse } from "./schema";
// Switch a warehouse off (#4): catalog's shop reads hide its goods or mark them «ناموجود».
export { getWarehouseOffModes } from "./service";
export { effectiveShopState, type OffMode } from "./rules";
// «خرید مستقیم» (#6): requests decide whether a cart skips staff confirmation.
export { getDirectWarehouseIds } from "./service";
