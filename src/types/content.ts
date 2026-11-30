/** Shared types for everything in src/content/. */

/** Year and month, e.g. "2025-06". */
export type YearMonth = `${number}-${string}`;

export interface Link {
  label: string;
  href: string;
}

export interface Experience {
  role: string;
  organization: string;
  /** Department or team inside the organization. */
  team?: string;
  location: string;
  kind: "work" | "research" | "leadership" | "teaching";
  start: YearMonth;
  /** null = ongoing ("Present"). */
  end: YearMonth | null;
  highlights: readonly string[];
  links?: readonly Link[];
}

export interface Education {
  school: string;
  location: string;
  degree: string;
  start: YearMonth;
  /** Expected graduation. */
  end: YearMonth;
  gpa?: string;
  courses: readonly string[];
  teaching: readonly string[];
}

export type SkillTier = "production" | "comfortable" | "exploring" | "ai-tools";

export interface SkillGroup {
  tier: SkillTier;
  label: string;
  description: string;
  skills: readonly string[];
}

export interface ProjectMetric {
  /** The number, e.g. "1,000+". */
  value: string;
  label: string;
}

/* ---------------------------------------------------------------------------
 * Case studies
 *
 * Text fields support two inline marks, rendered by <RichText>:
 *   **bold** for selective emphasis, `code` for identifiers.
 * ------------------------------------------------------------------------ */

/** One step in a vertical flow diagram (architecture, data flow). */
export interface FlowNode {
  label: string;
  detail?: string;
  /** Emphasize this step, e.g. the part the user built. */
  highlight?: boolean;
  /** A note branching off this step, e.g. "fails → error state". */
  aside?: { text: string; tone: "error" | "info" | "success" };
}

/** Labels for the connector between two consecutive nodes. */
export interface FlowLink {
  /** Request direction (downward). */
  down?: string;
  /** Response direction (upward). */
  up?: string;
}

export interface FlowDiagram {
  /** Shown as the figure caption; should explain the flow on its own. */
  caption: string;
  nodes: readonly FlowNode[];
  /** links[i] connects nodes[i] and nodes[i + 1]. */
  links?: readonly FlowLink[];
}

/**
 * Bespoke figures implemented as components (registry:
 * src/components/case-study/figures). Content refers to them by id, which
 * keeps presentation code out of the content files.
 */
export type FigureId =
  | "print-widget/skeleton-comparison"
  | "print-widget/svg-chart-mapping";

export type CaseStudyFigure =
  | { type: "flow"; diagram: FlowDiagram }
  | { type: "component"; id: FigureId }
  /** A real screenshot. Never a fabricated production image. */
  | { type: "image"; media: ProjectMedia };

export interface CodeSample {
  /** Should say whether it's real source or a simplified sketch. */
  caption: string;
  language: string;
  source: string;
}

/** A section inside a collapsed "deep dive" (details for technical readers). */
export interface DeepDiveSection {
  title: string;
  paragraphs: readonly string[];
  figure?: CaseStudyFigure;
  code?: CodeSample;
}

/** One engineering story: visible summary plus an optional collapsed deep dive. */
export interface EngineeringStory {
  id: string;
  title: string;
  /** Visible. Keep each story's visible text to roughly 60–100 words. */
  challenge: string;
  solution: string;
  takeaway?: string;
  skills?: readonly string[];
  /** Shown with the story by default. */
  figure?: CaseStudyFigure;
  /** Collapsed by default. */
  deepDive?: readonly DeepDiveSection[];
}

export interface CaseStudy {
  /** Short paragraphs. May fold in the project's objective. */
  problem: readonly string[];
  /** Optional figure after the problem, e.g. the product in context. */
  problemFigure?: CaseStudyFigure;
  /** Visible architecture summary. */
  architecture: readonly string[];
  architectureDiagram?: FlowDiagram;
  /** Collapsed "Explore the architecture" content. */
  architectureDetails?: readonly DeepDiveSection[];
  /** Multiple engineering stories (preferred). */
  stories?: readonly EngineeringStory[];
  /** Legacy single challenge, used when `stories` is absent. */
  challenge?: {
    title: string;
    body: readonly string[];
  };
  /** Outcome statements; the primary metric (metrics[0]) leads the section. */
  result: readonly string[];
  /** One closing paragraph. */
  reflection?: string;
}

/** A smaller project shown as a one-liner in "More projects". */
export interface OtherProject {
  name: string;
  /** Short context label, e.g. "Research · team". */
  label: string;
  /** One line. */
  description: string;
  stack: readonly string[];
  links: readonly Link[];
}

/** Icon keys for "Beyond Engineering" cards (mapped to lucide icons in the component). */
export type BeyondIcon = "landmark" | "users" | "spreadsheet" | "workflow";

/**
 * A concise "Beyond Engineering" entry: leadership, experiments, side
 * projects. Shown as a card; no case-study page. Optional fields render only
 * when present.
 */
export interface BeyondEngineeringEntry {
  id: string;
  title: string;
  /** Role or one-line framing. */
  subtitle: string;
  /** e.g. "Leadership", "Side Project". */
  category: string;
  description: string;
  /** Skills shown on the card. */
  tags: readonly string[];
  icon?: BeyondIcon;
  organization?: string;
  /** Display string, e.g. "Aug 2025 – Present". */
  duration?: string;
  technologies?: readonly string[];
  link?: Link;
  /** GitHub repository URL. */
  repo?: string;
  image?: ProjectMedia;
  /** Longer detail, collapsed by default. */
  details?: string;
}

/** A short silent loop, served as video instead of a far larger animated GIF. */
export interface ProjectVideo {
  /** H.264 MP4: plays in every browser, so it's the required fallback. */
  mp4: string;
  /** Smaller VP9 WebM, preferred where supported. */
  webm?: string;
}

export interface ProjectMedia {
  /** The image; with `video`, the poster (shown before playback and to reduced-motion visitors). */
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** Show a muted looping video (with a pause button) instead of the still image. */
  video?: ProjectVideo;
  /**
   * Show the image inside a terminal-style window with this title (good for
   * wide, full-page screenshots). Without it, the image itself gets the
   * copper ring and glow (good for already-cropped cards like a widget).
   */
  windowTitle?: string;
  /** Serve as-is, skipping the image optimizer (defaults to true for animated GIFs). */
  unoptimized?: boolean;
  /**
   * Cap the displayed width in CSS px (centered), e.g. for bright, busy
   * images that would otherwise dominate the dark page at full column width.
   */
  displayMaxWidth?: number;
}

export interface Project {
  /** URL segment: /projects/<slug>. */
  slug: string;
  name: string;
  /** One-line summary for cards, the CLI, and page metadata. */
  summary: string;
  /** Optional one-sentence framing shown under the title. */
  subtitle?: string;
  kind: "personal" | "work" | "course";
  organization?: string;
  /** Display string, e.g. "Internship · Jun 2025 – Present". */
  period?: string;
  role: string;
  stack: readonly string[];
  /** metrics[0] is the primary impact metric. */
  metrics: readonly ProjectMetric[];
  /** Repo or live links. Empty for private work. */
  links: readonly Link[];
  /** Real screenshot only. Never a fabricated production image. */
  media?: ProjectMedia;
  caseStudy: CaseStudy;
}
