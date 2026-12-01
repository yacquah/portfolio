/**
 * Profile data: the single source of truth for who the site is about.
 * Source: the user's resume (private copy in .claude/reference/).
 * Phone number and email are deliberately NOT stored here: they never appear
 * on the site (contact goes through the form).
 */
export const PROFILE = {
  /** Shown as the hero title and in page titles. */
  name: "Yaw Acquah",
  /** Full name, for structured data (SEO). */
  fullName: "Yaw Danquah Acquah",
  /** Used in the terminal prompt (`yacquah@dev:~$`) and the domain. */
  handle: "yacquah",
  /** Used in the browser-tab / search-result title. */
  title: "Software Engineer",
  /** One-line summary for search and link-preview descriptions. */
  headline: "Computer Science and Mathematics student at Pitzer College",
  /** Hero tagline, main role first. Rendered as "SWE • Full-Stack • AI • Systems". */
  roles: ["SWE", "Full-Stack", "AI", "Systems"],
  availability: "Open to SWE internships & volunteer projects",
  location: "Claremont, CA",
  /** Written by the user (final wording). One string per paragraph. */
  bio: [
    "I'm a Computer Science and Mathematics student at Pitzer College, passionate about solving complex problems and exploring the intersection of mathematics and technology. I enjoy building meaningful software that holds up under real-world use, from a print-management widget that over 1,000 students rely on to an offline-first iOS app and computational simulation pipelines for network research.",
    "My interests span software engineering, intelligent systems, and computational research. I build, research, experiment, and occasionally break things to better understand how they work. I'm driven by curiosity, continuous learning, and a desire to build reliable, scalable technology that solves real-world problems.",
    "Beyond building software, I believe in the power of collaboration and shared learning. I co-founded Pitzer Connect, Pitzer's first tech club, to make technology more accessible to students across disciplines, and I serve as a teaching assistant for introductory computer science and calculus.",
  ],
  links: {
    github: "https://github.com/yacquah",
    linkedin: "https://www.linkedin.com/in/yaw-acquah",
  },
} as const;
