import { isacoReportXlsx } from "@/modules/catalog";

// «دانلود گزارش» of the newest ISACO price run (#22): manager only, never cached.
export async function GET() {
  const file = await isacoReportXlsx();
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(file.bytes), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${file.name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
