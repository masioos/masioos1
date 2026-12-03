import { Suspense } from "react";
import { AccountingOnly, AccountsList } from "@/modules/accounting";

// «حسابداری» (#43): every counterparty with «مبلغ بدهکاری ما» and «مبلغ بستانکاری ما».
export default function AccountingPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">حسابداری</h1>
      <Suspense fallback={<p>در حال بارگذاری…</p>}>
        <AccountingOnly>
          <AccountsList />
        </AccountingOnly>
      </Suspense>
    </main>
  );
}
