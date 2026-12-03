import { Suspense } from "react";
import { SalesLedgerPrint } from "@/modules/requests";

// «PDF چاپی» of the sales ledger (#44): print it, or pick «Save as PDF» in the print window.
export default function SalesPrintPage(props: PageProps<"/admin/accounting/sales/print">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-8 print:max-w-none print:p-0">
      <Suspense fallback={<p>در حال بارگذاری…</p>}>
        <SalesLedgerPrint searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
