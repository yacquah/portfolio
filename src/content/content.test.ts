import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { CaseStudyFigure, Link, ProjectMedia } from "@/types/content";
import { BEYOND_ENGINEERING } from "./beyond-engineering";
import { EXPERIENCE } from "./experience";
import { OTHER_PROJECTS } from "./other-projects";
import { PROJECTS } from "./projects";

/*
 * Launch guard: runs before every production build (`npm run build`), so
 * unfinished or broken content can't ship. The test name says what failed.
 */

const ROOT = process.cwd();
const CONTENT_DIR = join(ROOT, "src/content");
const APP_DIR = join(ROOT, "src/app");
const PUBLIC_DIR = join(ROOT, "public");

function walk(dir: string, match: (name: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path, match);
    return match(entry.name) ? [path] : [];
  });
}

/** Real routes, derived from the app directory (dynamic [slug] expanded from content). */
function appRoutes(): Set<string> {
  const routes = new Set<string>();
  for (const page of walk(APP_DIR, (name) => name === "page.tsx")) {
    const route = `/${relative(APP_DIR, page).replace(/(^|\/)page\.tsx$/, "")}`.replace(/\/$/, "") || "/";
    if (route.includes("[slug]")) {
      for (const project of PROJECTS) routes.add(route.replace("[slug]", project.slug));
    } else {
      routes.add(route);
    }
  }
  return routes;
}

/** Every public file a media entry uses: the image (a video's poster) and any video sources. */
function mediaFiles(media: ProjectMedia | undefined): string[] {
  if (!media) return [];
  const { src, video } = media;
  return [src, ...(video ? [video.mp4, ...(video.webm ? [video.webm] : [])] : [])];
}

function figureMedia(figure: CaseStudyFigure | undefined): string[] {
  return figure?.type === "image" ? mediaFiles(figure.media) : [];
}

describe("launch guard: content", () => {
  it("has no unresolved TODO(user) drafts", () => {
    const offenders = walk(CONTENT_DIR, (name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
      .flatMap((file) =>
        readFileSync(file, "utf8")
          .split("\n")
          .flatMap((line, index) =>
            /TODO\(user\):/.test(line) ? [`${relative(ROOT, file)}:${index + 1}`] : [],
          ),
      );
    expect(offenders).toEqual([]);
  });

  it("has unique project slugs", () => {
    const slugs = PROJECTS.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("references only images and videos that exist in public/", () => {
    const files = [
      ...PROJECTS.flatMap((project) => [
        ...mediaFiles(project.media),
        ...figureMedia(project.caseStudy.problemFigure),
        ...(project.caseStudy.stories ?? []).flatMap((story) => [
          ...figureMedia(story.figure),
          ...(story.deepDive ?? []).flatMap((section) => figureMedia(section.figure)),
        ]),
      ]),
      ...BEYOND_ENGINEERING.entries.flatMap((entry) =>
        "image" in entry ? mediaFiles(entry.image as ProjectMedia | undefined) : [],
      ),
    ];
    const missing = files.filter((src) => !existsSync(join(PUBLIC_DIR, src)));
    expect(missing).toEqual([]);
  });

  it("links only to real routes (internal) or https URLs (external)", () => {
    const routes = appRoutes();
    const links: Link[] = [
      ...EXPERIENCE.flatMap((entry) => entry.links ?? []),
      ...PROJECTS.flatMap((project) => project.links),
      ...OTHER_PROJECTS.flatMap((project) => project.links),
    ];
    const bad = links
      .map((link) => link.href)
      .filter((href) => (href.startsWith("/") ? !routes.has(href) : !href.startsWith("https://")));
    expect(bad).toEqual([]);
  });
});
