import { PROFILE } from "@/content/profile";
import { SITE } from "@/lib/site";

const FOOTER_LINKS = [
  { label: "github", href: PROFILE.links.github },
  { label: "linkedin", href: PROFILE.links.linkedin },
  { label: "source", href: SITE.sourceUrl },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line bg-terminal/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {/* Static year: `new Date()` can't run during prerender with Cache Components. */}
        <p>© 2026 {SITE.name}</p>
        <ul className="flex gap-6">
          {FOOTER_LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-copper"
              >
                <span aria-hidden="true" className="text-copper">
                  ${" "}
                </span>
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
