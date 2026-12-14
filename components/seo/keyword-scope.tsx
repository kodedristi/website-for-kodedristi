import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { KEYWORDS } from "@/lib/data/keywords";

/** The visible part of a page's keyword set (see `lib/data/keywords.ts`).
 *  Renders nothing for pages that carry their keywords in the head only. */
export function KeywordScope({ path }: { path: string }) {
  const set = KEYWORDS[path];
  if (!set || set.groups.length === 0) return null;

  return (
    <section className="section">
      <Container className="flex flex-col gap-8">
        <SectionHeading eyebrow="Scope" title={set.heading ?? "What we cover"} description={set.lead} />
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
          {set.groups.map((group) => (
            <div key={group.title} className="card p-6">
              <h3 className="font-semibold text-text-primary">{group.title}</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {group.terms.map((term) => (
                  <li key={term} className="flex items-start gap-2 text-sm text-text-secondary">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-hover" />
                    <span className="first-letter:uppercase">{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
