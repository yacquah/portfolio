import { formatIsoDate } from "@/lib/dates";
import type { ContributionDay, ContributionLevel } from "@/lib/github/parse";
import { cn } from "@/lib/utils";

const LEVEL_CLASSES: Record<ContributionLevel, string> = {
  0: "bg-line",
  1: "bg-copper/30",
  2: "bg-copper/55",
  3: "bg-copper/80",
  4: "bg-copper",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Narrow screens show only the most recent weeks, so the grid never scrolls sideways. */
function visibilityClass(index: number, total: number): string {
  const fromEnd = total - index;
  if (fromEnd <= 26) return "flex";
  if (fromEnd <= 44) return "hidden sm:flex";
  return "hidden md:flex";
}

const MIN_LABEL_GAP = 3; // columns; closer month labels would overlap

/** Week index → month label. A label too close to the previous one replaces it (newer wins). */
function monthLabels(weeks: readonly (readonly ContributionDay[])[]): Map<number, string> {
  const labels = new Map<number, string>();
  let lastIndex = -Infinity;
  let lastMonth = -1;
  weeks.forEach((week, index) => {
    const month = Number(week[0]?.date.slice(5, 7) ?? 0);
    if (!month || month === lastMonth) return;
    lastMonth = month;
    if (index - lastIndex < MIN_LABEL_GAP) labels.delete(lastIndex);
    labels.set(index, MONTHS[month - 1] ?? "");
    lastIndex = index;
  });
  return labels;
}

/**
 * GitHub-style heatmap, one column per week. The grid is one image to
 * assistive tech (its label states the total); each cell has a hover title.
 */
export function ContributionGraph({
  weeks,
  total,
}: {
  weeks: readonly (readonly ContributionDay[])[];
  total: number;
}) {
  const labels = monthLabels(weeks);
  return (
    <figure className="space-y-2">
      <div
        role="img"
        aria-label={`${total.toLocaleString("en-US")} contributions in the last year`}
        className="flex justify-end gap-[3px] sm:justify-start"
      >
        {weeks.map((week, index) => {
          const first = week[0];
          const label = labels.get(index);
          // The first week may start mid-week: pad the top so rows stay aligned to weekdays.
          const padding = index === 0 ? 7 - week.length : 0;
          return (
            <div
              key={first?.date ?? index}
              aria-hidden="true"
              className={cn("flex-col gap-[3px]", visibilityClass(index, weeks.length))}
            >
              <span className="relative h-4 font-mono text-[10px] leading-4 text-muted">
                {label && index < weeks.length - 1 && (
                  <span className="absolute left-0 whitespace-nowrap">{label}</span>
                )}
              </span>
              {Array.from({ length: padding }, (_, i) => (
                <span key={`pad-${i}`} className="size-2.5" />
              ))}
              {week.map((day) => (
                <span
                  key={day.date}
                  title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${formatIsoDate(day.date)}`}
                  className={cn("size-2.5 rounded-[2px]", LEVEL_CLASSES[day.level])}
                />
              ))}
            </div>
          );
        })}
      </div>
      <figcaption
        aria-hidden="true"
        className="flex items-center justify-end gap-1.5 font-mono text-[10px] text-muted"
      >
        Less
        {([0, 1, 2, 3, 4] as const).map((level) => (
          <span key={level} className={cn("size-2.5 rounded-[2px]", LEVEL_CLASSES[level])} />
        ))}
        More
      </figcaption>
    </figure>
  );
}
