import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Hydration-safe reduced-motion check. During hydration React uses the server
 * snapshot (false), so the first client render matches the server HTML; it then
 * re-renders with the real preference. (Motion's useReducedMotion returns the
 * real value on the very first client render, which caused a text mismatch,
 * React error #418, wherever it changed rendered output.)
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
