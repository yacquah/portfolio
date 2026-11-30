import type { Education } from "@/types/content";

/** Source: resume. GPA shown by choice. */
export const EDUCATION: readonly Education[] = [
  {
    school: "Pitzer College",
    location: "Claremont, CA",
    degree: "Bachelor of Computer Science and Mathematics (combined)",
    start: "2024-08",
    end: "2028-05",
    gpa: "3.7 / 4.0",
    courses: [
      "Data Structures and Program Development in C++",
      "Algorithms",
      "Computer Systems",
      "Discrete Mathematics",
      "Abstract Algebra",
      "Linear Algebra",
      "Computability and Logic",
      "Probability",
      "Differential Equations / Modeling",
      "Principles of Economic Analysis",
      "Data Analysis of Life Sciences",
    ],
    // TA roles now live in experience.ts (kind "teaching"), shown under
    // "Leadership & Teaching" on the About page, so they aren't listed twice.
    teaching: [],
  },
];
