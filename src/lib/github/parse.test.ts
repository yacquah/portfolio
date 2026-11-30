import { describe, expect, it } from "vitest";
import { MAX_RECENT_REPOS, parseActivity } from "./parse";

const day = (date: string, count: number, level = "NONE") => ({
  date,
  contributionCount: count,
  contributionLevel: level,
});

const repo = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  url: `https://github.com/yacquah/${name}`,
  description: null,
  pushedAt: "2026-11-29T18:00:00Z",
  primaryLanguage: { name: "TypeScript" },
  defaultBranchRef: {
    target: { messageHeadline: "feat: something", url: `https://github.com/yacquah/${name}/commit/abc` },
  },
  ...extra,
});

const valid = () => ({
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: 7,
          weeks: [
            { contributionDays: [day("2026-11-28", 3, "SECOND_QUARTILE")] },
            { contributionDays: [day("2026-11-29", 4, "FOURTH_QUARTILE"), day("2026-11-30", 0)] },
          ],
        },
      },
      repositories: { nodes: [repo("portfolio"), repo("yacquah"), repo("spampede")] },
    },
  },
});

describe("parseActivity", () => {
  it("normalizes a valid response", () => {
    const activity = parseActivity(valid(), "yacquah");
    expect(activity?.totalContributions).toBe(7);
    expect(activity?.weeks[1]?.[0]).toEqual({ date: "2026-11-29", count: 4, level: 4 });
    expect(activity?.repos[0]).toMatchObject({
      name: "portfolio",
      language: "TypeScript",
      lastCommit: { message: "feat: something" },
    });
  });

  it("drops the profile-README repo named after the user", () => {
    const names = parseActivity(valid(), "YACQUAH")?.repos.map((r) => r.name);
    expect(names).toEqual(["portfolio", "spampede"]);
  });

  it("caps the number of repos", () => {
    const json = valid();
    json.data.user.repositories.nodes = Array.from({ length: 9 }, (_, i) => repo(`r${i}`));
    expect(parseActivity(json, "yacquah")?.repos).toHaveLength(MAX_RECENT_REPOS);
  });

  it("returns null for GraphQL errors or a missing user (never partial data)", () => {
    expect(parseActivity({ errors: [{ message: "Bad credentials" }] }, "yacquah")).toBeNull();
    expect(parseActivity({ data: { user: null } }, "yacquah")).toBeNull();
    expect(parseActivity("nope", "yacquah")).toBeNull();
  });

  it("returns null when any contribution day is malformed", () => {
    const json = valid();
    (json.data.user.contributionsCollection.contributionCalendar.weeks[0]!.contributionDays as unknown[])[0] = {
      date: "yesterday",
      contributionCount: 1,
      contributionLevel: "NONE",
    };
    expect(parseActivity(json, "yacquah")).toBeNull();
  });

  it("skips repos with non-GitHub URLs and tolerates a missing last commit", () => {
    const json = valid();
    json.data.user.repositories.nodes = [
      repo("evil", { url: "https://example.com/x" }),
      repo("empty", { defaultBranchRef: null }),
    ];
    const repos = parseActivity(json, "yacquah")?.repos;
    expect(repos?.map((r) => r.name)).toEqual(["empty"]);
    expect(repos?.[0]?.lastCommit).toBeNull();
  });
});
