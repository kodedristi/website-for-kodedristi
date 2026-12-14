import { listContent } from "@/lib/content/store";
import { SEO_PAGES, type PageSeoData } from "@/lib/content/schemas";
import { SITE_URL as BASE, absoluteUrl } from "@/lib/content/seo";
import { INDUSTRIES } from "@/lib/data/industries";
import { RETIRED_SOLUTION_SLUGS } from "@/lib/data/solutions";
import { getAuthors } from "@/lib/content/authors";
import { isLive } from "@/lib/content/scheduling";

/**
 * The site's sitemaps: `/sitemap.xml` is an index, and each section below is
 * its own file at `/sitemaps/<name>.xml`. Search Console reports indexing per
 * file, so this shows which section is being left out.
 */
export const SITEMAP_NAMES = [
  "pages",
  "services",
  "products",
  "industries",
  "projects",
  "articles",
  "courses",
  "gallery",
] as const;

export type SitemapName = (typeof SITEMAP_NAMES)[number];

export type SitemapEntry = { url: string; lastModified?: Date; image?: string };

/** Which file each fixed page belongs in. A page not listed goes in `pages`,
 *  so one added to SEO_PAGES is never left out. */
const SECTION_OF_PATH: Record<string, SitemapName> = {
  "/solutions": "services",
  "/outsourcing": "services",
  "/seo-services-nepal": "services",
  "/digital-transformation-nepal": "services",
  "/products": "products",
  "/erp-software-nepal": "products",
  "/crm-software-nepal": "products",
  "/hr-payroll-software-nepal": "products",
  "/inventory-management-software-nepal": "products",
  "/industries": "industries",
  "/projects": "projects",
  "/insights": "articles",
  "/learn": "courses",
};

/** Content types that own a `/<segment>/<slug>` page. */
const DETAIL_ROUTES: { type: string; segment: string; section: SitemapName }[] = [
  { type: "solution", segment: "solutions", section: "services" },
  { type: "product", segment: "products", section: "products" },
  { type: "project", segment: "projects", section: "projects" },
  { type: "article", segment: "insights", section: "articles" },
  { type: "course", segment: "learn", section: "courses" },
  { type: "gallery", segment: "gallery", section: "gallery" },
];

/** Paths the admin has ticked "hide from search engines" on. A sitemap entry
 *  for a noindex page is a contradiction Search Console reports as an error. */
async function hiddenPaths(): Promise<Set<string>> {
  const hidden = new Set<string>();
  try {
    const rows = await listContent<PageSeoData>("page-seo");
    for (const row of rows) {
      if (row.data.noIndex && row.data.path) hidden.add(row.data.path);
    }
  } catch {
    // DB down - nothing hidden.
  }
  return hidden;
}

/** The URLs of one section. Fixed pages carry no `lastModified`: they are not
 *  tracked per page, and stamping "now" teaches crawlers to ignore the field. */
export async function getSitemapEntries(name: SitemapName): Promise<SitemapEntry[]> {
  const hidden = await hiddenPaths();

  const entries: SitemapEntry[] = SEO_PAGES.filter(
    (p) => !hidden.has(p.path) && (SECTION_OF_PATH[p.path] ?? "pages") === name
  ).map((p) => ({ url: p.path === "/" ? BASE : `${BASE}${p.path}` }));

  // Industry pages are defined in code, not the CMS.
  if (name === "industries") {
    entries.push(...INDUSTRIES.map((i) => ({ url: `${BASE}/industries/${i.slug}` })));
  }

  for (const { type, segment, section } of DETAIL_ROUTES) {
    if (section !== name) continue;
    try {
      const now = Date.now();
      for (const item of await listContent(type)) {
        if (!item.slug) continue;
        if (type === "solution" && RETIRED_SOLUTION_SLUGS.has(item.slug)) continue;
        // A scheduled article is not a page yet; listing it would hand
        // crawlers a 404. Only articles carry `publishAt`.
        if (type === "article" && !isLive(item.data as { publishAt?: string }, now)) continue;
        // Items keep their artwork under `image` (or `coverImage` for
        // galleries); listing it lets Google Images find it.
        const data = item.data as { image?: string; coverImage?: string };
        const image = (data.image || data.coverImage)?.trim();
        entries.push({
          url: `${BASE}/${segment}/${item.slug}`,
          lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
          image: image ? absoluteUrl(image) : undefined,
        });
      }
    } catch {
      // DB down - this type contributes nothing.
    }
  }

  // Author profiles exist only for team members with an article.
  if (name === "articles") {
    try {
      entries.push(...(await getAuthors()).map((a) => ({ url: `${BASE}/team/${a.member.slug}` })));
    } catch {
      // DB down - no author pages this time.
    }
  }

  return entries;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function xmlResponse(body: string): Response {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

const tag = (name: string, value: string) => `<${name}>${escapeXml(value)}</${name}>`;

export function urlsetResponse(entries: SitemapEntry[]): Response {
  const urls = entries.map((e) =>
    [
      "<url>",
      tag("loc", e.url),
      e.lastModified ? tag("lastmod", e.lastModified.toISOString()) : "",
      e.image ? `<image:image>${tag("image:loc", e.image)}</image:image>` : "",
      "</url>",
    ].join("")
  );
  return xmlResponse(
    [
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
      ...urls,
      "</urlset>",
    ].join("\n")
  );
}

/** The index. A section with no URLs is left out: an empty sitemap is
 *  reported as an error. */
export async function sitemapIndexResponse(): Promise<Response> {
  const sections = await Promise.all(
    SITEMAP_NAMES.map(async (name) => ({ name, entries: await getSitemapEntries(name) }))
  );
  const sitemaps = sections
    .filter((s) => s.entries.length > 0)
    .map(({ name, entries }) => {
      const newest = Math.max(0, ...entries.map((e) => e.lastModified?.getTime() ?? 0));
      return [
        "<sitemap>",
        tag("loc", `${BASE}/sitemaps/${name}.xml`),
        newest ? tag("lastmod", new Date(newest).toISOString()) : "",
        "</sitemap>",
      ].join("");
    });
  return xmlResponse(
    ['<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...sitemaps, "</sitemapindex>"].join("\n")
  );
}
