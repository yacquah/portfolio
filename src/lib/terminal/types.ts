/** Shared types for the terminal drawer's command logic (no React). */

export type Tone = "default" | "muted" | "accent" | "error";

/** A run of text in one style; `href` makes it a link (internal or external). */
export interface Segment {
  text: string;
  tone?: Tone;
  href?: string;
}

export type Line = readonly Segment[];

/** Side effect for the UI to perform after printing the output. */
export type TerminalAction =
  /** Internal page: close the drawer and route there. */
  | { type: "navigate"; href: string }
  /** External URL: open in a new tab (the drawer stays open). */
  | { type: "open"; href: string }
  | { type: "clear" }
  | { type: "close" };

export interface CommandResult {
  lines: Line[];
  action?: TerminalAction;
}

export interface CommandContext {
  /** Previously run commands, oldest first (for `history`). */
  history: readonly string[];
}

export interface Command {
  name: string;
  /** Shown by `help`. Hidden commands (easter eggs) omit it. */
  summary?: string;
  usage?: string;
  /** Candidates for the first argument, for tab completion. */
  argumentOptions?: () => readonly string[];
  run: (args: readonly string[], context: CommandContext) => CommandResult;
}
