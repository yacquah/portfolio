"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { TerminalDialog } from "./TerminalDialog";

interface TerminalContextValue {
  open: () => void;
}

const TerminalContext = createContext<TerminalContextValue | null>(null);

export function useTerminal(): TerminalContextValue {
  const context = useContext(TerminalContext);
  if (!context) throw new Error("useTerminal must be used inside <TerminalProvider>");
  return context;
}

/** True for form fields where a typed ` must stay a character. */
function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest("input, textarea, select, [contenteditable='true']") !== null
  );
}

/**
 * Owns the terminal's open state and its global shortcuts:
 * ` toggles (except while typing in another field), ⌘K / Ctrl+K toggles anywhere.
 */
export function TerminalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen((current) => !current);
        return;
      }
      if (event.key !== "`" || event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target;
      if (target instanceof HTMLInputElement && target.dataset.terminalInput !== undefined) {
        // Inside the terminal, ` closes it only when the line is empty.
        if (target.value === "") {
          event.preventDefault();
          setIsOpen(false);
        }
        return;
      }
      if (isEditable(target)) return;
      event.preventDefault();
      setIsOpen((current) => !current);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <TerminalContext value={{ open }}>
      {children}
      <TerminalDialog open={isOpen} onClose={close} />
    </TerminalContext>
  );
}
