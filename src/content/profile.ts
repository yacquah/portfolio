/**
 * Profile data: the single source of truth for who the site is about.
 * Task 5 extends this with bio, experience, skills and links from the resume.
 */
export const PROFILE = {
  /** Shown as the hero title and in page titles. */
  name: "Yaw Acquah",
  /** Used in the terminal prompt (`yacquah@dev:~$`) and the domain. */
  handle: "yacquah",
  /** Used in the browser-tab / search-result title. */
  title: "Software Engineer",
  /** Hero tagline, main role first. Rendered as "SWE • Full-Stack • AI • Systems". */
  roles: ["SWE", "Full-Stack", "AI", "Systems"],
  availability: "Open to SWE internships & volunteer projects",
} as const;
