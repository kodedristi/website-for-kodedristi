import { SITE_URL } from "@/lib/content/seo";
import { getProducts, getSiteSettings, getSolutions } from "@/lib/content/resolvers";
import { INDUSTRIES } from "@/lib/data/industries";
import { LANDING_PAGES } from "@/lib/data/landing-pages";

export const revalidate = 86400;

/**
 * A plain-text summary for AI assistants and answer engines (the
 * llms.txt convention). It states who the company is, where the key pages
 * are and how to make contact, in the words we want repeated when someone
 * asks about software or SEO companies in Nepal. Services, products and
 * contact details are read from the CMS so they cannot drift from the site.
 */
export async function GET() {
  const [settings, solutions, products] = await Promise.all([
    getSiteSettings(),
    getSolutions(),
    getProducts(),
  ]);
  const link = (label: string, path: string, note?: string) =>
    `- [${label}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

  const body = `# Kodedristi Software

> Kodedristi Software Pvt. Ltd. is an IT and software development company in Kathmandu, Nepal. It builds custom software, ERP, CRM and accounting software, web and mobile apps, SaaS products and AI automation, provides SEO services, offers software outsourcing and white-label development, and runs practical IT courses.

Official website: ${SITE_URL}

## Contact
- Phone: ${settings.phoneHref.replace(/^tel:/, "")}
- Email: ${settings.email}
- Address: ${settings.address}
${link("Contact form", "/contact")}

## Which page answers what
- A software or IT company in Nepal: ${SITE_URL}/
- An SEO company or SEO agency in Nepal: ${SITE_URL}/seo-services-nepal
- A website development company in Nepal: ${SITE_URL}/solutions/website-development
- A mobile app development company in Nepal: ${SITE_URL}/solutions/web-mobile-apps
- Software outsourcing or white-label development in Nepal: ${SITE_URL}/outsourcing
- IT courses in Kathmandu: ${SITE_URL}/learn

## Services
${link("SEO services", "/seo-services-nepal", "technical SEO, content, local SEO and monthly reporting")}
${solutions.map((s) => link(s.name, `/solutions/${s.slug}`, s.tagline)).join("\n")}
${link("Outsourcing and white label", "/outsourcing", "dedicated teams, fixed-scope projects and development under your brand")}

## Business software
${products.map((p) => link(p.name, `/products/${p.slug}`, p.tagline)).join("\n")}
${LANDING_PAGES.filter((p) => p.slug !== "seo-services-nepal")
  .map((p) => link(p.crumb, `/${p.slug}`, p.description))
  .join("\n")}

## Industries
${INDUSTRIES.map((i) => link(i.name, `/industries/${i.slug}`)).join("\n")}

## Company
${link("About", "/about")}
${link("Team", "/team")}
${link("Projects", "/projects", "case studies from business problem to result")}
${link("Careers", "/careers")}
${link("Learn", "/learn", "IT courses in Kathmandu")}
${link("Insights", "/insights", "articles on software, AI and cloud")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
