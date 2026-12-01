import { listCarNodes, listItems } from "../service";
import { CarTreeEditor } from "./car-tree";
import { ListManager } from "./list-manager";

// Admin: the lists staff define once (cars, brands, countries, part groups). Categories are edited
// in «دسته‌بندی» (#27).
export async function CatalogLists() {
  const [cars, brands, countries, partGroups] = await Promise.all([
    listCarNodes(),
    listItems("brands"),
    listItems("countries"),
    listItems("partGroups"),
  ]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CarTreeEditor nodes={cars} />
      <ListManager kind="brands" title="برندها" items={brands} />
      <ListManager kind="countries" title="کشورهای سازنده" items={countries} />
      <ListManager kind="partGroups" title="گروه‌های قطعه (مدل‌های دیگر)" items={partGroups} />
    </div>
  );
}
