import type { ComponentType } from "react";
import type { CaseStudyFigure as FigureData, FigureId } from "@/types/content";
import { FlowDiagram } from "./FlowDiagram";
import { ScreenshotFigure } from "./ScreenshotFigure";
import { SkeletonComparison } from "./figures/SkeletonComparison";
import { SvgChartMapping } from "./figures/SvgChartMapping";

/** Bespoke figures by id. `Record<FigureId, …>` makes TypeScript require every id. */
const FIGURES: Record<FigureId, ComponentType> = {
  "print-widget/skeleton-comparison": SkeletonComparison,
  "print-widget/svg-chart-mapping": SvgChartMapping,
};

export function CaseStudyFigure({ figure }: { figure: FigureData }) {
  switch (figure.type) {
    case "flow":
      return <FlowDiagram diagram={figure.diagram} />;
    case "image":
      return (
        <ScreenshotFigure
          media={figure.media}
          sizes="(min-width: 768px) 720px, 100vw"
        />
      );
    case "component": {
      const Figure = FIGURES[figure.id];
      return <Figure />;
    }
  }
}
