import type { SkillGroup } from "@/types/content";

/** Skills grouped by depth (the user's choice: no percentage bars). */
export function SkillTiers({ groups }: { groups: readonly SkillGroup[] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {groups.map((group) => (
        <div
          key={group.tier}
          className="grid gap-3 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
        >
          <dt>
            <span className="block font-mono text-sm font-semibold text-fg">
              {group.label}
            </span>
            <span className="text-xs leading-relaxed text-muted">
              {group.description}
            </span>
          </dt>
          <dd>
            <ul className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <li
                  key={skill}
                  className={
                    group.tier === "production"
                      ? "rounded border border-copper/50 bg-terminal px-2.5 py-1 font-mono text-xs text-fg"
                      : "rounded border border-line bg-terminal px-2.5 py-1 font-mono text-xs text-muted"
                  }
                >
                  {skill}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
