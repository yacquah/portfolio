import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case-study/CaseStudyPage";
import { PROJECTS } from "@/content/projects";
import { getProject } from "@/lib/projects";

/**
 * Opts out of instant-navigation validation, which flags the top-level
 * `await params` below. The documented alternative (reading params inside
 * <Suspense>) was measured and rejected: Partial Prerendering then ships each
 * case study as a hidden block swapped in by script, so direct visits flashed
 * the fallback and no-JS visitors saw no content. Here, each page is static
 * HTML and every link to it uses `prefetch`, so clicks still render in ~50 ms.
 */
export const instant = false;

/** Prerender every project at build time. Unknown slugs 404 at request time. */
export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.name,
    description: project.summary,
    path: `/projects/${project.slug}`,
    type: "article",
    image: `/projects/${project.slug}/opengraph-image`,
  });
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <CaseStudyPage project={project} />;
}
