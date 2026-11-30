import Image from "next/image";
import type { ProjectMedia } from "@/types/content";
import { cn } from "@/lib/utils";
import { LoopingVideo } from "./LoopingVideo";

interface ScreenshotFigureProps {
  media: ProjectMedia;
  /** Rendered widths, for responsive image selection. */
  sizes: string;
  /** Above-the-fold images load eagerly (Next 16 replaces `priority`). */
  eager?: boolean;
  className?: string;
}

/**
 * A real screenshot, framed in the site's visual language (copper border and
 * glow, like the hero terminal card) so product images sit inside the theme
 * instead of looking pasted on.
 */
export function ScreenshotFigure({
  media,
  sizes,
  eager = false,
  className,
}: ScreenshotFigureProps) {
  // Cropped cards (transparent rounded corners) carry the frame themselves.
  const ring = media.windowTitle ? undefined : "rounded-lg shadow-glow ring-1 ring-copper/40";
  const image = media.video ? (
    <LoopingVideo
      video={media.video}
      poster={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      eager={eager}
      className={ring}
    />
  ) : (
    <Image
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      // The optimizer would flatten animation; serve GIFs as-is.
      unoptimized={media.unoptimized ?? media.src.endsWith(".gif")}
      className={cn("block h-auto w-full", ring)}
    />
  );

  return (
    <figure
      className={cn("mx-auto w-full space-y-3", className)}
      style={
        media.displayMaxWidth ? { maxWidth: media.displayMaxWidth } : undefined
      }
    >
      {media.windowTitle ? (
        <div className="overflow-hidden rounded-lg border border-copper/40 bg-terminal shadow-glow">
          <div className="flex items-center gap-3 border-b border-line px-3 py-2">
            <span aria-hidden="true" className="flex gap-1.5">
              <span className="size-2 rounded-full bg-line" />
              <span className="size-2 rounded-full bg-line" />
              <span className="size-2 rounded-full bg-line" />
            </span>
            <span className="truncate font-mono text-[11px] text-muted">
              {media.windowTitle}
            </span>
          </div>
          {image}
        </div>
      ) : (
        image
      )}
      {media.caption && (
        <figcaption className="text-center text-xs leading-relaxed text-muted">
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
}
