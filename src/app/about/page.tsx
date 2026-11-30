import { pageMetadata } from "@/lib/metadata";
import { EducationEntry } from "@/components/about/EducationEntry";
import { SkillTiers } from "@/components/about/SkillTiers";
import { Timeline } from "@/components/about/Timeline";
import { AvailabilityBadge } from "@/components/hero/AvailabilityBadge";
import { CommandLink } from "@/components/ui/CommandLink";
import { Prose } from "@/components/ui/Prose";
import { ReadingSurface } from "@/components/ui/ReadingSurface";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EDUCATION } from "@/content/education";
import { EXPERIENCE } from "@/content/experience";
import { PROFILE } from "@/content/profile";
import { SKILL_GROUPS } from "@/content/skills";

export const metadata = pageMetadata({
  title: "About",
  description: `${PROFILE.name}: Computer Science and Mathematics student at Pitzer College. Experience, skills, and education.`,
  path: "/about",
});

const WORK = EXPERIENCE.filter(
  (entry) => entry.kind === "work" || entry.kind === "research",
);
const LEADERSHIP = EXPERIENCE.filter(
  (entry) => entry.kind === "leadership" || entry.kind === "teaching",
);

export default function AboutPage() {
  return (
    <article className="relative isolate mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <ReadingSurface />

      <header className="space-y-5">
        <p className="font-mono text-sm text-muted">
          <span aria-hidden="true" className="text-copper">
            ${" "}
          </span>
          whoami
        </p>
        <div className="space-y-2">
          <h1 className="font-mono text-3xl font-bold tracking-tight text-fg sm:text-5xl">
            {PROFILE.name}
            <span className="text-copper">.</span>
          </h1>
          <p className="font-mono text-sm text-copper">
            {PROFILE.roles.join(" • ")}
            <span className="text-muted"> · {PROFILE.location}</span>
          </p>
        </div>
        <AvailabilityBadge text={PROFILE.availability} />
        <Prose paragraphs={PROFILE.bio} />
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <CommandLink href={PROFILE.links.github} label="open github" />
          <CommandLink href={PROFILE.links.linkedin} label="open linkedin" />
          <CommandLink href="/projects" label="ls projects" />
        </p>
      </header>

      <div className="mt-16 space-y-20">
        <section aria-labelledby="experience" className="space-y-8">
          <SectionHeading id="experience">Experience</SectionHeading>
          <Timeline entries={WORK} />
        </section>

        {LEADERSHIP.length > 0 && (
          <section aria-labelledby="leadership" className="space-y-8">
            <SectionHeading id="leadership">Leadership &amp; Teaching</SectionHeading>
            <Timeline entries={LEADERSHIP} />
          </section>
        )}

        <section aria-labelledby="skills" className="space-y-6">
          <SectionHeading id="skills">Skills</SectionHeading>
          <SkillTiers groups={SKILL_GROUPS} />
        </section>

        <section aria-labelledby="education" className="space-y-6">
          <SectionHeading id="education">Education</SectionHeading>
          {EDUCATION.map((education) => (
            <EducationEntry key={education.school} education={education} />
          ))}
        </section>
      </div>
    </article>
  );
}
