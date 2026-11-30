import { describe, expect, it } from "vitest";
import { linearScale, niceScale, niceStep } from "./chart";

describe("niceStep", () => {
  it.each([
    [0.7, 1],
    [1.3, 2],
    [2.2, 2.5],
    [3, 5],
    [7, 10],
    [22, 25],
    [0.13, 0.2],
  ])("rounds %d up to %d", (rough, expected) => {
    expect(niceStep(rough)).toBeCloseTo(expected);
  });
  it("falls back to 1 for non-positive input", () => {
    expect(niceStep(0)).toBe(1);
    expect(niceStep(-3)).toBe(1);
  });
});

describe("niceScale", () => {
  it("adds headroom and lands on readable ticks (the case-study example)", () => {
    const scale = niceScale(10);
    expect(scale.padded).toBeCloseTo(11);
    expect(scale.step).toBe(2.5);
    expect(scale.max).toBe(12.5);
    expect(scale.ticks).toEqual([0, 2.5, 5, 7.5, 10, 12.5]);
  });
  it("always ends at or above the padded maximum", () => {
    for (const max of [0.4, 3, 17, 99, 1234]) {
      const scale = niceScale(max);
      expect(scale.max).toBeGreaterThanOrEqual(scale.padded);
      expect(scale.ticks.at(-1)).toBeCloseTo(scale.max);
    }
  });
});

describe("linearScale", () => {
  it("maps a value to an inverted SVG y-coordinate", () => {
    const toY = linearScale([0, 12.5], [228, 16]); // baseline 228, top 16
    expect(toY(0)).toBe(228);
    expect(toY(12.5)).toBe(16);
    expect(toY(7.9)).toBeCloseTo(94, 0);
  });
});
