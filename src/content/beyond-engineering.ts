import type { BeyondEngineeringEntry } from "@/types/content";

/**
 * "Beyond Engineering" section on /projects. Text is the user's own wording.
 * Add entries here; the presentation needs no changes. Don't add dates,
 * metrics, features or links the user hasn't provided. The spreadsheet entry
 * stays broad until they share implementation details.
 */
export const BEYOND_ENGINEERING = {
  title: "Beyond Engineering",
  description:
    "Outside my core software engineering projects, I enjoy exploring opportunities to improve everyday processes, lead collaborative initiatives, and apply technology in unconventional ways. These experiences reflect my interests beyond the classroom and traditional software development.",
  entries: [
    {
      id: "student-senate",
      title: "Student Senate",
      subtitle: "Vice President of Internal Affairs",
      organization: "Pitzer College",
      duration: "Aug 2025 – Present",
      category: "Leadership",
      icon: "landmark",
      description:
        "As Vice President of Internal Affairs of Pitzer College's Student Senate, I help oversee internal operations, coordinate committees, administer student-body elections, and represent student interests in shared governance. I also leverage my technical background to streamline administrative workflows, combining leadership, collaboration, and technology to better serve the campus community.",
      tags: ["Leadership", "Governance", "Operations", "Collaboration"],
    },
    {
      id: "spreadsheet-automation",
      title: "Spreadsheet Automation",
      subtitle: "Making everyday workflows more efficient",
      category: "Side Project",
      icon: "spreadsheet",
      description:
        "An initiative exploring how Google Sheets and Google Apps Script can transform repetitive, manual workflows into efficient, automated processes. I focus on automating data processing, calculations, and spreadsheet operations, reducing administrative overhead and creating more reliable, maintainable workflows without requiring complex software infrastructure.",
      tags: [
        "Google Sheets",
        "Google Apps Script",
        "Automation",
        "Workflow Optimization",
      ],
    },
  ] satisfies readonly BeyondEngineeringEntry[],
};
