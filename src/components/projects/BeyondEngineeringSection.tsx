import { FileSpreadsheet, Landmark, Users, Workflow, type LucideIcon } from "lucide-react";
import { ScreenshotFigure } from "@/components/case-study/ScreenshotFigure";
import { CommandLink } from "@/components/ui/CommandLink";
import { Disclosure } from "@/components/ui/Disclosure";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { BeyondEngineeringEntry, BeyondIcon } from "@/types/content";

const ICONS: Record<BeyondIcon, LucideIcon> = {
  landmark: Landmark,
  users: Users,
  spreadsheet: FileSpreadsheet,
  workflow: Workflow,
};

interface BeyondEngineeringSectionProps {
  id: string;
  title: string;
  description: string;
  entries: readonly BeyondEngineeringEntry[];
}

/**
 * Concise cards for leadership and side projects. Deliberately quieter than
 * the featured case studies: smaller type, no glow, muted surface.
 */
export function BeyondEngineeringSection({
  id,
  title,
  description,
  entries,
}: BeyondEngineeringSectionProps) {
  return (
    <section aria-labelledby={id} className="space-y-6">
      <SectionHeading id={id}>{title}</SectionHeading>
      <p className="max-w-prose leading-relaxed text-muted">{description}</p>
      <ul className="grid gap-4 md:grid-cols-2">
        {entries.map((entry) => (
          <li key={entry.id} className="flex">
            <EntryCard entry={entry} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function EntryCard({ entry }: { entry: BeyondEngineeringEntry }) {
  const Icon = entry.icon ? ICONS[entry.icon] : null;
  const meta = [entry.organization, entry.duration].filter(Boolean).join(" · ");
  const headingId = `beyond-${entry.id}`;

  return (
    // h-full + flex column: cards in a row share a height, footers align.
    <article
      aria-labelledby={headingId}
      className="flex h-full w-full flex-col gap-3 rounded-md border border-line bg-surface/60 p-5"
    >
      <p className="flex items-center gap-2 font-mono text-xs tracking-wider text-copper uppercase">
        {Icon && <Icon aria-hidden="true" size={14} className="shrink-0" />}
        {entry.category}
      </p>

      <div>
        <h3 id={headingId} className="font-mono font-semibold text-fg">
          {entry.title}
        </h3>
        <p className="text-sm text-fg/80">{entry.subtitle}</p>
        {meta && <p className="font-mono text-xs text-muted">{meta}</p>}
      </div>

      <p className="text-sm leading-relaxed text-muted">{entry.description}</p>

      {entry.image && (
        <ScreenshotFigure media={entry.image} sizes="(min-width: 768px) 336px, 100vw" />
      )}

      {entry.details && (
        <Disclosure summary="More details">
          <p className="text-sm leading-relaxed text-muted">{entry.details}</p>
        </Disclosure>
      )}

      {/* Footer pinned to the bottom so rows of cards line up. */}
      <div className="mt-auto space-y-2 pt-1">
        <p className="font-mono text-xs text-muted">
          <span className="sr-only">Skills: </span>
          {entry.tags.join(" · ")}
        </p>
        {entry.technologies && entry.technologies.length > 0 && (
          <p className="font-mono text-xs text-muted">
            <span className="sr-only">Technologies: </span>
            {entry.technologies.join(" · ")}
          </p>
        )}
        {(entry.link || entry.repo) && (
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            {entry.link && (
              <CommandLink
                href={entry.link.href}
                label={`open ${entry.link.label.toLowerCase()}`}
                className="text-xs"
              />
            )}
            {entry.repo && (
              <CommandLink href={entry.repo} label="open github" className="text-xs" />
            )}
          </p>
        )}
      </div>
    </article>
  );
}
