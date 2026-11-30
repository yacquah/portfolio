"use client";

import { SquareTerminal } from "lucide-react";
import { useTerminal } from "./TerminalProvider";

/** Navbar button: the terminal for mouse and touch users (keyboard users have ` and ⌘K). */
export function TerminalTrigger() {
  const { open } = useTerminal();
  return (
    <button
      type="button"
      onClick={open}
      aria-label="Open terminal"
      aria-keyshortcuts="` Meta+K Control+K"
      title="Open terminal (` or ⌘K)"
      className="rounded p-2 text-fg transition-colors hover:text-copper"
    >
      <SquareTerminal aria-hidden="true" size={18} />
    </button>
  );
}
