import Link from "next/link";
import { getIsacoWarehouseId } from "@/modules/settings";
import { getCurrentStaff } from "@/modules/staff";
import { isacoWaitingBanner, robotFailureBanner } from "../rules";
import { lastFinishedRobotRun, lastIsacoRun } from "../service";

/**
 * The ISACO lines at the top of the admin (#22): red for every staff member while the robot's newest
 * run failed; yellow for the manager while big price changes wait. Both open «قیمت ایساکو».
 */
export async function IsacoBanners() {
  const staff = await getCurrentStaff();
  if (!staff) return null;
  const [robot, run, isacoId] = await Promise.all([lastFinishedRobotRun(), lastIsacoRun(), getIsacoWarehouseId()]);
  const red = robotFailureBanner(robot);
  const yellow = isacoWaitingBanner(run, staff.role === "manager");
  if (!red && !yellow) return null;
  const href = isacoId ? `/admin/warehouses?w=${isacoId}#isaco-robot` : "/admin/warehouses";
  const redClass = "rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-900";
  return (
    <div className="flex flex-col gap-2 px-8 pt-3 print:hidden">
      {red &&
        // «انبارها» is for the manager only: sellers just read the line.
        (staff.role === "manager" ? (
          <Link href={href} className={`${redClass} hover:bg-red-100`}>
            {red}
          </Link>
        ) : (
          <p className={redClass}>{red}</p>
        ))}
      {yellow && (
        <Link href={href} className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 hover:bg-amber-100">
          {yellow}
        </Link>
      )}
    </div>
  );
}
