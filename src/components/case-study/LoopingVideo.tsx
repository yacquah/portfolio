"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import type { ProjectVideo } from "@/types/content";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

interface LoopingVideoProps {
  video: ProjectVideo;
  /** First frame, shown until playback starts. */
  poster: string;
  alt: string;
  width: number;
  height: number;
  /** Above the fold: fetch the poster early (it's the LCP candidate; sent as a Link header). */
  eager?: boolean;
  /** Extra classes for the video element (it's already block, full width). */
  className?: string;
}

/**
 * A muted, looping recording that stands in for an animated GIF at a fraction
 * of the size. It plays automatically unless the visitor prefers reduced
 * motion, and always has a pause/play button (WCAG 2.2.2: moving content that
 * lasts over 5 seconds must be pausable).
 */
export function LoopingVideo({
  video,
  poster,
  alt,
  width,
  height,
  eager = false,
  className,
}: LoopingVideoProps) {
  if (eager) preload(poster, { as: "image", fetchPriority: "high" });

  const ref = useRef<HTMLVideoElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  // The visitor's own choice wins over the reduced-motion default.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const playing = choice ? choice === "play" : !reduceMotion;

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !playing) return;
    element.play().catch((error: unknown) => {
      // The browser refused autoplay (e.g. iOS Low Power Mode): show "play".
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setChoice("pause");
      }
    });
    // Also runs when Next hides this page with Activity on navigation; a
    // hidden video would otherwise keep playing (display: none doesn't stop it).
    return () => element.pause();
  }, [playing]);

  return (
    <div className="relative">
      <video
        ref={ref}
        width={width}
        height={height}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        aria-label={alt}
        className={cn("block h-auto w-full bg-terminal", className)}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {video.webm && <source src={video.webm} type="video/webm" />}
        <source src={video.mp4} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={() => setChoice(playing ? "pause" : "play")}
        aria-label={playing ? "Pause animation" : "Play animation"}
        className="absolute right-2 bottom-2 inline-flex min-h-6 items-center gap-1.5 rounded border border-copper/50 bg-terminal/85 px-2 font-mono text-[11px] text-fg transition-colors hover:border-copper hover:text-copper"
      >
        <svg aria-hidden="true" viewBox="0 0 8 8" className="size-2 fill-current">
          {playing ? (
            <path d="M1 0h2v8H1zM5 0h2v8H5z" />
          ) : (
            <path d="M1 0l7 4-7 4z" />
          )}
        </svg>
        {playing ? "pause" : "play"}
      </button>
    </div>
  );
}
