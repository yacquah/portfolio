import { cn } from "@/lib/utils";

interface AvailabilityBadgeProps {
  text: string;
  className?: string;
}

/** Pill with a pulsing copper dot, e.g. "Open to SWE internships". */
export function AvailabilityBadge({ text, className }: AvailabilityBadgeProps) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-copper/40 bg-terminal/70 px-3 py-1 font-mono text-[11px] whitespace-nowrap text-muted backdrop-blur-sm sm:text-xs",
        className,
      )}
    >
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inline-flex size-full rounded-full bg-copper opacity-75 motion-safe:animate-ping" />
        <span className="relative inline-flex size-2 rounded-full bg-copper" />
      </span>
      {text}
    </p>
  );
}
