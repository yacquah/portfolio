"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getPathname = () => window.location.pathname;
const getServerPathname = () => null;

/**
 * The path the visitor actually requested. The 404 page is prerendered once at
 * build time, so the path is read in the browser after hydration instead of
 * being baked into the HTML (which would cause a hydration mismatch).
 */
export function MissingPath() {
  const pathname = useSyncExternalStore(
    subscribe,
    getPathname,
    getServerPathname,
  );
  return <span className="break-all">{pathname ?? "…"}</span>;
}
