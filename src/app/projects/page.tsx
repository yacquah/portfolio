import type { Metadata } from "next";
import { ProjectRow } from "@/components/projects/ProjectRow";
import { ReadingSurface } from "@/components/ui/ReadingSurface";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Engineering case studies: what I built, why it mattered, and the decisions that made it hard.",
};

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

      {/* Placeholder until task 8's live GitHub grid replaces it. */}
      <p className="mt-10 font-mono text-sm text-muted">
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
