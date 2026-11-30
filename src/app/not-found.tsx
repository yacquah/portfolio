import type { Metadata } from "next";
import Link from "next/link";
import { MissingPath } from "@/components/layout/MissingPath";
import { Cursor } from "@/components/ui/Cursor";
import { TerminalWindow } from "@/components/ui/TerminalWindow";
import { NAV_ITEMS } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "404: command not found",
};

function Prompt() {
  return (
    <span aria-hidden="true" className="text-copper">
      ${" "}
    </span>
  );
}

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <TerminalWindow title="yacquah@dev:~$" className="w-full max-w-2xl">
        <h1 className="sr-only">404: page not found</h1>
        <p>
          <Prompt />
          cd <MissingPath />
        </p>
        <p className="mt-1 text-muted">
          bash: cd: <MissingPath />: No such file or directory
        </p>

        <p className="mt-6">
          <Prompt />
          ls ~
        </p>
        <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="text-copper underline-offset-4 hover:underline"
              >
                {item.label}/
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-4">
          <Prompt />
          <Cursor />
        </p>
      </TerminalWindow>
    </section>
  );
}
