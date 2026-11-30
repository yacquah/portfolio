import { describe, expect, it } from "vitest";
import { createRain, stepRain } from "./rain";

/** Deterministic PRNG (mulberry32) so the simulation is reproducible. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("rain command columns", () => {
  // Regression test: commands used to be "typed" above the viewport and never
  // became visible. Each command must appear, complete, on screen.
  it("shows most commands fully on screen within a minute", () => {
    const height = 800;
    const lineHeight = 15 * 1.25;
    const random = seeded(7);
    const state = createRain(1280, height, random);
    const seen = new Map<object, boolean>();

    for (let step = 0; step < 900; step++) {
      stepRain(state, height, random);
      for (const drop of state.drops) {
        if (!drop.script) continue;
        const text = [...drop.trail].reverse().join("");
        const start = text.indexOf(drop.script);
        const topRow = Math.floor(drop.head) - (drop.trail.length - 1) + start;
        const onScreen =
          start >= 0 && topRow >= 0 && (topRow + drop.script.length) * lineHeight <= height;
        seen.set(drop, (seen.get(drop) ?? false) || onScreen);
      }
    }

    const results = [...seen.values()];
    expect(results.length).toBeGreaterThan(10);
    const shownShare = results.filter(Boolean).length / results.length;
    expect(shownShare).toBeGreaterThan(0.75);
  });
});
