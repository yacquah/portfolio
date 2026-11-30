import { useSyncExternalStore } from "react";

/*
 * Flags that last for the browser tab's session (sessionStorage). Storage can
 * be missing or throw (blocked site data, some private modes), so a failed
 * read counts as "not set" and writes are best effort: the worst case is that
 * something plays again.
 */

const noSubscription = () => () => {};

/**
 * Reads a session flag during render, hydration-safely: the server and the
 * hydrating render see `false` (matching the server HTML), then React
 * re-renders with the stored value. Not subscribed to writes: it's re-read on
 * each render, and when a hidden (Activity) page is shown again.
 */
export function useSessionFlag(key: string): boolean {
  return useSyncExternalStore(noSubscription, () => hasSessionFlag(key), () => false);
}

export function hasSessionFlag(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function setSessionFlag(key: string): void {
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Best effort (see above).
  }
}
