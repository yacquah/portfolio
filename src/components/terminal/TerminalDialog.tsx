"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { X } from "lucide-react";
import { PROFILE } from "@/content/profile";
import { runCommand } from "@/lib/terminal/commands";
import { complete } from "@/lib/terminal/complete";
import { emptyHistory, navigateHistory, pushHistory } from "@/lib/terminal/history";
import type { Line, Segment, Tone } from "@/lib/terminal/types";
import { cn } from "@/lib/utils";

const PROMPT = `${PROFILE.handle}@dev:~$`;

interface Entry {
  id: number;
  /** The command as typed (absent for the welcome message). */
  input?: string;
  lines: readonly Line[];
}

const WELCOME: Entry = {
  id: 0,
  lines: [
    [
      { text: "Welcome. Type ", tone: "muted" },
      { text: "help", tone: "accent" },
      { text: " to list commands, or try ", tone: "muted" },
      { text: "ls projects", tone: "accent" },
      { text: ".", tone: "muted" },
    ],
  ],
};

const TONES: Record<Tone, string> = {
  default: "text-fg",
  muted: "text-muted",
  accent: "text-copper",
  error: "text-gold",
};

interface TerminalDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The terminal drawer. A native modal <dialog>: the browser traps focus,
 * makes the page behind inert for screen readers, closes on Esc, and returns
 * focus to the opener. Output is a live log so new results are announced.
 */
export function TerminalDialog({ open, onClose }: TerminalDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const [entries, setEntries] = useState<Entry[]>([WELCOME]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState(emptyHistory);

  // Keep the native dialog in sync with the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Follow the newest output.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [entries]);

  const append = (entry: Omit<Entry, "id">) => {
    const id = nextId.current++;
    setEntries((current) => [...current, { ...entry, id }]);
  };

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const input = value;
    const result = runCommand(input, { history: history.entries });
    setHistory((current) => pushHistory(current, input));
    setValue("");

    if (result.action?.type === "clear") {
      setEntries([]);
      return;
    }
    append({ input, lines: result.lines });
    if (result.action?.type === "navigate") navigate(result.action.href);
    else if (result.action?.type === "open") window.open(result.action.href, "_blank", "noopener,noreferrer");
    else if (result.action?.type === "close") onClose();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const step = navigateHistory(history, event.key === "ArrowUp" ? "up" : "down", value);
      setHistory(step.state);
      if (step.value !== null) setValue(step.value);
      return;
    }
    // Tab completes only when there's something to complete, so an empty
    // line still lets keyboard users Tab to the close button.
    if (event.key === "Tab" && !event.shiftKey && value.trim()) {
      const completion = complete(value);
      if (completion.value === null && completion.suggestions.length === 0) return;
      event.preventDefault();
      if (completion.value !== null) setValue(completion.value);
      if (completion.suggestions.length > 1) {
        append({ input: value, lines: [[{ text: completion.suggestions.join("  "), tone: "muted" }]] });
      }
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setEntries([]);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      append({ input: `${value}^C`, lines: [] });
      setValue("");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="terminal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose(); // backdrop click
      }}
      className="terminal-dialog mx-auto mt-auto mb-0 h-[min(30rem,75svh)] w-full max-w-3xl overflow-hidden rounded-t-lg border border-b-0 border-copper/70 bg-terminal p-0 text-fg shadow-glow backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <div className="relative bg-linear-to-r from-copper to-gold px-10 py-2 text-center">
          <h2 id="terminal-title" className="font-mono text-sm font-bold text-terminal">
            {PROMPT}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-terminal transition-colors hover:bg-black/15"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          className="flex-1 space-y-3 overflow-y-auto px-4 py-3 font-mono text-sm leading-relaxed"
        >
          {entries.map((entry) => (
            <div key={entry.id}>
              {entry.input !== undefined && (
                <p className="break-words whitespace-pre-wrap">
                  <span className="text-copper">{PROMPT}</span> {entry.input}
                </p>
              )}
              {entry.lines.map((line, index) => (
                <p key={index} className="min-h-[1lh] break-words whitespace-pre-wrap">
                  {line.map((segment, segmentIndex) => (
                    <SegmentView key={segmentIndex} segment={segment} onNavigate={onClose} />
                  ))}
                </p>
              ))}
            </div>
          ))}
        </div>

        <form
          onSubmit={onSubmit}
          className="flex items-center gap-2 border-t border-line px-4 py-3 font-mono text-sm focus-within:bg-surface/60"
        >
          <label htmlFor="terminal-input" className="sr-only">
            Terminal command
          </label>
          <span aria-hidden="true" className="shrink-0 text-copper">
            {PROMPT}
          </span>
          <input
            ref={inputRef}
            id="terminal-input"
            data-terminal-input=""
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-fg caret-copper outline-none"
          />
        </form>
      </div>
    </dialog>
  );
}

function SegmentView({ segment, onNavigate }: { segment: Segment; onNavigate: () => void }) {
  const className = TONES[segment.tone ?? "default"];
  if (!segment.href) return <span className={className}>{segment.text}</span>;

  const linkClass = cn(className, "underline decoration-copper/40 underline-offset-2 hover:text-gold");
  if (segment.href.startsWith("/")) {
    return (
      // `prefetch` loads URL-specific pages (case studies) before the click; see CommandLink.
      <Link href={segment.href} prefetch onClick={onNavigate} className={linkClass}>
        {segment.text}
      </Link>
    );
  }
  return (
    <a href={segment.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {segment.text}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
