import type { SkillGroup } from "@/types/content";

/**
 * Grouped by depth, not percentage bars (the user's choice). "Production"
 * means shipped to users or used in finished, tested work on the resume.
 */
export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    tier: "production",
    label: "Production",
    description: "Shipped to real users or used in finished, tested projects.",
    skills: [
      "JavaScript",
      "React",
      "Python",
      "Java",
      "Java Swing",
      "Swift / SwiftUI",
      "SQL",
      "SQLite",
      "Git / GitHub",
    ],
  },
  {
    tier: "comfortable",
    label: "Comfortable",
    description: "Used regularly in coursework, research, and projects.",
    skills: [
      "C++",
      "C",
      "MySQL",
      "pandas",
      "NumPy",
      "NetworkX",
      "Matplotlib",
      "JUnit",
      "Unix / Linux",
      "Bash",
      "GDB",
      "GCC",
      "Xcode",
      "Postman",
      "CSS",
    ],
  },
  {
    tier: "exploring",
    label: "Exploring",
    description: "Learning now.",
    skills: ["scikit-learn", "x86-64 Assembly"],
  },
  {
    tier: "ai-tools",
    label: "AI Tools",
    description: "Part of the daily workflow.",
    skills: ["Claude Code", "Codex"],
  },
];
