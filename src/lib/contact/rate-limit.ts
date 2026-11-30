export interface RateLimiter {
  /** Records an attempt for `key`; returns false when it's over the limit. */
  allow(key: string, now?: number): boolean;
}

/** Above this many tracked keys, expired ones are swept so memory stays bounded. */
const SWEEP_THRESHOLD = 1000;

/**
 * Sliding-window limiter kept in memory. Best effort only: on a serverless
 * host each instance keeps its own counts, and they reset on restart (the
 * Next.js docs recommend a shared store or the host's limits for strict
 * limits). It's enough to stop one visitor from flooding the inbox.
 */
export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}): RateLimiter {
  const attempts = new Map<string, number[]>();

  return {
    allow(key, now = Date.now()) {
      const recent = (attempts.get(key) ?? []).filter((time) => now - time < windowMs);
      const allowed = recent.length < limit;
      if (allowed) recent.push(now);
      attempts.set(key, recent);

      if (attempts.size > SWEEP_THRESHOLD) {
        for (const [other, times] of attempts) {
          if (times.every((time) => now - time >= windowMs)) attempts.delete(other);
        }
      }
      return allowed;
    },
  };
}
