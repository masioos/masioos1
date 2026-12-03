import { readAccountingReceiptForViewer } from "@/modules/accounting";

// Receipt photos of manual account lines (#43): staff who see accounting only, never cached.
export async function GET(_req: Request, ctx: RouteContext<"/admin/accounting/receipts/[file]">) {
  const { file } = await ctx.params;
  const photo = await readAccountingReceiptForViewer(file);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(photo.bytes), {
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
