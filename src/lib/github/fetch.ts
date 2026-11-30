import { cacheLife } from "next/cache";
import { PROFILE } from "@/content/profile";
import { parseActivity, type GitHubActivity } from "./parse";

/*
 * Server-only. GITHUB_TOKEN has no NEXT_PUBLIC_ prefix, so it is never
 * bundled into client code; only the parsed, public data leaves this module.
 */

const QUERY = /* GraphQL */ `
  query Activity($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount contributionLevel }
          }
        }
      }
      repositories(
        first: 8
        privacy: PUBLIC
        ownerAffiliations: OWNER
        isFork: false
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          name
          url
          description
          pushedAt
          primaryLanguage { name }
          defaultBranchRef {
            target { ... on Commit { messageHeadline url } }
          }
        }
      }
    }
  }
`;

/**
 * Contribution calendar + recently pushed public repos, cached and refreshed
 * about hourly. Returns null on any failure (missing token, network, API
 * error, unexpected shape); failures are cached briefly so they recover fast.
 */
export async function getGitHubActivity(): Promise<GitHubActivity | null> {
  "use cache";

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    cacheLife("minutes");
    return null;
  }

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "yacquah.dev",
      },
      body: JSON.stringify({ query: QUERY, variables: { login: PROFILE.handle } }),
    });
    if (!response.ok) {
      cacheLife("minutes");
      return null;
    }
    const activity = parseActivity(await response.json(), PROFILE.handle);
    // cacheLife is overloaded per profile name, so call each literal directly.
    if (activity) cacheLife("hours");
    else cacheLife("minutes");
    return activity;
  } catch {
    cacheLife("minutes");
    return null;
  }
}
