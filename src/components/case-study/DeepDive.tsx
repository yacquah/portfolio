import type { DeepDiveSection } from "@/types/content";
import { CaseStudyFigure } from "./CaseStudyFigure";
import { Disclosure } from "@/components/ui/Disclosure";
import { Prose } from "@/components/ui/Prose";

/** Collapsed technical detail for readers who want it. */
export function DeepDive({
  summary,
  sections,
}: {
  summary: string;
  sections: readonly DeepDiveSection[];
}) {
  return (
    <Disclosure summary={summary}>
      {sections.map((section) => (
        <section key={section.title} className="space-y-3">
          <h4 className="font-mono text-sm font-semibold text-fg">
            {section.title}
          </h4>
          <Prose paragraphs={section.paragraphs} className="text-sm" />
          {section.figure && (
            <div className="pt-2">
              <CaseStudyFigure figure={section.figure} />
            </div>
          )}
          {section.code && (
            <figure className="space-y-2 pt-2">
              <pre className="overflow-x-auto rounded-md border border-line bg-terminal p-4 font-mono text-xs leading-relaxed text-fg">
                <code>{section.code.source}</code>
              </pre>
              <figcaption className="text-xs text-muted">
                {section.code.caption}
              </figcaption>
            </figure>
          )}
        </section>
      ))}
    </Disclosure>
  );
}
