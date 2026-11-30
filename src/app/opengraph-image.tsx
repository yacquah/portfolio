import { ImageResponse } from "next/og";
import { PROFILE } from "@/content/profile";
import { DEFAULT_IMAGE_ALT } from "@/lib/metadata";
import { OG_SIZE, OgCard, loadOgFonts } from "@/lib/og/card";
import { SITE } from "@/lib/site";

export const alt = DEFAULT_IMAGE_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Site-wide link preview (generated at build time). */
export default async function Image() {
  return new ImageResponse(
    (
      <OgCard
        kicker={PROFILE.roles.join(" • ")}
        title={PROFILE.name}
        titlePeriod
        subtitle={PROFILE.availability}
        footer={SITE.name}
      />
    ),
    { ...size, fonts: await loadOgFonts() },
  );
}
