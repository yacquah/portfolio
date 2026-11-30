import type { ReactNode } from "react";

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
