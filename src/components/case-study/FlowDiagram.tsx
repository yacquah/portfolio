import type {
  FlowDiagram as FlowDiagramData,
  FlowLink,
  FlowNode,
} from "@/types/content";
import { cn } from "@/lib/utils";

const ASIDE_TONES = {
  error: { icon: "✕", className: "text-muted" },
  info: { icon: "!", className: "text-gold" },
  success: { icon: "✓", className: "text-copper" },
} as const;

/**
 * Vertical flow diagram driven entirely by content data (reused for the
 * architecture diagram and the API validation flow). Plain HTML, not an
 * image: it reflows on small screens and reads as an ordered list for
 * screen readers, with the caption explaining the flow on its own.
 */
export function FlowDiagram({ diagram }: { diagram: FlowDiagramData }) {
  const { nodes, links = [], caption } = diagram;
  return (
    <figure className="space-y-5">
      <ol className="flex flex-col items-center">
        {nodes.map((node, index) => (
          <li key={node.label} className="flex w-full flex-col items-center">
            <Node node={node} />
            {index < nodes.length - 1 && <Connector link={links[index]} />}
          </li>
        ))}
      </ol>
      <figcaption className="mx-auto max-w-prose text-center text-sm leading-relaxed text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}

function Node({ node }: { node: FlowNode }) {
  const tone = node.aside ? ASIDE_TONES[node.aside.tone] : null;
  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-md border px-4 py-3 text-center",
        node.highlight
          ? "border-copper/70 bg-terminal shadow-glow"
          : "border-line bg-surface",
      )}
    >
      <p
        className={cn(
          "font-mono text-sm font-semibold",
          node.highlight ? "text-copper" : "text-fg",
        )}
      >
        {node.label}
      </p>
      {node.detail && <p className="mt-1 text-xs text-muted">{node.detail}</p>}
      {node.aside && tone && (
        <p className={cn("mt-2 font-mono text-xs", tone.className)}>
          <span aria-hidden="true">{tone.icon} </span>
          {node.aside.text}
        </p>
      )}
    </div>
  );
}

function Connector({ link }: { link: FlowLink | undefined }) {
  return (
    <div className="grid w-full max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-3 py-1 font-mono text-[11px]">
      <span className="text-right text-muted">
        {link?.down && (
          <>
            {link.down} <span aria-hidden="true">↓</span>
          </>
        )}
      </span>
      <span aria-hidden="true" className="h-8 w-px bg-copper/40" />
      <span className="text-copper">
        {link?.up && (
          <>
            <span aria-hidden="true">↑</span> {link.up}
          </>
        )}
      </span>
    </div>
  );
}
