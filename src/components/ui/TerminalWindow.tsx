import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TerminalWindowProps {
  /** Text in the title bar, e.g. "yacquah@dev:~$". */
  title: string;
  children: ReactNode;
  className?: string;
}

/** Black terminal card with a copper→gold title bar and a soft glow. */
export function TerminalWindow({
  title,
  children,
  className,
}: TerminalWindowProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-copper/70 bg-terminal shadow-glow",
        className,
      )}
    >
      <div className="bg-linear-to-r from-copper to-gold px-4 py-2 text-center font-mono text-sm font-bold text-terminal">
        {title}
      </div>
      <div className="p-6 font-mono text-sm leading-relaxed sm:text-base">
        {children}
      </div>
    </div>
  );
}
