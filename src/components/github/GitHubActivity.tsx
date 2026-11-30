import { CommandLink } from "@/components/ui/CommandLink";
import { ReadingSurface } from "@/components/ui/ReadingSurface";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PROFILE } from "@/content/profile";
import { formatIsoDate } from "@/lib/dates";
import { getGitHubActivity } from "@/lib/github/fetch";
import { ContributionGraph } from "./ContributionGraph";

/**
 * Live GitHub section for the home page: contribution heatmap and recently
 * updated public repos. Data is cached server-side and refreshed about hourly.
 * Without data (no token, API down), it shrinks to a plain link.
 */
export async function GitHubActivity() {
  const activity = await getGitHubActivity();

  return (
    <section
      aria-labelledby="github-activity"
      className="relative isolate mx-auto w-full max-w-3xl space-y-6 px-4 pt-8 pb-20 sm:px-6"
    >
      <ReadingSurface />
      <SectionHeading id="github-activity">GitHub activity</SectionHeading>

      {activity ? (
        <>
          <p className="font-mono text-sm text-muted">
            <span className="font-semibold text-copper">
              {activity.totalContributions.toLocaleString("en-US")}
            </span>{" "}
            contributions in the last year
          </p>
          <ContributionGraph weeks={activity.weeks} total={activity.totalContributions} />

          {activity.repos.length > 0 && (
            <div className="space-y-3 pt-4">
              <h3 className="font-mono text-sm font-semibold text-fg">Recently updated</h3>
              <ul className="divide-y divide-line border-y border-line">
                {activity.repos.map((repo) => (
                  <li key={repo.name} className="space-y-1 py-3">
                    <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-sm text-fg transition-colors hover:text-copper"
                      >
                        {repo.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      <span className="font-mono text-xs text-muted">
                        {repo.language && `${repo.language} · `}updated {formatIsoDate(repo.pushedAt)}
                      </span>
                    </p>
                    {repo.lastCommit && (
                      <p className="truncate text-sm text-muted">
                        <span aria-hidden="true" className="font-mono text-copper">
                          ↳{" "}
                        </span>
                        <span className="sr-only">Latest commit: </span>
                        <a
                          href={repo.lastCommit.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors hover:text-fg"
                        >
                          {repo.lastCommit.message}
                        </a>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">Live activity is unavailable right now.</p>
      )}

      <CommandLink href={PROFILE.links.github} label="open github" />
    </section>
  );
}
