import type { ReactNode } from "react";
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

/** Section heading with a terminal-style `#` prefix. */
export function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="font-mono text-xl font-bold tracking-tight text-fg sm:text-2xl"
    >
      <span aria-hidden="true" className="text-copper">
        #{" "}
      </span>
      {children}
    </h2>
  );
}
