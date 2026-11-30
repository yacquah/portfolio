import { Fragment } from "react";
import { TerminalWindow } from "@/components/ui/TerminalWindow";
import { PROFILE } from "@/content/profile";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { BootSequence } from "./BootSequence";
import { CommandButton } from "./CommandButton";
import { Wordmark } from "./Wordmark";

const HERO_COMMANDS = [
  { label: "projects", href: "/projects" },
  { label: "about", href: "/about" },
  { label: "contact", href: "/contact" },
] as const;

const BOOT_LINES = [
  `booting ${SITE.name}`,
  `loading modules: ${PROFILE.roles.map((role) => role.toLowerCase()).join(", ")}`,
  "system ready",
] as const;

/** Staggered entrance (CSS, no JS). The title itself isn't faded, so it paints immediately. */
const FADE_UP = "motion-safe:animate-fade-up";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-center gap-10 px-4 py-16 text-center sm:px-6"
    >
      {/* One container for card and title: the title's ink is sized to the
          container's width, so its edges line up with the card's exactly. */}
      <div className="@container flex w-full max-w-xl flex-col items-center">
        <TerminalWindow
          title={`${PROFILE.handle}@dev:~$`}
          className={cn("w-full text-left", FADE_UP)}
        >
          <BootSequence lines={BOOT_LINES} />
        </TerminalWindow>

        <Wordmark id="hero-title" className="mt-10 self-stretch text-left" />
        <p
          className={cn(
            "mt-4 font-mono text-base text-copper sm:text-2xl [animation-delay:150ms]",
            FADE_UP,
          )}
        >
          {PROFILE.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && (
                <>
                  <span aria-hidden="true"> • </span>
                  <span className="sr-only">, </span>
                </>
              )}
              {role}
            </Fragment>
          ))}
        </p>
        <AvailabilityBadge
          text={PROFILE.availability}
          className={cn("mt-6 [animation-delay:250ms]", FADE_UP)}
        />
      </div>

      <nav aria-label="Explore" className={cn("[animation-delay:350ms]", FADE_UP)}>
        <ul className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {HERO_COMMANDS.map((command) => (
            <li key={command.href}>
              <CommandButton label={command.label} href={command.href} />
            </li>
          ))}
        </ul>
      </nav>

      {/* Keyboard hint, hidden on touch-size screens (the navbar button covers those). */}
      <p
        className={cn(
          "-mt-4 hidden font-mono text-xs text-muted [animation-delay:450ms] sm:block",
          FADE_UP,
        )}
      >
        press{" "}
        <kbd className="rounded border border-line bg-terminal px-1.5 py-0.5 text-fg">`</kbd>{" "}
        to open the terminal
      </p>
    </section>
  );
}
