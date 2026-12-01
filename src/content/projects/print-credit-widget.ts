import type { Project } from "@/types/content";

export const printCreditWidget: Project = {
  slug: "print-management-widget",
  name: "Pitzer Print Credit Widget",
  summary:
    "A custom React widget in Pitzer College's student portal that shows students their print balance, usage, and environmental impact in one place.",
  subtitle:
    "Engineering a reliable campus printing experience within a constrained development environment.",
  kind: "work",
  organization: "Pitzer College",
  period: "Internship · Jun 2025 – Present",
  role: "Web Developer Intern on the Data, Systems and Integrations (DSI) team",
  stack: [
    "React 18",
    "JavaScript",
    "PaperCut REST API",
    "Pathify",
    "SVG",
    "Bootstrap",
    "CSS custom properties",
  ],
  metrics: [{ value: "1,000+", label: "students served" }],
  // Private school system: no code or live link. Screenshots are real and
  // were supplied by the user: the account shown is their own (approved to
  // publish as-is), and in portal.png the Instagram photos are blurred.
  // When replacing an image, use a new filename: the image optimizer and
  // CDNs cache by URL.
  links: [],
  media: {
    src: "/projects/print-widget/widget-card.png",
    alt: "The Pitzer Print Credit widget: current balance $21.10, 580 total pages printed, and an environmental-impact panel (7.0% of a tree, 0.07 trees consumed, 7.4 kg of CO2, 27,840 watt hours, 464 hours of a 60W bulb), above a Go to print page button.",
    // Cropped to the widget card (portal background removed, corners transparent).
    width: 411,
    height: 760,
    caption: "Live in the student portal, showing my own account.",
  },
  caseStudy: {
    problem: [
      "Pitzer's campus systems had grown up independently, so students, faculty, and staff moved between separate platforms for everyday services. Interning with the Data, Systems and Integrations (DSI) team, I was tasked with bridging those gaps. Based on our team's feedback, the college decided to build a **centralized student portal on Pathify**.",
      "I started by configuring prebuilt widgets, like a dining widget showing hall menus by meal period. Exploring the platform, I noticed a gap I knew firsthand as a student who prints on campus: **nothing covered printing**. There was no single place to check a balance, see printing activity, or find printing information.",
      "I brought the gap to the DSI team and proposed a dedicated print-management widget. With their approval and my supervisors' guidance, **I took ownership of designing and building it from scratch in React**. The goal: a trustworthy, accessible printing dashboard inside the portal students already use, built within Pathify's constraints and ready to grow with the backend.",
    ],
    problemFigure: {
      type: "image",
      media: {
        src: "/projects/print-widget/portal.png",
        alt: "Pitzer's student portal widgets page: McConnell Dining Hall menus, the Pitzer Print Credit widget, a campus map, an Instagram feed, and job listings.",
        width: 1483,
        height: 858,
        windowTitle: "student portal — widgets",
        caption:
          "The widget in the portal, next to the dining widget I configured. Instagram photos blurred for privacy.",
      },
    },
    architecture: [
      "The widget is a React 18 app inside Pathify's custom-widget environment, which loads plain script tags with React's UMD globals rather than a bundled build. It requests account data from **PaperCut** through a REST API integration, and **every response is validated before any component renders it**. Small, prop-driven components do the rendering.",
    ],
    architectureDiagram: {
      caption:
        "How a student's print data reaches the screen. Requests flow down; every PaperCut response passes validation in the integration layer before any component renders it.",
      nodes: [
        { label: "Student", detail: "opens the student portal" },
        { label: "Pathify Student Portal", detail: "loads the widget's scripts" },
        {
          label: "Print Credit Widget (React)",
          detail: "StatCard · EnvironmentalImpact · SkeletonBar",
          highlight: true,
        },
        {
          label: "REST API Integration",
          detail: "validates every response before render",
        },
        {
          label: "PaperCut Print Management System",
          detail: "balance, usage, and environmental data",
        },
      ],
      links: [
        { down: "uses" },
        { down: "loads" },
        { down: "request", up: "validated data" },
        { down: "request", up: "response" },
      ],
    },
    architectureDetails: [
      {
        title: "Components",
        paragraphs: [
          "`StatCard` shows one labeled value and renders a skeleton until it actually has data. `SkeletonBar` is the placeholder shape every loading state is built from. `BalanceChart` draws a balance-over-time chart in native SVG from any list of label-value pairs. `EnvironmentalImpact` presents the environmental-impact figures for a student's printing.",
        ],
      },
      {
        title: "Data flow",
        paragraphs: [
          "Components don't depend on the exact shape of PaperCut's responses. The integration layer validates a response and hands components plain values through props, which is what lets a future backend capability, such as balance history, plug in with minimal frontend changes.",
        ],
      },
      {
        title: "Styling",
        paragraphs: [
          "Layout uses Bootstrap utilities plus custom CSS. Colors are CSS custom properties, so one set of components serves both light and dark themes, and the layout adapts from phone to desktop widths.",
        ],
      },
    ],
    stories: [
      {
        id: "platform-constraints",
        title: "Engineering within platform constraints",
        challenge:
          "Pathify loads custom widgets through plain script tags with React 18's UMD globals: **no JSX, no ES modules, no npm packages, no bundler**, and one global scope shared by every script.",
        solution:
          "I wrote components with `React.createElement`, reached React through `window.React`, and registered each one globally so a centralized entry point could mount them. Small, single-purpose components kept React's architecture without its usual toolchain.",
        takeaway: "Good architecture shouldn't depend on having the latest tools.",
        skills: ["React", "JavaScript", "Component architecture"],
        deepDive: [
          {
            title: "React without JSX",
            paragraphs: [
              "Without a compiler, every element is a `React.createElement` call. Small, single-purpose components like `StatCard` and `SkeletonBar` kept those calls readable, and props and composition let me separate responsibilities without duplicating markup.",
            ],
            code: {
              caption: "Simplified sketch of the pattern, not the production source.",
              language: "js",
              source: `// No JSX, no imports: React comes from the page's UMD global.
const h = window.React.createElement;

function StatCard({ label, value }) {
  return h("div", { className: "stat-card" },
    h("span", { className: "stat-label" }, label),
    value == null
      ? h(window.SkeletonBar)       // no data yet: placeholder
      : h("strong", { className: "stat-value" }, value)
  );
}

window.StatCard = StatCard;         // registered globally for the entry point`,
            },
          },
          {
            title: "Load order without a module system",
            paragraphs: [
              "Without imports, a component only exists if its script has already loaded. Two deployment issues exposed the risk: a missing script reference for `EnvironmentalImpact`, and several `window.onload` assignments that silently overwrote one another.",
              "I fixed the script references and loading sequence so dependencies load before anything uses them, and identified the need for a single, centralized entry point in `main.js` so initialization happens in one predictable place. When the environment doesn't manage dependencies and initialization for you, **you have to manage them explicitly**.",
            ],
          },
        ],
      },
      {
        id: "math-visualization",
        title: "Applying mathematics to data visualization",
        challenge:
          "The design called for a balance-over-time chart, but libraries like Recharts and Chart.js weren't available without a package workflow. And PaperCut's user-summary endpoint returns **only a current snapshot**, not history.",
        solution:
          "I built the chart in **native SVG**, writing the scaling and coordinate math myself, and made it data-agnostic: it renders any series of label-value pairs. Until a history endpoint exists, it shows a skeleton, not invented data.",
        takeaway:
          "Design for future capabilities without pretending they already exist.",
        skills: ["SVG", "Applied mathematics", "Data visualization"],
        deepDive: [
          {
            title: "The math behind the chart",
            paragraphs: [
              "The chart derives its y-axis from the data: it finds the maximum, adds headroom so the line never touches the top, picks a readable tick interval, then maps every value to a pixel coordinate and joins the points into SVG line and area paths. This is where my math background turned directly into working code.",
            ],
            figure: { type: "component", id: "print-widget/svg-chart-mapping" },
          },
          {
            title: "Designing around a missing endpoint",
            paragraphs: [
              "`BalanceChart` takes an array of label-value pairs and doesn't care where they come from. When history isn't available, it shows a skeleton rather than generating artificial values.",
              "I documented balance history as a backend dependency, so a future history endpoint can plug in with minimal frontend changes. Today the chart component is built and waiting on that endpoint; it isn't a live production feature yet.",
            ],
          },
        ],
      },
      {
        id: "reliability",
        title: "Designing for reliability and data integrity",
        challenge:
          "An HTTP 200 didn't guarantee success: a response could still report an application-level failure, a processing fault, or parsing warnings. Early prototypes also showed mock balances that could pass for real ones.",
        solution:
          "I added **layered response validation**: critical failures show a clear error state, and parsing warnings are logged for troubleshooting. I removed all mock account data, and each component checks that it actually has a value before rendering it.",
        takeaway: "No information is better than misleading information.",
        skills: ["REST APIs", "Defensive programming", "Error handling"],
        deepDive: [
          {
            title: "Layered validation",
            paragraphs: [
              "Each response is checked in order: transport-level failures first, then the application-level operation status and processing faults, then parsing diagnostics. **A successful request is not necessarily a successful operation.**",
            ],
            figure: {
              type: "flow",
              diagram: {
                caption:
                  "Critical failures at either validation step show a user-friendly error state. Parsing warnings are diagnostics: logged for troubleshooting, not treated as failures.",
                nodes: [
                  { label: "API request", detail: "account data from PaperCut" },
                  {
                    label: "HTTP validation",
                    detail: "transport-level failures",
                    aside: { text: "fails → error state", tone: "error" },
                  },
                  {
                    label: "Application status & fault validation",
                    detail: "operation status, processing faults",
                    aside: { text: "fails → error state", tone: "error" },
                  },
                  {
                    label: "Response diagnostics",
                    detail: "parsing warnings",
                    aside: {
                      text: "warnings → logged, not treated as failures",
                      tone: "info",
                    },
                  },
                  {
                    label: "Valid data",
                    detail: "components render it",
                    highlight: true,
                  },
                ],
              },
            },
          },
          {
            title: "Guarding against updates after unmount",
            paragraphs: [
              "A cancellation guard in the `useEffect` cleanup stops a response that arrives after the widget unmounts from updating its state. It doesn't abort the HTTP request itself; it makes sure a late response can't write into a component that's gone.",
            ],
          },
          {
            title: "No mock data in production",
            paragraphs: [
              "I removed every hardcoded mock value from the production code and moved data-availability checks into the components themselves. Instead of trusting a single central loading flag, `StatCard` checks whether it actually received a value, and a missing value renders a skeleton, never a fabricated number. For a widget that shows personal balances, even briefly showing a wrong number would cost students' trust.",
            ],
          },
        ],
      },
      {
        id: "loading-experience",
        title: "Building a better loading experience",
        challenge:
          "The first version showed a spinner, then the whole dashboard appeared at once, shifting the layout as data arrived.",
        solution:
          "I replaced it with reusable skeleton components built on Bootstrap's `placeholder-glow` utilities. Each skeleton takes **the same space as the content it stands in for**, so real values replace placeholders in place, on any screen size and theme.",
        takeaway:
          "Loading states are part of the experience, not an interruption to it.",
        skills: ["UX", "Bootstrap", "Responsive design"],
        figure: { type: "component", id: "print-widget/skeleton-comparison" },
        deepDive: [
          {
            title: "One layout, two states",
            paragraphs: [
              "`SkeletonBar` is shared by every loading state, so the stat cards and the environmental-impact panel load the same way. Because skeletons and loaded content share one layout, there's a single layout to make responsive and to theme, not two.",
            ],
          },
        ],
      },
    ],
    result: [
      "**Centralized printing information**: balances, usage, and environmental impact in the portal students already use.",
      "**Shipped a custom React widget** to the student portal, from a need I identified and proposed.",
      "**Trustworthy account data**: validated responses, and no fabricated values when real data is missing.",
      "**A modular, extensible architecture**, ready for backend additions like balance history.",
    ],
    reflection:
      "This project changed what I think an engineer is responsible for. Making the widget work was the easy part; the real work was deciding how it should behave when data was missing, when an integration failed quietly, or when the platform took away my usual tools. It began with something I noticed as a student who prints on campus, not an assigned task, and it taught me to look for problems from the user's side. Because the widget shows people their own balances, **trust was the feature**. It also showed me how directly mathematical thinking carries into software engineering.",
  },
};
