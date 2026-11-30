/**
 * Validates and normalizes GitHub's GraphQL response. Pure (no fetch), so
 * it's unit-tested. Anything that doesn't match the expected shape yields
 * null: the UI then falls back to a plain link instead of rendering partial
 * or wrong data.
 */

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  /** "YYYY-MM-DD" */
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface RecentRepo {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  pushedAt: string;
  lastCommit: { message: string; url: string } | null;
}

export interface GitHubActivity {
  totalContributions: number;
  /** Columns of up to 7 days, oldest week first (GitHub weeks start on Sunday). */
  weeks: ContributionDay[][];
  repos: RecentRepo[];
}

const LEVELS: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export const MAX_RECENT_REPOS = 5;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
const str = (value: unknown): string | null => (typeof value === "string" ? value : null);

function parseDay(value: unknown): ContributionDay | null {
  if (!isRecord(value)) return null;
  const date = str(value.date);
  const count = value.contributionCount;
  const level = LEVELS[str(value.contributionLevel) ?? ""];
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (typeof count !== "number" || count < 0 || level === undefined) return null;
  return { date, count, level };
}

function parseRepo(value: unknown): RecentRepo | null {
  if (!isRecord(value)) return null;
  const name = str(value.name);
  const url = str(value.url);
  const pushedAt = str(value.pushedAt);
  if (!name || !url?.startsWith("https://github.com/") || !pushedAt) return null;

  const language = isRecord(value.primaryLanguage) ? str(value.primaryLanguage.name) : null;
  const target = isRecord(value.defaultBranchRef) ? value.defaultBranchRef.target : null;
  const message = isRecord(target) ? str(target.messageHeadline) : null;
  const commitUrl = isRecord(target) ? str(target.url) : null;

  return {
    name,
    url,
    description: str(value.description),
    language,
    pushedAt,
    lastCommit:
      message && commitUrl?.startsWith("https://github.com/")
        ? { message, url: commitUrl }
        : null,
  };
}

/** `login` filters out the profile-README repo (named after the user). */
export function parseActivity(json: unknown, login: string): GitHubActivity | null {
  if (!isRecord(json) || json.errors) return null;
  const user = isRecord(json.data) ? json.data.user : null;
  if (!isRecord(user)) return null;

  const calendar = isRecord(user.contributionsCollection)
    ? user.contributionsCollection.contributionCalendar
    : null;
  if (!isRecord(calendar) || !Array.isArray(calendar.weeks)) return null;
  const total = calendar.totalContributions;
  if (typeof total !== "number") return null;

  const weeks: ContributionDay[][] = [];
  for (const week of calendar.weeks) {
    if (!isRecord(week) || !Array.isArray(week.contributionDays)) return null;
    const days = week.contributionDays.map(parseDay);
    if (days.some((day) => day === null)) return null;
    weeks.push(days as ContributionDay[]);
  }
  if (weeks.length === 0) return null;

  const repoNodes =
    isRecord(user.repositories) && Array.isArray(user.repositories.nodes)
      ? user.repositories.nodes
      : [];
  const repos = repoNodes
    .map(parseRepo)
    .filter((repo): repo is RecentRepo => repo !== null)
    .filter((repo) => repo.name.toLowerCase() !== login.toLowerCase())
    .slice(0, MAX_RECENT_REPOS);

  return { totalContributions: total, weeks, repos };
}
