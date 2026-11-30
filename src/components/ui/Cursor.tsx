import { cn } from "@/lib/utils";

/**
 * Blinking block cursor. The negative right margin cancels its width, so
 * showing or moving it never reflows the surrounding text.
 */
export function Cursor({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "-mr-[0.55em] inline-block h-[1.1em] w-[0.55em] bg-fg/80 align-text-bottom motion-safe:animate-blink",
        className,
      )}
    />
  );
}
