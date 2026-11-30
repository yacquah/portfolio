import { cn } from "@/lib/utils";

/**
 * Recreation (not a screenshot) of the Print Credit widget's loading and
 * loaded states, mirroring the real layout in the user's screenshot. The
 * point: both states share one layout. Loaded values are the ones shown in
 * that screenshot (the user's own account, approved for publishing).
 */

const STATS = [
  { label: "current balance", value: "$ 21.10" },
  { label: "total pages printed", value: "580" },
] as const;

const IMPACT = [
  "7.0% of a tree",
  "0.07 trees consumed",
  "7.4 kg of CO2",
  "27840 watt hours",
  "464.0 hours of a 60W bulb",
] as const;

function Bar({ className }: { className: string }) {
  return (
    <span
      className={cn("block rounded-sm bg-line motion-safe:animate-pulse", className)}
    />
  );
}

function Panel({ loaded }: { loaded: boolean }) {
  return (
    <div className="rounded-md border border-line bg-surface p-3">
      <p className="mb-2 flex items-center justify-between font-mono text-[11px] tracking-wider text-muted uppercase">
        <span>{loaded ? "Loaded" : "Loading"}</span>
      </p>
      <p className="mb-2 text-xs font-semibold text-fg">Pitzer Print Credit</p>

      <div className="space-y-2">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded border-t-2 border-copper/80 bg-terminal px-2.5 py-2"
          >
            <p className="text-[10px] text-muted">{stat.label}</p>
            {/* Fixed height: the skeleton and the value occupy the same box. */}
            <div className="mt-1 flex h-6 items-center">
              {loaded ? (
                <span className="text-lg leading-none font-semibold text-fg">
                  {stat.value}
                </span>
              ) : (
                <Bar className="h-4 w-2/5" />
              )}
            </div>
          </div>
        ))}

        <div className="rounded bg-terminal px-2.5 py-2">
          <p className="text-[10px] font-semibold text-gold">Environmental impact</p>
          <ul className="mt-1.5 space-y-1">
            {IMPACT.map((row) => (
              <li key={row} className="flex h-4 items-center text-[10px] text-fg/80">
                {loaded ? row : <Bar className="h-2.5 w-3/5" />}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-2 rounded bg-copper/80 py-1.5 text-center text-[10px] font-semibold text-terminal">
        Go to print page
      </p>
    </div>
  );
}

export function SkeletonComparison() {
  return (
    <figure className="space-y-4">
      <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2">
        <Panel loaded={false} />
        <Panel loaded />
      </div>
      <figcaption className="max-w-prose text-sm leading-relaxed text-muted">
        A recreation of the widget&apos;s two states, using the values from the
        screenshot above. Each skeleton occupies the same box as the value it
        stands in for, so nothing moves when data arrives.
      </figcaption>
    </figure>
  );
}
