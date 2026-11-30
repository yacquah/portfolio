"use client";

import { useEffect, useState } from "react";
import { Cursor } from "@/components/ui/Cursor";
import { setSessionFlag, useSessionFlag } from "@/lib/session-flag";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const START_DELAY_MS = 500;
const CHAR_DELAY_MS = 32;
const CHAR_JITTER_MS = 30;
const LINE_PAUSE_MS = 450;
/** Set once the sequence has been seen in this tab; after that it shows finished. */
const SEEN_KEY = "yacquah:boot-seen";

interface BootSequenceProps {
  lines: readonly string[];
}

/**
 * Types `lines` out one character at a time, each behind a `>` prompt.
 * Every line's space is reserved up front (untyped text is rendered invisible),
 * so typing never shifts the layout. Screen readers get the full text at once.
 * It types once per tab session: returning visitors and reduced-motion
 * visitors see it finished.
 */
export function BootSequence({ lines }: BootSequenceProps) {
  // Both hydration-safe: they match the server render first (see the hooks).
  const reduceMotion = usePrefersReducedMotion();
  const seen = useSessionFlag(SEEN_KEY);
  const skip = reduceMotion || seen;
  const starts = lines.map((_, i) =>
    lines.slice(0, i).reduce((sum, line) => sum + line.length, 0),
  );
  const total = lines.reduce((sum, line) => sum + line.length, 0);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (skip) return;
    const lineEnds = new Set(
      lines.map((line, i) =>
        lines.slice(0, i + 1).reduce((sum, l) => sum + l.length, 0),
      ),
    );
    let count = 0;
    let timer = 0;
    const tick = () => {
      count += 1;
      setTyped(count);
      if (count >= total) {
        setSessionFlag(SEEN_KEY);
        return;
      }
      const delay = lineEnds.has(count)
        ? LINE_PAUSE_MS
        : CHAR_DELAY_MS + Math.random() * CHAR_JITTER_MS;
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, START_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      // Next keeps visited pages mounted but hidden (Activity), which runs this
      // cleanup and re-runs the effect on return; without this, coming back
      // retyped from scratch. Leaving mid-typing counts as seen, so the return
      // shows it finished. Not before the first character, so StrictMode's
      // dev-only unmount/remount still plays it.
      if (count > 0) setSessionFlag(SEEN_KEY);
    };
  }, [skip, lines, total]);

  const shown = skip ? total : typed;
  const lastLine = lines.length - 1;
  // The line being typed; once a line finishes, the next prompt appears and
  // waits with the cursor (like a real terminal). When done, the last line.
  const activeLine =
    shown >= total
      ? lastLine
      : starts.reduce((active, start, i) => (start <= shown ? i : active), 0);

  return (
    <>
      <p className="sr-only">{lines.join(". ")}</p>
      <div aria-hidden="true" className="space-y-1">
        {lines.map((line, index) => {
          const visible = Math.min(
            Math.max(shown - (starts[index] ?? 0), 0),
            line.length,
          );
          return (
            <p
              key={index}
              className={cn(
                "break-words whitespace-pre-wrap",
                index > activeLine && "invisible",
              )}
            >
              <span className="text-copper">&gt; </span>
              <span className="text-fg">{line.slice(0, visible)}</span>
              {index === activeLine && <Cursor />}
              <span className="invisible">{line.slice(visible)}</span>
            </p>
          );
        })}
      </div>
    </>
  );
}
