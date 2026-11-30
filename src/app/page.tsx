import { GitHubActivity } from "@/components/github/GitHubActivity";
import { Hero } from "@/components/hero/Hero";
import { PersonJsonLd } from "@/components/seo/PersonJsonLd";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ path: "/" });

export default function Home() {
  return (
    <>
      <PersonJsonLd />
      <Hero />
      <GitHubActivity />
    </>
  );
}
