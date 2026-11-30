import type { Experience } from "@/types/content";

/** Most recent first. Source: resume. */
export const EXPERIENCE: readonly Experience[] = [
  {
    role: "Web Developer Intern",
    organization: "Pitzer College",
    team: "Data, Systems and Integrations Department",
    location: "Claremont, CA",
    kind: "work",
    start: "2025-06",
    end: null,
    highlights: [
      "Built and shipped a React print-management widget used by 1,000+ students, surfacing real-time account balance, usage, and environmental-impact data.",
      "Engineered a fault-tolerant REST API layer with response validation and fallback states to prevent inaccurate account data from reaching users.",
      "Refactored monolithic UI logic into modular, prop-driven React components and implemented responsive light/dark theming with CSS custom properties.",
    ],
    links: [{ label: "Case study", href: "/projects/print-management-widget" }],
  },
  {
    role: "Co-Founder",
    organization: "Pitzer Connect (Tech Club)",
    location: "Claremont, CA",
    kind: "leadership",
    start: "2025-09",
    end: null,
    highlights: [
      "Co-founded Pitzer's first tech club, expanding access to technical learning and cross-disciplinary software collaboration.",
    ],
  },
  {
    role: "Vice President of Internal Affairs",
    organization: "Pitzer College Student Senate",
    location: "Claremont, CA",
    kind: "leadership",
    start: "2025-08",
    end: null,
    // Condensed from the user's own description (see beyond-engineering.ts).
    highlights: [
      "Help oversee internal operations, coordinate committees, administer student-body elections, and represent student interests in shared governance.",
    ],
  },
  {
    role: "Teaching Assistant",
    organization: "Pitzer College",
    team: "Intro to Computer Science (CS004) · Calculus I & II (MATH030, MATH031)",
    location: "Claremont, CA",
    kind: "teaching",
    start: "2025-01",
    end: null,
    highlights: [
      "Supported students in introductory Computer Science and Calculus through office hours, targeted review sessions, debugging guidance, and step-by-step problem solving.",
    ],
  },
  {
    role: "Research Assistant",
    organization: "Pitzer College",
    team: "Undergraduate Research",
    location: "Claremont, CA",
    kind: "research",
    start: "2025-06",
    end: "2025-08",
    highlights: [
      "Collaborated with a research team to design Python/NetworkX simulation pipelines for 15–200-node networks to study opinion dynamics across multiple graph topologies.",
      "Automated 500 simulations per configuration across network size, homophily, and interaction parameters, accelerating hypothesis testing for the research team.",
      "Developed reproducible NumPy/Pandas/Matplotlib workflows for data processing, aggregation, and visualization.",
    ],
    links: [
      { label: "Paper (arXiv)", href: "https://arxiv.org/abs/2606.15106" },
      { label: "Code", href: "https://github.com/yacquah/misperception-simulations" },
    ],
  },
];
