import { sitemapIndexResponse } from "@/lib/content/sitemaps";

/**
 * Rebuilt every ten minutes, like the insights pages. Without this the
 * sitemaps are generated once at build time, so an article that goes live
 * later on its schedule would not be listed until the next deploy.
 */
export const revalidate = 600;

export function GET() {
  return sitemapIndexResponse();
}
