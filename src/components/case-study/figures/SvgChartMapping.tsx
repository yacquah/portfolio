import { linearScale, niceScale } from "@/lib/chart";

/**
 * Shows how values become SVG coordinates: a readable y-axis derived from
 * the data, then value → pixel mapping, then line and area paths. Uses
 * illustrative data. In production the history endpoint doesn't exist yet,
 * which the caption says explicitly.
 */

const DATA = [
  { label: "W1", value: 10 },
  { label: "W2", value: 8.6 },
  { label: "W3", value: 7.9 },
  { label: "W4", value: 6.2 },
  { label: "W5", value: 9.5 },
  { label: "W6", value: 7.1 },
] as const;
const HIGHLIGHT_INDEX = 2;

const WIDTH = 520;
const HEIGHT = 260;
const MARGIN = { top: 16, right: 16, bottom: 32, left: 44 } as const;
const PLOT_WIDTH = WIDTH - MARGIN.left - MARGIN.right;
const PLOT_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom;
const BASELINE = MARGIN.top + PLOT_HEIGHT;

const format = (n: number) => Number(n.toFixed(2)).toString();

export function SvgChartMapping() {
  const dataMax = Math.max(...DATA.map((d) => d.value));
  const scale = niceScale(dataMax);
  const toY = linearScale([0, scale.max], [BASELINE, MARGIN.top]);
  const toX = (index: number) =>
    MARGIN.left + (index * PLOT_WIDTH) / (DATA.length - 1);

  const points = DATA.map((d, i) => ({ ...d, x: toX(i), y: toY(d.value) }));
  const first = points[0];
  const last = points[points.length - 1];
  const focus = points[HIGHLIGHT_INDEX];
  if (!first || !last || !focus) return null;

  const line = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${last.x.toFixed(1)},${BASELINE} L${first.x.toFixed(1)},${BASELINE} Z`;

  return (
    <figure className="space-y-4">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby="chart-demo-title chart-demo-desc"
        className="w-full rounded-md border border-line bg-terminal"
      >
        <title id="chart-demo-title">Illustrative balance chart</title>
        <desc id="chart-demo-desc">
          Six example weekly balances plotted on a y-axis from 0 to{" "}
          {format(scale.max)} in steps of {format(scale.step)}. The week 3 value
          of {format(focus.value)} is mapped to a y-coordinate of{" "}
          {format(focus.y)} pixels.
        </desc>

        {/* Grid lines and tick labels */}
        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              x2={WIDTH - MARGIN.right}
              y1={toY(tick)}
              y2={toY(tick)}
              className="stroke-line"
              strokeWidth={1}
            />
            <text
              x={MARGIN.left - 8}
              y={toY(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-muted font-mono text-[11px]"
            >
              {format(tick)}
            </text>
          </g>
        ))}

        {/* X labels */}
        {points.map((p) => (
          <text
            key={p.label}
            x={p.x}
            y={HEIGHT - 10}
            textAnchor="middle"
            className="fill-muted font-mono text-[11px]"
          >
            {p.label}
          </text>
        ))}

        {/* Area and line paths */}
        <path d={area} className="fill-copper/10" />
        <path
          d={line}
          fill="none"
          className="stroke-copper"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Guides from the focus point to both axes */}
        <line
          x1={MARGIN.left}
          x2={focus.x}
          y1={focus.y}
          y2={focus.y}
          className="stroke-gold"
          strokeDasharray="4 4"
        />
        <line
          x1={focus.x}
          x2={focus.x}
          y1={focus.y}
          y2={BASELINE}
          className="stroke-gold"
          strokeDasharray="4 4"
        />
        {points.map((p) => (
          <circle
            key={p.label}
            cx={p.x}
            cy={p.y}
            r={p === focus ? 5 : 3}
            className={p === focus ? "fill-gold" : "fill-copper"}
          />
        ))}
        <text
          x={focus.x + 10}
          y={focus.y - 10}
          className="fill-gold font-mono text-[12px]"
        >
          v = {format(focus.value)} → y ≈ {Math.round(focus.y)}px
        </text>
      </svg>

      <ol className="list-inside list-decimal space-y-1.5 font-mono text-xs leading-relaxed text-muted marker:text-copper">
        <li>
          Max value {format(dataMax)} + 10% headroom = {format(scale.padded)}
        </li>
        <li>
          Tick step: {format(scale.padded)} ÷ 5 ≈ {format(scale.roughStep)} →
          rounded up to a readable {format(scale.step)}, so the axis runs 0 to{" "}
          {format(scale.max)}
        </li>
        <li>
          Value → pixel: y = top + (1 − v ÷ yMax) × height ={" "}
          {MARGIN.top} + (1 − {format(focus.value)} ÷ {format(scale.max)}) ×{" "}
          {PLOT_HEIGHT} ≈ {Math.round(focus.y)}px
        </li>
        <li>Points join into an SVG line path, then close to the axis for the area</li>
      </ol>

      <figcaption className="max-w-prose text-sm leading-relaxed text-muted">
        Illustrative data. In production, PaperCut&apos;s user-summary endpoint
        returns only a current snapshot, so the real chart shows a skeleton
        until a history endpoint exists.
      </figcaption>
    </figure>
  );
}
