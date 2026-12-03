import { Suspense } from "react";
import { SalesLedgerPage } from "@/modules/requests";

// «دفتر فروش» (#44): paid orders of a period, with Excel and a printable PDF.
export default function SalesPage(props: PageProps<"/admin/accounting/sales">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">دفتر فروش</h1>
      <Suspense fallback={<p>در حال بارگذاری…</p>}>
        <SalesLedgerPage searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
