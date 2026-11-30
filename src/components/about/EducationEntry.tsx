import { Disclosure } from "@/components/ui/Disclosure";
import { formatRange } from "@/lib/dates";
import type { Education } from "@/types/content";

export function EducationEntry({ education }: { education: Education }) {
  return (
    <article className="space-y-4">
      <div>
        <p className="font-mono text-xs tracking-wider text-copper uppercase">
          {formatRange(education.start, education.end)} (expected)
        </p>
        <h3 className="mt-1 font-mono text-lg font-semibold tracking-tight text-fg">
          {education.school}
        </h3>
        <p className="text-sm text-muted">
          {education.degree} · {education.location}
        </p>
      </div>

      {education.gpa && (
        <p className="font-mono">
          <span className="text-2xl font-bold text-copper">{education.gpa}</span>{" "}
          <span className="text-sm text-muted">GPA</span>
        </p>
      )}

      {education.teaching.length > 0 && (
        <ul className="max-w-prose space-y-2 leading-relaxed text-muted">
          {education.teaching.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden="true" className="font-mono text-copper">
                ▸
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {education.courses.length > 0 && (
        <Disclosure summary={`Relevant courses (${education.courses.length})`}>
          <ul className="grid gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-2">
            {education.courses.map((course) => (
              <li key={course}>{course}</li>
            ))}
          </ul>
        </Disclosure>
      )}
    </article>
  );
}
