import type { Project } from "@/types/content";
import { pantryPlusPlanner } from "./pantry-plus-planner";
import { printCreditWidget } from "./print-credit-widget";
import { spampede } from "./spampede";

/**
 * Headliner projects, in display order. Sources: the resume, each repo's
 * README, and the user's own case-study notes. Anything inferred rather than
 * stated in a source must be marked TODO(user) and confirmed before launch.
 *
 * All three use the story-based case-study format: problem (with the objective
 * folded in), architecture diagram, up to four engineering stories with
 * collapsed deep dives, outcome, reflection. One file per project, so projects
 * can be edited independently.
 */
export const PROJECTS: readonly Project[] = [
  printCreditWidget,
  pantryPlusPlanner,
  spampede,
];
