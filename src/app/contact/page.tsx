import { ContactForm } from "@/components/contact/ContactForm";
import { AvailabilityBadge } from "@/components/hero/AvailabilityBadge";
import { CommandLink } from "@/components/ui/CommandLink";
import { ReadingSurface } from "@/components/ui/ReadingSurface";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TerminalWindow } from "@/components/ui/TerminalWindow";
import { PROFILE } from "@/content/profile";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Get in touch with ${PROFILE.name} about SWE internships, volunteer projects, or anything else.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <article className="relative isolate mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <ReadingSurface />

      <header className="space-y-5">
        <p className="font-mono text-sm text-muted">
          <span aria-hidden="true" className="text-copper">
            ${" "}
          </span>
          ./contact
        </p>
        <h1 className="font-mono text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Get in touch<span className="text-copper">.</span>
        </h1>
        <AvailabilityBadge text={PROFILE.availability} />
        <p className="max-w-prose leading-relaxed text-muted">
          Have an internship, a volunteer project, or a question about my work? Send a
          message and it goes straight to my inbox. I&apos;ll reply by email.
        </p>
      </header>

      <TerminalWindow title={`${PROFILE.handle}@dev:~/contact$`} className="mt-10">
        <ContactForm fallback={{ href: PROFILE.links.linkedin, label: "open linkedin" }} />
      </TerminalWindow>

      <section aria-labelledby="elsewhere" className="mt-16 space-y-4">
        <SectionHeading id="elsewhere">Elsewhere</SectionHeading>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <CommandLink href={PROFILE.links.linkedin} label="open linkedin" />
          <CommandLink href={PROFILE.links.github} label="open github" />
        </p>
      </section>
    </article>
  );
}
