import { EDUCATION } from "@/content/education";
import { EXPERIENCE } from "@/content/experience";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { SKILL_GROUPS } from "@/content/skills";
import { formatRange } from "@/lib/dates";
import { NAV_ITEMS } from "@/lib/navigation";
import { parseInput } from "./parse";
import type { Command, CommandContext, CommandResult, Line, Tone } from "./types";

/*
 * Every command reads the same content files as the pages, so the terminal
 * can never disagree with the site. Each command maps to a real page or link.
 */

const line = (text: string, tone?: Tone): Line => [{ text, tone }];
const BLANK: Line = [];
const error = (text: string): CommandResult => ({ lines: [line(text, "error")] });

const PAGES: Readonly<Record<string, string>> = Object.fromEntries(
  NAV_ITEMS.map((item) => [item.label, item.href]),
);

const PAPER_URL = EXPERIENCE.flatMap((entry) => entry.links ?? []).find((link) =>
  link.label.toLowerCase().startsWith("paper"),
)?.href;

const EXTERNAL: Readonly<Record<string, string>> = {
  github: PROFILE.links.github,
  linkedin: PROFILE.links.linkedin,
  ...(PAPER_URL ? { paper: PAPER_URL } : {}),
};

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Exact slug, or a unique prefix of a slug or name ("pantry", "print", "spam"). */
export function resolveProject(query: string) {
  const q = slugify(query);
  if (!q) return undefined;
  const exact = PROJECTS.find((project) => project.slug === q);
  if (exact) return exact;
  const matches = PROJECTS.filter(
    (project) => project.slug.startsWith(q) || slugify(project.name).startsWith(q),
  );
  return matches.length === 1 ? matches[0] : undefined;
}

const firstSentence = (text: string) => text.split(/(?<=[.!?])\s/)[0] ?? text;

const COMMANDS: readonly Command[] = [
  {
    name: "help",
    summary: "list commands",
    run: () => ({
      lines: [
        line("Available commands:", "muted"),
        ...COMMANDS.filter((command) => command.summary).map((command) => [
          { text: (command.usage ?? command.name).padEnd(22), tone: "accent" as const },
          { text: command.summary ?? "", tone: "muted" as const },
        ]),
        BLANK,
        line("Tab completes · ↑/↓ history · Esc closes", "muted"),
      ],
    }),
  },
  {
    name: "whoami",
    summary: "who I am",
    run: () => ({
      lines: [
        line(PROFILE.name, "accent"),
        line(PROFILE.roles.join(" • ")),
        line(`${PROFILE.location} · ${PROFILE.availability}`, "muted"),
        BLANK,
        line(firstSentence(PROFILE.bio[0])),
        [
          { text: "→ ", tone: "muted" },
          { text: "cd about", tone: "accent", href: "/about" },
          { text: " for the full story", tone: "muted" },
        ],
      ],
    }),
  },
  {
    name: "ls",
    summary: "list pages, or `ls projects`",
    usage: "ls [projects]",
    argumentOptions: () => ["projects"],
    run: ([target]) => {
      if (!target) {
        return {
          lines: [
            NAV_ITEMS.flatMap((item, index) => [
              ...(index > 0 ? [{ text: "  " }] : []),
              { text: `${item.label}/`, tone: "accent" as const, href: item.href },
            ]),
          ],
        };
      }
      if (target.replace(/\/$/, "") !== "projects") {
        return error(`ls: cannot access '${target}': No such file or directory`);
      }
      // Two lines per project (name, then indented summary): padded columns
      // wrap badly on phones, and padding inside a link gets underlined.
      return {
        lines: [
          ...PROJECTS.flatMap((project) => [
            [{ text: project.slug, tone: "accent" as const, href: `/projects/${project.slug}` }],
            line(`  ${project.summary}`, "muted"),
          ]),
          BLANK,
          line("open <project> to read a case study", "muted"),
        ],
      };
    },
  },
  {
    name: "cd",
    summary: "go to a page",
    usage: "cd <page>",
    argumentOptions: () => Object.keys(PAGES),
    run: ([target = "~"]) => {
      const key = target.replace(/\/$/, "");
      if (key === "~" || key === "..") return { lines: [], action: { type: "navigate", href: "/" } };
      if (key.startsWith("projects/")) {
        const project = resolveProject(key.slice("projects/".length));
        if (project) {
          return { lines: [], action: { type: "navigate", href: `/projects/${project.slug}` } };
        }
      }
      const href = PAGES[key];
      return href
        ? { lines: [], action: { type: "navigate", href } }
        : error(`cd: no such file or directory: ${target}`);
    },
  },
  {
    name: "open",
    summary: "open a project, github, linkedin, or paper",
    usage: "open <name>",
    argumentOptions: () => [...PROJECTS.map((project) => project.slug), ...Object.keys(EXTERNAL)],
    run: ([target]) => {
      if (!target) return error("usage: open <project | github | linkedin | paper>");
      const external = EXTERNAL[target.toLowerCase()];
      if (external) {
        return {
          lines: [[{ text: "opening ", tone: "muted" }, { text: external, tone: "accent", href: external }]],
          action: { type: "open", href: external },
        };
      }
      const project = resolveProject(target);
      if (!project) return error(`open: ${target}: not found (try ls projects)`);
      return {
        lines: [line(`opening ${project.name}…`, "muted")],
        action: { type: "navigate", href: `/projects/${project.slug}` },
      };
    },
  },
  {
    name: "cat",
    summary: "print my resume",
    usage: "cat resume",
    argumentOptions: () => ["resume"],
    run: ([file]) => {
      if (!file) return error("usage: cat resume");
      if (file.toLowerCase().replace(/\.(pdf|txt|md)$/, "") !== "resume") {
        return error(`cat: ${file}: No such file or directory`);
      }
      return {
        lines: [
          line(PROFILE.name, "accent"),
          line(PROFILE.roles.join(" • "), "muted"),
          BLANK,
          line("EXPERIENCE", "muted"),
          ...EXPERIENCE.flatMap((entry) => [
            line(`${entry.role} · ${entry.organization}`),
            line(`  ${formatRange(entry.start, entry.end)}`, "muted"),
          ]),
          BLANK,
          line("EDUCATION", "muted"),
          ...EDUCATION.map((education) =>
            line(`${education.school} · ${education.degree}${education.gpa ? ` · GPA ${education.gpa}` : ""}`),
          ),
          BLANK,
          [
            { text: "→ ", tone: "muted" },
            { text: "cd about", tone: "accent", href: "/about" },
            { text: " for details", tone: "muted" },
          ],
        ],
      };
    },
  },
  {
    name: "skills",
    summary: "list skills by depth",
    run: () => ({
      lines: SKILL_GROUPS.flatMap((group) => [
        line(group.label, "accent"),
        line(`  ${group.skills.join(", ")}`),
      ]),
    }),
  },
  {
    name: "contact",
    summary: "ways to reach me",
    run: () => ({
      lines: [
        [{ text: "form      ", tone: "muted" }, { text: "/contact", tone: "accent", href: "/contact" }, { text: "  (or: cd contact)", tone: "muted" }],
        [{ text: "linkedin  ", tone: "muted" }, { text: PROFILE.links.linkedin, tone: "accent", href: PROFILE.links.linkedin }],
        [{ text: "github    ", tone: "muted" }, { text: PROFILE.links.github, tone: "accent", href: PROFILE.links.github }],
      ],
    }),
  },
  {
    name: "history",
    summary: "show previous commands",
    run: (_args, context: CommandContext) => ({
      lines: context.history.length
        ? context.history.map((entry, index) => [
            { text: String(index + 1).padStart(4), tone: "muted" as const },
            { text: `  ${entry}` },
          ])
        : [line("no history yet", "muted")],
    }),
  },
  { name: "clear", summary: "clear the screen", run: () => ({ lines: [], action: { type: "clear" } }) },
  { name: "exit", summary: "close the terminal", run: () => ({ lines: [], action: { type: "close" } }) },
  {
    // Easter egg: deliberately absent from `help`.
    name: "sudo",
    argumentOptions: () => ["hire-me"],
    run: ([what]) => {
      if (what?.toLowerCase() !== "hire-me") {
        return error(`${PROFILE.handle} is not in the sudoers file. This incident will be reported.`);
      }
      return {
        lines: [
          line("[sudo] password for recruiter: ********", "muted"),
          line("Permission granted. Excellent judgment.", "accent"),
          line(`${PROFILE.availability}.`),
          [
            { text: "Fastest route: ", tone: "muted" },
            { text: "LinkedIn", tone: "accent", href: PROFILE.links.linkedin },
          ],
        ],
      };
    },
  },
];

export const VISIBLE_COMMAND_NAMES = COMMANDS.filter((command) => command.summary).map(
  (command) => command.name,
);

export function findCommand(name: string): Command | undefined {
  return COMMANDS.find((command) => command.name === name);
}

export function runCommand(input: string, context: CommandContext): CommandResult {
  const { command, args } = parseInput(input);
  if (!command) return { lines: [] };
  const found = findCommand(command);
  if (!found) {
    return {
      lines: [
        line(`command not found: ${command}`, "error"),
        [{ text: "type ", tone: "muted" }, { text: "help", tone: "accent" }, { text: " to see what I understand", tone: "muted" }],
      ],
    };
  }
  return found.run(args, context);
}
