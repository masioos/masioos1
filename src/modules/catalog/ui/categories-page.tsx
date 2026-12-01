import Link from "next/link";
import { groupFa } from "@/lib/money";
import { requireManager } from "@/modules/staff";
import { categoryTree, guessPendingCategories, listCategoryQueue } from "../service";
import { CATEGORY_QUEUES, categoryQueueParam, type CategoryQueue } from "../rules";
import { CategoryWorkspace } from "./category-queue";

// «دسته‌بندی» (#27): the work lists of goods whose category the site guessed, could not guess, or
// the manager confirmed, beside the category tree (with its editing).

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const QUEUE_NAMES: Record<CategoryQueue, string> = {
  guess: "⏳ منتظر تأیید",
  none: "❔ بدون حدس",
  confirmed: "✅ تأییدشده",
};

export async function CategoriesAdmin({ searchParams }: { searchParams: SearchParams }) {
  await requireManager();
  const v = (await searchParams).queue;
  const queue = categoryQueueParam(Array.isArray(v) ? v[0] : v);

  // Goods not guessed yet (all of them on the first visit, or ones made by hand) are guessed now.
  await guessPendingCategories();
  const [nodes, list] = await Promise.all([categoryTree(), listCategoryQueue(queue)]);

  return (
    <div className="flex flex-col gap-4">
      <nav className="flex flex-wrap gap-2">
        {CATEGORY_QUEUES.map((qu) => (
          <Link
            key={qu}
            href={qu === "guess" ? "/admin/catalog/categories" : `/admin/catalog/categories?queue=${qu}`}
            className={`rounded-lg border px-4 py-2 text-sm shadow-sm ${qu === queue ? "bg-primary text-primary-foreground font-bold" : "bg-white hover:bg-[#f3ece2]"}`}
          >
            {QUEUE_NAMES[qu]} ({groupFa(list.counts[qu])})
          </Link>
        ))}
      </nav>
      {/* A new list starts with no filters or ticks. */}
      <CategoryWorkspace key={queue} queue={queue} rows={list.rows} nodes={nodes} />
    </div>
  );
}
