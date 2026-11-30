import Link from "next/link";
import { cn } from "@/lib/utils";

interface CommandLinkProps {
  href: string;
  /** Shown after the prompt, e.g. "open github". */
  label: string;
  className?: string;
}

/**
 * Inline `$ command` link. Internal paths use client-side navigation; external
 * URLs open in a new tab and say so to screen readers.
 */
export function CommandLink({ href, label, className }: CommandLinkProps) {
  const classes = cn(
    "font-mono text-sm text-fg transition-colors hover:text-copper",
    className,
  );
  const prompt = (
    <span aria-hidden="true" className="text-copper">
      ${" "}
    </span>
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {prompt}
        {label}
        <span aria-hidden="true"> →</span>
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {prompt}
      {label}
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
