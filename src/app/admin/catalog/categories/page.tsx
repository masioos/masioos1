import { Suspense } from "react";
import { CategoriesAdmin } from "@/modules/catalog";
import { ManagerOnly } from "@/modules/staff";

export default function CategoriesPage({ searchParams }: PageProps<"/admin/catalog/categories">) {
  // Full width: the goods list needs room for every column (#27).
  return (
    <main className="flex w-full flex-col gap-6 px-4 py-8 lg:px-6">
      <h1 className="text-2xl font-bold">دسته‌بندی</h1>
      <Suspense fallback={<p>در حال بارگذاری…</p>}>
        <ManagerOnly>
          <CategoriesAdmin searchParams={searchParams} />
        </ManagerOnly>
      </Suspense>
    </main>
  );
}
