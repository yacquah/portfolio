import { PROFILE } from "@/content/profile";
import { cn } from "@/lib/utils";

/*
 * Ink metrics of "Yaw Acquah." in JetBrains Mono, weight 700, letter-spacing
 * -0.025em (tracking-tight). Measured in Chrome (canvas actualBoundingBox vs
 * the DOM box) with the exact font file the site ships. Re-measure if the
 * name, font, weight or tracking changes.
 */
const INK_WIDTH_EM = 6.1201;
/** Blank space before the "Y" ink. */
const LEFT_BEARING_EM = 0.0233;
/** Blank space after the "." ink (its side bearing plus trailing tracking). */
const RIGHT_BEARING_EM = 0.1816;

interface WordmarkProps {
  id?: string;
  className?: string;
}

/**
 * The giant hero title: the user's name in white with a copper period.
 * Must sit inside an `@container`: its ink is sized to exactly the
 * container's width, edge to edge (the side bearings are cancelled with
 * negative margins), so it lines up with the terminal card above it at
 * every viewport width.
 */
export function Wordmark({ id, className }: WordmarkProps) {
  return (
    <h1
      id={id}
      // The text-* sizes are a fallback for browsers without container units.
      className={cn(
        "font-mono text-5xl leading-none font-bold tracking-tight whitespace-nowrap text-fg sm:text-7xl md:text-8xl",
        className,
      )}
      style={{
        fontSize: `calc(100cqi / ${INK_WIDTH_EM})`,
        marginLeft: `-${LEFT_BEARING_EM}em`,
        marginRight: `-${RIGHT_BEARING_EM}em`,
      }}
    >
      {PROFILE.name}
      <span className="text-copper">.</span>
    </h1>
  );
}
