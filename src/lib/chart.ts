/** Small chart math helpers: readable axis scales and value → pixel mapping. */

export interface NiceScale {
  /** Data max plus headroom, before rounding to a tick. */
  padded: number;
  /** padded / targetTicks, before rounding to a "nice" number. */
  roughStep: number;
  /** Readable tick interval: 1, 2, 2.5 or 5 × 10ⁿ. */
  step: number;
  /** Axis maximum: the first tick at or above `padded`. */
  max: number;
  ticks: number[];
}

/** Rounds a step up to the nearest 1, 2, 2.5, 5 or 10 × 10ⁿ. */
export function niceStep(rough: number): number {
  if (!(rough > 0)) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / magnitude;
  const nice =
    fraction <= 1
      ? 1
      : fraction <= 2
        ? 2
        : fraction <= 2.5
          ? 2.5
          : fraction <= 5
            ? 5
            : 10;
  return nice * magnitude;
}

/** A 0-based y-axis for `dataMax`, with headroom and readable ticks. */
export function niceScale(
  dataMax: number,
  { headroom = 0.1, targetTicks = 5 } = {},
): NiceScale {
  const padded = Math.max(dataMax, 0) * (1 + headroom) || 1;
  const roughStep = padded / targetTicks;
  const step = niceStep(roughStep);
  const max = Math.ceil(padded / step) * step;
  const ticks = Array.from(
    { length: Math.round(max / step) + 1 },
    (_, i) => Number((i * step).toFixed(10)),
  );
  return { padded, roughStep, step, max, ticks };
}

/** Linear map from a domain to a range, e.g. a value to an SVG y-coordinate. */
export function linearScale(
  [d0, d1]: readonly [number, number],
  [r0, r1]: readonly [number, number],
): (value: number) => number {
  const span = d1 - d0 || 1;
  return (value) => r0 + ((value - d0) / span) * (r1 - r0);
}
