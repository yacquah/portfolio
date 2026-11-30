import { CommandLink } from "@/components/ui/CommandLink";
import type { OtherProject } from "@/types/content";

/** Compact one-liners for smaller projects, below the case studies. */
export function OtherProjectList({ projects }: { projects: readonly OtherProject[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {projects.map((project) => (
        <li key={project.name} className="space-y-2 px-3 py-5 sm:px-4">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono font-semibold text-fg">{project.name}</span>
            <span className="font-mono text-xs tracking-wider text-copper uppercase">
              {project.label}
            </span>
          </p>
          <p className="max-w-prose text-sm leading-relaxed text-muted">
            {project.description}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="font-mono text-xs text-muted">
              <span className="sr-only">Stack: </span>
              {project.stack.join(" · ")}
            </p>
            <p className="flex flex-wrap gap-x-5 gap-y-1">
              {project.links.map((link) => (
                <CommandLink
                  key={link.href}
                  href={link.href}
                  label={`open ${link.label.toLowerCase()}`}
                  className="text-xs"
                />
              ))}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
