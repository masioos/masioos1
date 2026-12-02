import { getCurrentStaff } from "@/modules/staff";
import { staffAlertList } from "../service";
import { StaffAlert } from "./alerts";

/** Admin menu: the orange number beside «درخواست‌ها», its sounds and its box (#39). Place inside <Suspense>. */
export async function RequestsMenuBadge() {
  // Shopper names and messages: staff only, wherever this is placed.
  if (!(await getCurrentStaff())) return null;
  return <StaffAlert initial={await staffAlertList()} />;
}
