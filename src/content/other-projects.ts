import type { OtherProject } from "@/types/content";

/**
 * "More projects": one-liners below the headliners on /projects. Chosen and
 * approved by the user. Descriptions are drawn from each repo's README; stacks
 * were checked against each repo's imports/config.
 * Pending the user's details: Student Senate treasurer Google Sheets automation.
 */
export const OTHER_PROJECTS: readonly OtherProject[] = [
  {
    name: "Bounded Wythoff",
    label: "Research · team",
    description:
      "Research on Bounded Wythoff, an unsolved three-pile game Fraenkel posed in 2004: Python solvers cross-checked by an independent implementation, plus a renormalization write-up.",
    stack: ["Python", "NumPy", "Numba", "Matplotlib"],
    links: [
      { label: "GitHub", href: "https://github.com/yacquah/combinatorial_games_26" },
    ],
  },
  {
    name: "Misperception simulations",
    label: "Research · paper code",
    description:
      "Python/NetworkX simulations measuring misperception against homophily on path, cycle, and complete graphs, with interactive plots that reveal the coloring behind each point.",
    stack: ["Python", "NetworkX", "pandas", "NumPy", "Matplotlib"],
    links: [
      { label: "GitHub", href: "https://github.com/yacquah/misperception-simulations" },
      { label: "Paper", href: "https://arxiv.org/abs/2606.15106" },
    ],
  },
  {
    name: "SVD image compression",
    label: "Course project · linear algebra",
    description:
      "Linear algebra project that compresses images with rank-k SVD approximations and shows how a few singular components capture most of the structure.",
    stack: ["Python", "NumPy", "Matplotlib"],
    links: [
      { label: "GitHub", href: "https://github.com/yacquah/svd-image-compression" },
    ],
  },
];
