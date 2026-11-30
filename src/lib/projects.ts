import { PROJECTS } from "@/content/projects";
import type { Project } from "@/types/content";

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export const PROJECT_KIND_LABELS: Record<Project["kind"], string> = {
  personal: "Personal project",
  work: "Work project",
  course: "Course project",
};
