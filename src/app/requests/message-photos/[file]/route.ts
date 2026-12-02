import { readMessagePhoto } from "@/modules/requests";

// Photos sent in request messages (#11): the shopper of that request and signed-in staff only, never cached.
export async function GET(_req: Request, ctx: RouteContext<"/requests/message-photos/[file]">) {
  const { file } = await ctx.params;
  const photo = await readMessagePhoto(file);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(photo.bytes), {
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
