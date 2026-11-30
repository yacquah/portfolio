import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclosureProps {
  summary: string;
  children: ReactNode;
  className?: string;
}

/**
 * Collapsed-by-default expandable section built on native <details>/<summary>:
 * keyboard support (Tab, Enter, Space), screen-reader state, and find-in-page
 * all come from the browser, with no JavaScript. The open/close transition is
 * a progressive enhancement in globals.css (`.disclosure`).
 */
export function Disclosure({ summary, children, className }: DisclosureProps) {
  return (
    <details
      className={cn(
        "disclosure group rounded-md border border-line bg-terminal/50",
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-4 py-3 font-mono text-sm text-copper transition-colors select-none hover:text-gold [&::-webkit-details-marker]:hidden">
        <ChevronRight
          aria-hidden="true"
          size={16}
          className="shrink-0 transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none"
        />
        {summary}
      </summary>
      <div className="space-y-8 border-t border-line px-4 py-6 sm:px-6">
        {children}
      </div>
    </details>
  );
}
