import { pageMetadata } from "@/lib/metadata";
import { BeyondEngineeringSection } from "@/components/projects/BeyondEngineeringSection";
import { OtherProjectList } from "@/components/projects/OtherProjectList";
import { ProjectRow } from "@/components/projects/ProjectRow";
import { ReadingSurface } from "@/components/ui/ReadingSurface";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BEYOND_ENGINEERING } from "@/content/beyond-engineering";
import { OTHER_PROJECTS } from "@/content/other-projects";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Engineering case studies: what I built, why it mattered, and the decisions that made it hard.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <section
      aria-labelledby="projects-title"
      className="relative isolate mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <ReadingSurface />

      <header className="space-y-3">
        <p className="font-mono text-sm text-muted">
          <span aria-hidden="true" className="text-copper">
            ${" "}
          </span>
          ls ~/projects
        </p>
        <h1
          id="projects-title"
          className="font-mono text-3xl font-bold tracking-tight text-fg sm:text-5xl"
        >
          Projects
        </h1>
        <p className="max-w-prose leading-relaxed text-muted">
          Engineering case studies: what I built, why it mattered, and the
          decisions that made it hard.
        </p>
      </header>

      <ol className="mt-10 divide-y divide-line border-y border-line">
        {PROJECTS.map((project, index) => (
          <li key={project.slug}>
            <ProjectRow project={project} index={index} />
          </li>
        ))}
      </ol>

      <section aria-labelledby="more-projects" className="mt-16 space-y-6">
        <SectionHeading id="more-projects">More projects</SectionHeading>
        <OtherProjectList projects={OTHER_PROJECTS} />
      </section>

      <div className="mt-16">
        <BeyondEngineeringSection
          id="beyond-engineering"
          title={BEYOND_ENGINEERING.title}
          description={BEYOND_ENGINEERING.description}
          entries={BEYOND_ENGINEERING.entries}
        />
      </div>

      <p className="mt-8 font-mono text-sm text-muted">
        More on{" "}
        <a
          href={PROFILE.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="text-fg underline decoration-copper/50 underline-offset-4 transition-colors hover:text-copper"
        >
          github.com/{PROFILE.handle}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <span aria-hidden="true"> ↗</span>
      </p>
    </section>
  );
}
