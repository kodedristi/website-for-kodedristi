import { SITEMAP_NAMES, getSitemapEntries, urlsetResponse } from "@/lib/content/sitemaps";

/** Same interval as the index; see `app/sitemap.xml/route.ts`. */
export const revalidate = 600;
export const dynamicParams = false;

export function generateStaticParams() {
  return SITEMAP_NAMES.map((name) => ({ name: `${name}.xml` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const section = SITEMAP_NAMES.find((n) => `${n}.xml` === name);
  if (!section) return new Response("Not found", { status: 404 });
  return urlsetResponse(await getSitemapEntries(section));
}
