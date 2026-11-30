import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { PROFILE } from "@/content/profile";

/*
 * Shared design for generated link-preview images (Open Graph / X cards).
 * Satori renders a subset of CSS: flexbox only, so every element with more
 * than one child needs display: flex. Colors mirror the theme tokens in
 * globals.css (Satori can't read CSS variables).
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;

const COLORS = {
  page: "#0a0a0a",
  terminal: "#000000",
  line: "#262626",
  fg: "#f5f5f5",
  muted: "#a3a3a3",
  copper: "#c47f39",
  gold: "#bc9449",
} as const;

/**
 * Reads one font file. Cached (`"use cache"` + "max"): uncached file I/O would
 * make the image routes render on every request instead of at build time.
 */
async function readFont(file: string): Promise<ArrayBuffer> {
  "use cache";
  cacheLife("max");
  const data = await readFile(join(process.cwd(), "src/assets/fonts", file));
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

/** Static TTFs (Satori can't read woff2 or reliably read variable fonts). OFL-licensed; see OFL.txt. */
export async function loadOgFonts() {
  const [regular, bold] = await Promise.all([
    readFont("JetBrainsMono-Regular.ttf"),
    readFont("JetBrainsMono-Bold.ttf"),
  ]);
  return [
    { name: "JetBrains Mono", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

interface OgCardProps {
  /** Small copper line above the title. */
  kicker: string;
  title: string;
  /** Show the title with a copper period, like the hero. */
  titlePeriod?: boolean;
  subtitle: string;
  /** Page path shown in the title bar as the shell's working directory. */
  path?: string;
  /** Bottom row: a metric if given, otherwise the footer line. */
  metric?: { value: string; label: string };
  footer?: string;
}

/** A terminal window on the dark page: gradient title bar, big title, copper accents. */
export function OgCard({ kicker, title, titlePeriod, subtitle, path, metric, footer }: OgCardProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: COLORS.page,
        padding: 56,
        fontFamily: "JetBrains Mono",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          border: `2px solid ${COLORS.copper}`,
          borderRadius: 16,
          background: COLORS.terminal,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "14px 0",
            background: `linear-gradient(90deg, ${COLORS.copper}, ${COLORS.gold})`,
            color: COLORS.terminal,
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          {`${PROFILE.handle}@dev:~${path ?? ""}$`}
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "44px 56px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", color: COLORS.copper, fontSize: 26, letterSpacing: 2 }}>
              {kicker.toUpperCase()}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 18,
                color: COLORS.fg,
                fontSize: title.length > 22 ? 64 : 84,
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: -2,
              }}
            >
              {title}
              {titlePeriod && <span style={{ color: COLORS.copper }}>.</span>}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                color: COLORS.muted,
                fontSize: 30,
                lineHeight: 1.35,
                maxWidth: 940,
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* One bottom row: the metric beside its label (the URL lives in the
              title bar), or the footer line when there's no metric. */}
          {metric ? (
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div style={{ display: "flex", color: COLORS.copper, fontSize: 60, fontWeight: 700 }}>
                {metric.value}
              </div>
              <div style={{ display: "flex", color: COLORS.muted, fontSize: 26, maxWidth: 680 }}>
                {metric.label}
              </div>
            </div>
          ) : (
            footer && (
              <div style={{ display: "flex", color: COLORS.muted, fontSize: 26 }}>
                <span style={{ color: COLORS.copper }}>$&nbsp;</span>
                {footer}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

/** Trims long text for the card without cutting a word in half. */
export function clamp(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}
