import { ledgerRange, salesLedgerXlsx } from "@/modules/requests";

// «دانلود اکسل» of the sales ledger (#44): staff who see accounting only, never cached.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const range = ledgerRange({ from: url.searchParams.get("from"), to: url.searchParams.get("to") }, new Date());
  if (!range.ok) return new Response(range.error, { status: 400 });
  const bytes = await salesLedgerXlsx(range.from, range.toExclusive, `از ${range.fromText} تا ${range.toText}`);
  if (!bytes) return new Response("Not found", { status: 404 });
  const name = `sales-${range.fromText.replaceAll("/", "-")}-to-${range.toText.replaceAll("/", "-")}.xlsx`;
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
