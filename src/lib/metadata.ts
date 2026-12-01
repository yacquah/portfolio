import type { Metadata } from "next";
import { PROFILE } from "@/content/profile";
import { SITE } from "@/lib/site";

export const DEFAULT_TITLE = `${PROFILE.name} · ${PROFILE.title}`;
/**
 * Search-result and link-preview text for pages without their own. The title
 * already carries the name, so this leads with school and majors (what
 * recruiters search alongside it). Kept under ~160 characters (see the test).
 */
export const DEFAULT_DESCRIPTION = `${PROFILE.headline} building full-stack, AI, and systems software. ${PROFILE.availability}.`;
export const DEFAULT_IMAGE_ALT = `${PROFILE.name}: ${PROFILE.roles.join(" • ")}`;

interface PageMetadataOptions {
  /** Page title without the site suffix; omit for the home page. */
  title?: string;
  description?: string;
  /** Path for the canonical URL, e.g. "/about". */
  path: string;
  type?: "website" | "article";
  /** Share-image route; defaults to the site-wide /opengraph-image. */
  image?: string;
}

/**
 * Complete metadata for one page. A page's `openGraph` replaces the layout's
 * rather than merging with it, so each page sets the full set here (site name,
 * URL, title, description). Images come from the opengraph-image file
 * conventions; X uses og:image via the large-image card.
 */
export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  type = "website",
  image = "/opengraph-image",
}: PageMetadataOptions): Metadata {
  const fullTitle = title ? `${title} · ${PROFILE.name}` : DEFAULT_TITLE;
  // Always explicit: a page's own openGraph object drops the layout's image,
  // and an explicit image here also overrides a segment's opengraph-image
  // file, so pages with their own image route pass it in (case studies).
  // Alt describes what the image shows: the site card, or the page's own card.
  const alt = image === "/opengraph-image" ? DEFAULT_IMAGE_ALT : (title ?? DEFAULT_IMAGE_ALT);
  const images = [{ url: image, width: 1200, height: 630, alt }];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE.name,
      locale: "en_US",
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}
