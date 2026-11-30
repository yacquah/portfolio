import Link from "next/link";
import { PROJECT_KIND_LABELS } from "@/lib/projects";
import type { Project } from "@/types/content";

const MAX_STACK_ITEMS = 4;

/**
 * One project in the /projects list. The title link stretches over the whole
 * row (a single link, so screen readers and keyboards get one stop per project).
 */
export function ProjectRow({ project, index }: { project: Project; index: number }) {
  const primary = project.metrics[0];
  const stack = project.stack.slice(0, MAX_STACK_ITEMS);
  const headingId = `project-${project.slug}`;

  return (
    <article
      aria-labelledby={headingId}
      className="group relative grid gap-4 rounded-md px-3 py-8 transition-colors hover:bg-surface/60 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-6 sm:px-4"
    >
      {/* Full copper: at /80 opacity it measured 4.23:1, under the 4.5:1 minimum. */}
      <p aria-hidden="true" className="font-mono text-sm text-copper">
        {String(index + 1).padStart(2, "0")}
      </p>

      <div className="space-y-2">
        <p className="font-mono text-xs tracking-widest text-copper uppercase">
          {PROJECT_KIND_LABELS[project.kind]}
          {project.organization && ` · ${project.organization}`}
        </p>
        <h2
          id={headingId}
          className="font-mono text-xl font-bold tracking-tight text-fg sm:text-2xl"
        >
          <Link
            href={`/projects/${project.slug}`}
            // Per-link prefetch: loads this slug's page (served from the static
            // cache) so the click renders instantly; the shared App Shell can't
            // include URL-specific pages.
            prefetch
            className="after:absolute after:inset-0 after:rounded-md group-hover:text-copper"
          >
            {project.name}
          </Link>
        </h2>
        <p className="max-w-prose leading-relaxed text-muted">{project.summary}</p>
        <p className="font-mono text-xs text-muted">
          <span className="sr-only">Stack: </span>
          {stack.join(" · ")}
        </p>
        <p
          aria-hidden="true"
          className="pt-1 font-mono text-sm text-fg transition-colors group-hover:text-copper"
        >
          <span className="text-copper">$ </span>cat case-study{" "}
          {/* The space stays outside: inline-blocks drop leading whitespace. */}
          <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
            →
          </span>
        </p>
      </div>

      {primary && (
        <p className="sm:text-right">
          <span className="block font-mono text-3xl font-bold text-copper">
            {primary.value}
          </span>
          <span className="font-mono text-xs text-muted">{primary.label}</span>
        </p>
      )}
    </article>
  );
}
