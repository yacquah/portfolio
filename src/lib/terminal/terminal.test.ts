import { describe, expect, it } from "vitest";
import { PROFILE } from "@/content/profile";
import { PROJECTS } from "@/content/projects";
import { NAV_ITEMS } from "@/lib/navigation";
import { VISIBLE_COMMAND_NAMES, findCommand, resolveProject, runCommand } from "./commands";
import { complete } from "./complete";
import { emptyHistory, navigateHistory, pushHistory } from "./history";
import { parseInput } from "./parse";
import type { CommandResult } from "./types";

const ctx = { history: [] as string[] };
const text = (result: CommandResult) =>
  result.lines.map((line) => line.map((segment) => segment.text).join("")).join("\n");

describe("parseInput", () => {
  it("lowercases the command, keeps argument case, collapses whitespace", () => {
    expect(parseInput("  OPEN   GitHub  ")).toEqual({ command: "open", args: ["GitHub"] });
  });
  it("handles blank input", () => {
    expect(parseInput("   ")).toEqual({ command: "", args: [] });
  });
});

describe("history", () => {
  it("walks back and forward, restoring the draft past the newest entry", () => {
    let state = pushHistory(pushHistory(emptyHistory, "help"), "ls");
    let step = navigateHistory(state, "up", "wh");
    expect(step.value).toBe("ls");
    state = step.state;
    step = navigateHistory(state, "up", "ls");
    expect(step.value).toBe("help");
    state = step.state;
    step = navigateHistory(state, "up", "help"); // clamps at the oldest
    expect(step.value).toBe("help");
    state = step.state;
    step = navigateHistory(state, "down", "help");
    expect(step.value).toBe("ls");
    state = step.state;
    step = navigateHistory(state, "down", "ls");
    expect(step.value).toBe("wh"); // the in-progress draft comes back
  });
  it("skips blanks and immediate repeats", () => {
    const state = pushHistory(pushHistory(pushHistory(emptyHistory, "ls"), "ls"), "  ");
    expect(state.entries).toEqual(["ls"]);
  });
});

describe("complete", () => {
  it("completes a unique command with a trailing space", () => {
    expect(complete("he")).toEqual({ value: "help ", suggestions: [] });
  });
  it("lists ambiguous commands", () => {
    expect(complete("c").suggestions).toEqual(
      expect.arrayContaining(["cd", "cat", "clear", "contact"]),
    );
  });
  it("completes first arguments from each command's options", () => {
    expect(complete("cd ab").value).toBe("cd about");
    expect(complete("ls p").value).toBe("ls projects");
    expect(complete("open pan").value).toBe("open pantry-plus-planner");
    expect(complete("cat r").value).toBe("cat resume");
  });
  it("never suggests the hidden easter egg", () => {
    expect(complete("su").value).toBeNull();
  });
});

describe("commands", () => {
  it("help lists every visible command but not the easter egg", () => {
    const output = text(runCommand("help", ctx));
    for (const name of VISIBLE_COMMAND_NAMES) expect(output).toContain(name);
    expect(output).not.toContain("sudo");
  });

  it("cd navigates to pages and case studies", () => {
    expect(runCommand("cd about", ctx).action).toEqual({ type: "navigate", href: "/about" });
    expect(runCommand("cd", ctx).action).toEqual({ type: "navigate", href: "/" });
    expect(runCommand("cd projects/spam", ctx).action).toEqual({
      type: "navigate",
      href: "/projects/spampede",
    });
    expect(text(runCommand("cd nowhere", ctx))).toContain("no such file or directory");
  });

  it("open resolves short project names and external profiles", () => {
    expect(resolveProject("pantry")?.slug).toBe("pantry-plus-planner");
    expect(resolveProject("print")?.slug).toBe("print-management-widget");
    expect(runCommand("open spam", ctx).action).toEqual({
      type: "navigate",
      href: "/projects/spampede",
    });
    expect(runCommand("open GitHub", ctx).action).toEqual({
      type: "open",
      href: PROFILE.links.github,
    });
    expect(text(runCommand("open nothing", ctx))).toContain("not found");
  });

  it("ls projects lists every project with a link to its case study", () => {
    const result = runCommand("ls projects", ctx);
    for (const project of PROJECTS) {
      const linked = result.lines.flat().some((s) => s.href === `/projects/${project.slug}`);
      expect(linked).toBe(true);
    }
  });

  it("reports unknown commands", () => {
    expect(text(runCommand("rm -rf /", ctx))).toContain("command not found: rm");
  });

  it("sudo hire-me is answered; other sudo is refused", () => {
    expect(text(runCommand("sudo hire-me", ctx))).toContain(PROFILE.availability);
    expect(text(runCommand("sudo rm", ctx))).toContain("sudoers");
  });

  it("history prints previous commands", () => {
    expect(text(runCommand("history", { history: ["help", "ls"] }))).toMatch(/1\s+help\n\s+2\s+ls/);
  });

  it("every link and navigation points to a real route or an https URL", () => {
    const routes = new Set([
      ...NAV_ITEMS.map((item) => item.href),
      ...PROJECTS.map((project) => `/projects/${project.slug}`),
    ]);
    const inputs: string[] = [];
    for (const name of [...VISIBLE_COMMAND_NAMES, "sudo"]) {
      inputs.push(name);
      for (const option of findCommand(name)?.argumentOptions?.() ?? []) {
        inputs.push(`${name} ${option}`);
      }
    }
    for (const input of inputs) {
      const result = runCommand(input, ctx);
      const hrefs = result.lines.flat().flatMap((segment) => (segment.href ? [segment.href] : []));
      if (result.action && "href" in result.action) hrefs.push(result.action.href);
      for (const href of hrefs) {
        if (href.startsWith("/")) expect(routes, `${input} → ${href}`).toContain(href);
        else expect(href, input).toMatch(/^https:\/\//);
      }
    }
  });
});
