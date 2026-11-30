import type { Project } from "@/types/content";
import { CaseStudyFigure } from "./CaseStudyFigure";
import { CaseStudyHero } from "./CaseStudyHero";
import { DeepDive } from "./DeepDive";
import { EngineeringStory } from "./EngineeringStory";
import { FlowDiagram } from "./FlowDiagram";
import { Prose, SectionHeading } from "./Prose";
import { RichText } from "./RichText";

/**
 * Reusable case-study template, built for three kinds of reader:
 *  - 30 seconds: the hero (what, role, stack, impact).
 *  - 2 minutes: problem → architecture → stories → outcome → reflection.
 *  - Technical: every "deep dive" / "explore" section, collapsed by default.
 * Optional sections render only when the project's content provides them.
 */
export function CaseStudyPage({ project }: { project: Project }) {
  const { caseStudy } = project;
  const primary = project.metrics[0];

  return (
    <article className="relative isolate mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Calm reading surface over the animated background, fading out at the
          edges so the rain stays visible in the margins. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-page/90 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      />

      <CaseStudyHero project={project} />

      <div className="mt-16 space-y-20">
        <section aria-labelledby="problem" className="space-y-5">
          <SectionHeading id="problem">The problem</SectionHeading>
          <Prose paragraphs={caseStudy.problem} />
          {caseStudy.problemFigure && (
            <div className="pt-3">
              <CaseStudyFigure figure={caseStudy.problemFigure} />
            </div>
          )}
        </section>

        <section aria-labelledby="architecture" className="space-y-6">
          <SectionHeading id="architecture">How it works</SectionHeading>
          {caseStudy.architectureDiagram && (
            <FlowDiagram diagram={caseStudy.architectureDiagram} />
          )}
          <Prose paragraphs={caseStudy.architecture} />
          {caseStudy.architectureDetails && (
            <DeepDive
              summary="Explore the architecture"
              sections={caseStudy.architectureDetails}
            />
          )}
        </section>

        {caseStudy.stories && caseStudy.stories.length > 0 ? (
          <section aria-labelledby="challenges" className="space-y-8">
            <SectionHeading id="challenges">Engineering challenges</SectionHeading>
            <div className="divide-y divide-line">
              {caseStudy.stories.map((story) => (
                <div key={story.id} className="py-10 first:pt-0 last:pb-0">
                  <EngineeringStory story={story} />
                </div>
              ))}
            </div>
          </section>
        ) : (
          caseStudy.challenge && (
            <section aria-labelledby="challenges" className="space-y-5">
              <SectionHeading id="challenges">The hardest part</SectionHeading>
              <h3 className="font-mono text-lg font-semibold text-fg">
                {caseStudy.challenge.title}
              </h3>
              <Prose paragraphs={caseStudy.challenge.body} />
            </section>
          )
        )}

        <section aria-labelledby="outcome" className="space-y-6">
          <SectionHeading id="outcome">The outcome</SectionHeading>
          {primary && (
            <p className="font-mono">
              <span className="text-4xl font-bold text-copper">{primary.value}</span>{" "}
              <span className="text-muted">{primary.label}</span>
            </p>
          )}
          <ul className="max-w-prose space-y-3 leading-relaxed text-muted">
            {caseStudy.result.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="font-mono text-copper">
                  ▸
                </span>
                <span>
                  <RichText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {caseStudy.reflection && (
          <section aria-labelledby="reflection" className="space-y-5">
            <SectionHeading id="reflection">Reflection</SectionHeading>
            <p className="max-w-prose border-l-2 border-copper/60 pl-5 text-lg leading-relaxed text-fg/90">
              <RichText text={caseStudy.reflection} />
            </p>
          </section>
        )}
      </div>
    </article>
  );
}
