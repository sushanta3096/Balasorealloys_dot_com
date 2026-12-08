import { revalidatePath } from "next/cache";

/**
 * Called by the Django admin after content is saved (cms/site_refresh.py), so edits show at once
 * instead of after the 60-second cache. Protected by the shared REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidatePath("/", "layout"); // every page: menus, sections, news, sitemap
  return Response.json({ ok: true, at: new Date().toISOString() });
}
