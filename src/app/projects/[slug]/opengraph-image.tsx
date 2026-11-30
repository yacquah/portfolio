import { ImageResponse } from "next/og";
import { PROJECTS } from "@/content/projects";
import { OG_SIZE, OgCard, clamp, loadOgFonts } from "@/lib/og/card";
import { PROJECT_KIND_LABELS, getProject } from "@/lib/projects";
import { SITE } from "@/lib/site";

export const alt = "Project case study";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

/** Per-project link preview: name, summary, and the primary metric. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const kicker = project
    ? [PROJECT_KIND_LABELS[project.kind], project.organization].filter(Boolean).join(" · ")
    : "Projects";

  return new ImageResponse(
    (
      <OgCard
        kicker={kicker}
        title={project?.name ?? "Projects"}
        subtitle={clamp(project?.summary ?? "", 130)}
        path={`/projects/${slug}`}
        metric={project?.metrics[0]}
        footer={SITE.name}
      />
    ),
    { ...size, fonts: await loadOgFonts() },
  );
}
