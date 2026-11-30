import { EDUCATION } from "@/content/education";
import { PROFILE } from "@/content/profile";
import { SITE } from "@/lib/site";

/**
 * schema.org Person data so search engines can connect the name to the site,
 * GitHub and LinkedIn. Built from the content files. `<` is escaped so content
 * can never close the script tag (Next.js JSON-LD guide).
 */
export function PersonJsonLd() {
  const school = EDUCATION[0]?.school;
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    alternateName: PROFILE.fullName,
    url: SITE.url,
    sameAs: [PROFILE.links.github, PROFILE.links.linkedin],
    ...(school ? { affiliation: { "@type": "CollegeOrUniversity", name: school } } : {}),
    knowsAbout: ["Software Engineering", "Full-Stack Development", "Artificial Intelligence", "Systems"],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
