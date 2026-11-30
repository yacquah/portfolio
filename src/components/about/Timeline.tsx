import { CommandLink } from "@/components/ui/CommandLink";
import { formatRange } from "@/lib/dates";
import type { Experience } from "@/types/content";

/** Vertical timeline: a copper rail with one node per entry. */
export function Timeline({ entries }: { entries: readonly Experience[] }) {
  return (
    <ol className="relative space-y-10 border-l border-copper/30 pl-6 sm:pl-8">
      {entries.map((entry) => (
        <li key={`${entry.role}-${entry.organization}`} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-[calc(1.5rem+4.5px)] size-2 rounded-full bg-copper shadow-glow sm:-left-[calc(2rem+4.5px)]"
          />
          <p className="font-mono text-xs tracking-wider text-copper uppercase">
            {formatRange(entry.start, entry.end)}
          </p>
          <h3 className="mt-1 font-mono text-lg font-semibold tracking-tight text-fg">
            {entry.role}
          </h3>
          <p className="text-sm text-muted">
            {entry.organization}
            {entry.team && ` · ${entry.team}`}
            {` · ${entry.location}`}
          </p>
          <ul className="mt-3 max-w-prose space-y-2 leading-relaxed text-muted">
            {entry.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-3">
                <span aria-hidden="true" className="font-mono text-copper">
                  ▸
                </span>
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
          {entry.links && entry.links.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {entry.links.map((link) => (
                <CommandLink
                  key={link.href}
                  href={link.href}
                  label={`open ${link.label.toLowerCase()}`}
                />
              ))}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
