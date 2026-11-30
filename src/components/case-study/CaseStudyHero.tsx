import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { PROJECT_KIND_LABELS } from "@/lib/projects";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/content";
import { ScreenshotFigure } from "./ScreenshotFigure";

/** The 30-second view: what it is, who built it, with what, and the impact. */
export function CaseStudyHero({ project }: { project: Project }) {
  const primary = project.metrics[0];
  const media = project.media;
  // Tall screenshots (e.g. a widget) sit beside the title; wide ones go full width.
  const portrait = media !== undefined && media.height > media.width;
  const details: { term: string; value: ReactNode }[] = [
    { term: "role", value: project.role },
    ...(project.period ? [{ term: "timeline", value: project.period }] : []),
    {
      term: "stack",
      // Each item stays on one line; wrapping happens only between items.
      value: project.stack.map((item, index) => (
        <Fragment key={item}>
          {index > 0 && " · "}
          <span className="whitespace-nowrap">{item}</span>
        </Fragment>
      )),
    },
  ];

  return (
    <header className="space-y-6">
      <Link
        href="/projects"
        className="inline-block font-mono text-xs text-muted transition-colors hover:text-copper"
      >
        <span aria-hidden="true" className="text-copper">
          ${" "}
        </span>
        cd ../projects
      </Link>

      <div
        className={cn(
          portrait &&
            "grid gap-8 sm:grid-cols-[minmax(0,1fr)_13rem] sm:items-start md:grid-cols-[minmax(0,1fr)_15rem]",
        )}
      >
        <div className="space-y-3">
          <p className="font-mono text-xs tracking-widest text-copper uppercase">
            {PROJECT_KIND_LABELS[project.kind]}
            {project.organization && ` · ${project.organization}`}
          </p>
          <h1 className="font-mono text-3xl font-bold tracking-tight text-balance text-fg sm:text-5xl">
            {project.name}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-fg/90 sm:text-xl">
            {project.subtitle ?? project.summary}
          </p>
          {project.subtitle && (
            <p className="max-w-2xl leading-relaxed text-muted">
              {project.summary}
            </p>
          )}
        </div>
        {portrait && (
          <ScreenshotFigure
            media={media}
            sizes="(min-width: 768px) 240px, (min-width: 640px) 208px, 256px"
            eager
            className="mx-auto w-full max-w-64 sm:max-w-none"
          />
        )}
      </div>

      <div className="grid gap-6 border-y border-line py-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <dl className="space-y-2 font-mono text-sm">
          {details.map((detail) => (
            <div key={detail.term} className="flex gap-4">
              <dt className="w-20 shrink-0 text-muted">{detail.term}</dt>
              <dd className="text-fg">{detail.value}</dd>
            </div>
          ))}
        </dl>
        {primary && (
          <p className="sm:text-right">
            <span className="block font-mono text-4xl font-bold text-copper sm:text-5xl">
              {primary.value}
            </span>
            <span className="font-mono text-sm text-muted">{primary.label}</span>
          </p>
        )}
      </div>

      {project.links.length > 0 && (
        <ul className="flex flex-wrap gap-4 font-mono text-sm">
          {project.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg transition-colors hover:text-copper"
              >
                <span aria-hidden="true" className="text-copper">
                  ${" "}
                </span>
                open {link.label.toLowerCase()}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {media && !portrait && (
        <ScreenshotFigure
          media={media}
          sizes="(min-width: 768px) 720px, 100vw"
          eager
        />
      )}
    </header>
  );
}
