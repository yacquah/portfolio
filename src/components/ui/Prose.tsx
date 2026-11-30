import { cn } from "@/lib/utils";
import { RichText } from "./RichText";

/** Comfortable-width paragraphs in the long-form (sans) font. */
export function Prose({
  paragraphs,
  className,
}: {
  paragraphs: readonly string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-prose space-y-4 leading-relaxed text-muted",
        className,
      )}
    >
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>
          <RichText text={paragraph} />
        </p>
      ))}
    </div>
  );
}
