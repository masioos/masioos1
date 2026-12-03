import { Suspense } from "react";
import { AccountingOnly, AccountView } from "@/modules/accounting";

// One counterparty's account (#43).
export default function AccountPage({ params }: PageProps<"/admin/accounting/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-8">
      <Suspense fallback={<p>در حال بارگذاری…</p>}>
        <AccountingOnly>
          <Account params={params} />
        </AccountingOnly>
      </Suspense>
    </main>
  );
}

async function Account({ params }: { params: PageProps<"/admin/accounting/[id]">["params"] }) {
  const { id } = await params;
  return <AccountView id={id} />;
}
