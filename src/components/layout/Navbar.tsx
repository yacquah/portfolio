import Link from "next/link";
import { Suspense } from "react";
import { TerminalTrigger } from "@/components/terminal/TerminalTrigger";
import { NavLinks, NavLinksView } from "./NavLinks";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-terminal/90 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <Link
          href="/"
          aria-label="yacquah.dev home"
          className="font-mono text-lg font-bold tracking-tight text-fg"
        >
          <span className="text-copper">[</span>
          yacquah.dev
          <span className="text-copper">]</span>
        </Link>

        <div className="flex items-center gap-1 md:gap-6">
          {/* Reading the URL may suspend under Cache Components; the fallback
              renders the same links without the active highlight. */}
          <Suspense fallback={<NavLinksView pathname={null} />}>
            <NavLinks />
          </Suspense>
          <TerminalTrigger />
        </div>
      </nav>
    </header>
  );
}
