import type { EngineeringStory as StoryData } from "@/types/content";
import { CaseStudyFigure } from "./CaseStudyFigure";
import { DeepDive } from "./DeepDive";
import { RichText } from "@/components/ui/RichText";

/**
 * One engineering story: challenge, solution and takeaway visible (about
 * 60–100 words), an optional figure, and the technical deep dive collapsed.
 */
export function EngineeringStory({ story }: { story: StoryData }) {
  const headingId = `story-${story.id}`;
  return (
    <article aria-labelledby={headingId} className="space-y-4">
      <h3
        id={headingId}
        className="font-mono text-lg font-semibold tracking-tight text-fg"
      >
        {story.title}
      </h3>

      <div className="max-w-prose space-y-3 leading-relaxed text-muted">
        <p>
          <span className="mr-2 font-mono text-xs tracking-wider text-copper uppercase">
            Challenge
          </span>
          <RichText text={story.challenge} />
        </p>
        <p>
          <span className="mr-2 font-mono text-xs tracking-wider text-copper uppercase">
            Solution
          </span>
          <RichText text={story.solution} />
        </p>
      </div>

      {story.takeaway && (
        <p className="max-w-prose border-l-2 border-copper/60 pl-4 text-fg italic">
          {story.takeaway}
        </p>
      )}

      {story.skills && story.skills.length > 0 && (
        <p className="font-mono text-xs text-muted">
          <span className="sr-only">Skills: </span>
          {story.skills.join(" · ")}
        </p>
      )}

      {story.figure && (
        <div className="pt-2">
          <CaseStudyFigure figure={story.figure} />
        </div>
      )}

      {story.deepDive && story.deepDive.length > 0 && (
        <DeepDive summary="Technical deep dive" sections={story.deepDive} />
      )}
    </article>
  );
}
