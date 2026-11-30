import type { YearMonth } from "@/types/content";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

/**
 * "2025-06" → "Jun 2025". Plain string math, no Date or locale, so server and
 * client always render the same text (and Cache Components can prerender it).
 */
export function formatYearMonth(value: YearMonth): string {
  const [year, month] = value.split("-");
  const name = MONTHS[Number(month) - 1];
  return name ? `${name} ${year}` : value;
}

/** ISO timestamp → "Nov 29, 2026" (UTC calendar date, from the string itself). */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-");
  const name = MONTHS[Number(month) - 1];
  return name && day ? `${name} ${Number(day)}, ${year}` : iso;
}

/** "Jun 2025 – Present", or "Jun 2025 – Aug 2025". */
export function formatRange(start: YearMonth, end: YearMonth | null): string {
  return `${formatYearMonth(start)} – ${end ? formatYearMonth(end) : "Present"}`;
}
