import { describe, expect, it } from "vitest";
import { DEFAULT_DESCRIPTION } from "./metadata";

describe("DEFAULT_DESCRIPTION", () => {
  // Built from profile fields, so editing the headline or availability could
  // silently push it past what search results show before truncating.
  it("fits in a search snippet", () => {
    expect(DEFAULT_DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("reads as finished sentences", () => {
    expect(DEFAULT_DESCRIPTION).toMatch(/[.!?]$/);
    expect(DEFAULT_DESCRIPTION).not.toMatch(/\.\./);
  });
});
