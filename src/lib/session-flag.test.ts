import { afterEach, describe, expect, it, vi } from "vitest";
import { hasSessionFlag, setSessionFlag } from "./session-flag";

function memoryStorage(): Pick<Storage, "getItem" | "setItem"> {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("session flags", () => {
  it("round-trips a flag", () => {
    vi.stubGlobal("window", { sessionStorage: memoryStorage() });
    expect(hasSessionFlag("boot")).toBe(false);
    setSessionFlag("boot");
    expect(hasSessionFlag("boot")).toBe(true);
    expect(hasSessionFlag("other")).toBe(false);
  });

  it("reads as unset and doesn't throw when storage is blocked", () => {
    const blocked = () => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    };
    vi.stubGlobal("window", { sessionStorage: { getItem: blocked, setItem: blocked } });
    expect(() => setSessionFlag("boot")).not.toThrow();
    expect(hasSessionFlag("boot")).toBe(false);
  });

  it("reads as unset when there's no window (server)", () => {
    expect(hasSessionFlag("boot")).toBe(false);
    expect(() => setSessionFlag("boot")).not.toThrow();
  });
});
