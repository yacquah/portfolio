import type { Project } from "@/types/content";

/*
 * Sources: the resume, and the public repo github.com/yacquah/pantry_recipe_planner
 * (README, docs/decisions 001–012, docs/internal.md), read at commit b311369
 * (2026-12-02). Test counts were verified by counting @Test/@Suite/func test in
 * the repo's test files: 158 engine tests in 26 suites, 129 app tests, 13 UI
 * tests plus a launch test. (docs/internal.md says 128 app tests: 13cf9f9 added
 * one later. core/README's and the resume's "39 tests in 9 suites" are older.)
 */
export const pantryPlusPlanner: Project = {
  slug: "pantry-plus-planner",
  name: "Pantry+ Planner",
  summary:
    "Offline-first iOS app that tracks what's in the kitchen, what's about to expire, and what you can cook tonight.",
  subtitle:
    "An offline-first iOS app designed around data that's messy, missing, or never measured.",
  kind: "personal",
  // Build log: design and engine Aug, barcode capture Oct 31, corrections and redesign Dec 1–2.
  period: "Aug–Dec 2026",
  role: "Solo project: data model, shared engine, iOS app, and CLI. Built with AI-assisted development.",
  stack: [
    "Swift",
    "SwiftUI",
    "SQLite",
    "Swift Package Manager",
    "Swift Testing",
    "XCTest",
    "VisionKit",
  ],
  metrics: [
    { value: "158", label: "engine tests across 26 suites" },
    { value: "12", label: "written design decision records" },
    { value: "6", label: "versioned schema migrations" },
    { value: "0", label: "servers: offline-first" },
  ],
  links: [
    { label: "GitHub", href: "https://github.com/yacquah/pantry_recipe_planner" },
  ],
  // Real screenshots from the repo's docs/screenshots (the app follows the
  // phone's light or dark setting, but the repo only has light-mode shots),
  // composed side by side on black for the dark theme.
  media: {
    src: "/projects/pantry-plus-planner/app-screens-redesign.png",
    alt: "Three screens of the redesigned Pantry+ iOS app. Pantry: cards for what to use soon (1 past its date), what is running low (nothing), and what to cook tonight (3 of 4 ready), above a grid of items filtered by fridge, freezer, or cupboard, with '2 need a look' and basmati rice marked 'unknown'. Recipes: 3 of 4 ready, and one marked 'Can't tell: need 250 g, have unknown'. Add: scan a barcode or enter by hand, and recently added items with where each is kept.",
    width: 1354,
    height: 956,
    caption:
      "The redesigned tabs, from the repo's screenshots (light mode). Note what it refuses to guess: \"unknown\" and \"Can't tell.\"",
    windowTitle: "pantry+ — iOS app",
  },
  caseStudy: {
    problem: [
      "Food goes to waste when you can't see what you have or what's about to expire. I wanted an app that answers two questions offline: **what needs using soon, and what can I cook tonight?**",
      "First, I recorded my kitchen's real inventory: 11 items. The data was the problem. **None had an expiry date**, \"a Lipton box\" had no unit or quantity, and amounts arrived as \"half a bag.\" A barcode API says \"5 LB Bag,\" a recipe says \"2 cups,\" and the pantry holds 1.4 kg.",
      "So the real project was reconciliation: turn three incompatible descriptions of food into numbers the app can reason about, and **never present a guess as a fact**. A written spec, the schema, and the first decision records, with their rejected options, came before any application code.",
    ],
    architecture: [
      "Pantry+ is a SwiftUI app over one SQLite database on the phone. Untrusted input, typed or scanned, lands raw in a never-edited `raw_capture` table, then passes one normalization boundary into the canonical tables. The only network call, a barcode lookup, **proposes; the person decides**. Every rule lives in **PantryCore**, a headless Swift package that the app and a CLI both import, so they **can't give different answers**.",
    ],
    architectureDiagram: {
      caption:
        "One SQLite database on the device. Everything from normalization down to the answers lives in PantryCore, the headless package both interfaces import.",
      nodes: [
        {
          label: "Capture",
          detail: "app: scanned or typed · CLI: typed",
        },
        { label: "raw_capture", detail: "append-only payloads, never edited" },
        { label: "Normalization", detail: "the single boundary into the canonical store" },
        {
          label: "Canonical tables + event ledger",
          detail: "products, lots, and append-only movements",
        },
        {
          label: "Expiry chain · Recipe matcher",
          detail: "every answer carries its source and its exclusions",
          highlight: true,
        },
        {
          label: "iOS app · pantry CLI",
          detail: "two interfaces over the same PantryCore package",
        },
      ],
      links: [
        { down: "lands raw" },
        { down: "normalized" },
        { down: "stored" },
        { down: "answers" },
      ],
    },
    architectureDetails: [
      {
        title: "Where the logic lives",
        paragraphs: [
          "The expiry chain is a **SQL view**, because three consumers must agree exactly: the list, the notification job, and first-expired, first-out (FEFO) ordering when cooking. The matcher's verdict rules are **Swift pure functions**, because they have one consumer and encode policy that will keep changing. SQL fetches facts; Swift decides what they mean.",
          "A separate SQL query in the repo implements the same cook-tonight rules independently. Running both and comparing them is a genuine cross-check: they were written separately and agree.",
        ],
      },
      {
        title: "Barcode lookup: it proposes, the person decides",
        paragraphs: [
          "A barcode has several correct spellings: a cereal box prints 12 digits, iOS reads the same bars as 13, and other packaging carries 8 or 14. Each scan has its check digit verified and is normalized to **one key, normally the GTIN-13**, so a second scan of the same box isn't a stranger. The scan itself is kept exactly as read.",
          "Open Food Facts then proposes a name, brand, and size, and a review form shows exactly what will be stored. The size is read off the label, so \"18 oz (510 g)\" is 510 g, not the database's 510.29141625 g. A size that can't be read without guessing is refused, because **a wrong number that looks finished is worse than none**.",
          "A lookup ends one of three ways, because two would lie: found, not found (asking again won't help), or unreachable (offline, timed out, or a Wi-Fi login page posing as success). An unreachable scan still saves and waits as `pending`. Retrying those lookups is the one piece of v1 still to build.",
        ],
      },
      {
        title: "No server in v1, on purpose",
        paragraphs: [
          "Version 1 is one SQLite database on the device, with iCloud backup for data safety. The sync-ready pieces are in place anyway: client-minted, time-ordered UUIDv7 IDs, two retained timestamps, and an event ledger that doubles as the sync outbox. A phase-2 backend becomes a feature, not a rewrite, and it gets built against a real schema and real data instead of an imaginary client.",
        ],
      },
    ],
    stories: [
      {
        id: "unknown-is-a-value",
        title: "Unknown is a value, not a zero",
        challenge:
          "None of my 11 items had an expiry date. The usual fix writes a default date, but an invented date looks identical to a real one, and **an app that makes people throw out good food causes the waste it exists to prevent**.",
        solution:
          "Missing data stays NULL. Estimates are derived when read and shown with their source, and **unknowns stay in view**: a \"2 need a look\" count, a \"Can't tell\" verdict, never a confident wrong answer.",
        takeaway: "A plausible wrong number is worse than an honest \"I don't know.\"",
        skills: ["Data modeling", "SQLite", "Defensive design"],
        deepDive: [
          {
            title: "The expiry resolution chain",
            paragraphs: [
              "Expiry is consulted in order, and every result carries where it came from. Shelf life depends on state (sealed, opened, frozen, cooked), because most real waste starts at the open date, not the label date.",
            ],
            figure: {
              type: "flow",
              diagram: {
                caption:
                  "The first rule that applies wins, and its source travels with the date. Only a real label date is ever written to the database; everything else is derived when read.",
                nodes: [
                  { label: "Label date", detail: "entered by the user · source: label" },
                  {
                    label: "Open date + opened shelf life",
                    detail: "source: derived_opened",
                  },
                  {
                    label: "Capture date + sealed shelf life",
                    detail: "source: derived_sealed",
                  },
                  {
                    label: "Ambient-stable food",
                    detail: "honey, rice · source: not_applicable",
                  },
                  {
                    label: "UNKNOWN",
                    detail: "perishable, no date, no basis to estimate",
                    aside: {
                      text: "becomes a one-time \"needs a date\" task, never an alert",
                      tone: "info",
                    },
                  },
                ],
              },
            },
          },
          {
            title: "Not applicable is not unknown",
            paragraphs: [
              "Three shelf-life classes changed the picture: for ambient-stable food like honey, a missing date means nothing, because expiry doesn't apply. Applied to my data, **\"zero of 11 items have a date\" became \"about one item actually needs one.\"** The feature had been defined too broadly; it was never starved of data.",
              "Alerts follow the same honesty. Use-by dates (safety) alert early; best-before dates (quality) never say \"expired.\" Erring early on a quality date is how an app starts generating waste.",
            ],
          },
          {
            title: "Refusals in the UI",
            paragraphs: [
              "A quantity bar renders **nothing**, not an empty bar, when the amount is unknown, because an empty bar states a measurement nobody took. An ingredient reads \"have unknown,\" never \"have 0.\" Missing fields are stored as NULL, never as a literal string and never as 0.",
              "The December redesign cut each summary card to a headline and its items, so the line saying what a card left out is gone. The unknowns moved, not disappeared: a count under the pantry's cards covers every item the app couldn't place, and every recipe tile carries its own verdict. A \"Can't tell\" recipe can't be recorded as cooked.",
            ],
          },
        ],
      },
      {
        id: "count-and-mass",
        title: "Bridging counts and grams without lying",
        challenge:
          "Recipes and pantries speak different languages. A recipe wants 200 g of onion; the kitchen has 2 onions. **Piece weight isn't a constant** like density: a real onion ranges from 70 to 300 g.",
        solution:
          "Each product has one base unit, chosen by how it's stored. The count-to-mass bridge exists **only at match time**, never in the ledger, so stored data stays exact. Answers crossing it are four-state: yes, no, probably (check), or can't tell.",
        takeaway: "Don't resolve uncertainty the user can resolve by looking.",
        skills: ["Domain modeling", "Swift", "Algorithms"],
        deepDive: [
          {
            title: "Why not track both count and mass?",
            paragraphs: [
              "ERP systems store both (\"catch weight\") because money depends on it. Here it would double the capture burden on every item and violate the one-base-unit rule. Cooking with one onion appends −1 count; grams never touch the write path, and all approximation stays in the comparison step.",
            ],
          },
          {
            title: "Where a piece weight comes from",
            paragraphs: [
              "A resolution chain, in order: measured on this lot, then this user's own measurement history, then a small curated table, then (a documented slot, not built) a vendored public-domain dataset, and finally UNKNOWN. **Where a number comes from is a two-way door; the shape of the value is a one-way door**, so the design effort went into the shape.",
              "The error costs are asymmetric: a false \"no\" quietly kills the feature, because you cook something else and the onions rot anyway. A requirement that converts to a fraction of a piece rounds up to a whole one, and never down to zero.",
            ],
          },
        ],
      },
      {
        id: "event-ledger",
        title: "A ledger instead of a quantity column",
        challenge:
          "Decrementing a quantity column makes cooking with 340 g of tomato paste and throwing out 340 g of moldy paste **byte-identical writes**, so \"am I wasting less, and why?\" becomes unanswerable.",
        solution:
          "Every movement is an **appended, immutable event** with a signed amount, a reason (cook, eat, waste, recount), and how precisely it's known. Quantity is derived, and cooking draws from the lot expiring first (FEFO).",
        takeaway: "If an app exists to reduce waste, it has to record why food left.",
        skills: ["Event sourcing", "SQL", "Inventory logic"],
        deepDive: [
          {
            title: "The event row",
            paragraphs: [
              "One mechanism, several meanings: the reason code carries the difference rather than a table per event type. Waste requires a sub-reason, because each points at a different fix: `expired` indicts the app's forecasting, `spoiled` indicts storage, `disliked` indicts purchasing.",
            ],
            code: {
              caption:
                "Event fields as specified in decision record 003, abridged (TRANSFER was added by record 007).",
              language: "text",
              source: `pantry_event
  lot_id            which physical package (expiry lives on the lot)
  delta_base_unit   signed: +2270, -360
  reason            CAPTURE | COOK | CONSUME | WASTE | ADJUSTMENT | TRANSFER
  waste_reason      expired | spoiled | freezer_burn | disliked | accident
  precision         measured | derived | estimated
  occurred_at       when the person acted
  device_id         for merging edits from two devices later`,
            },
          },
          {
            title: "Recounts replace, they don't add",
            paragraphs: [
              "A recount observes reality, and reality already contains everything before it. So the balance is **the observed value at the last recount plus only the deltas after it**. Earlier events stay in the ledger for waste analysis but are reported as superseded, never silently dropped.",
              "Opening one can from a pack of ten splits the lot, because an opened can of tomato paste has about a week and the sealed ones about two years. The split is a pair of transfer events that sum to zero, so quantity is always the sum of a lot's events.",
            ],
          },
          {
            title: "Correcting a fact is not recording an event",
            paragraphs: [
              "Almost everything saved can be put right from the item's page, under one rule: a fact recorded wrongly (a name, a label date, how it keeps) is **corrected in place**, and something that happened to food is **appended**. A test asserts that no correction edits or deletes a ledger row.",
              "A missing unit can be filled in but never changed. Ledger amounts carry no unit of their own, so switching grams to milliliters would convert nothing: 500 g of rice would silently become 500 ml.",
            ],
          },
        ],
      },
      {
        id: "schema-migrations",
        title: "Changing the schema on a phone without corrupting it",
        challenge:
          "The database lives on a phone I can't rebuild by hand. A half-applied migration, or code reading an older schema, produces **plausible wrong answers rather than errors**.",
        solution:
          "Numbered migrations ship inside PantryCore. **Each migration and its version bump share one transaction**, re-running is a no-op, and a database newer than the build is refused rather than opened.",
        takeaway: "History is the truth; current state is derived.",
        skills: ["SQLite", "Transactions", "Testing"],
        deepDive: [
          {
            title: "Four properties, each pinned by a test",
            paragraphs: [
              "A failed step rolls back entirely. Re-running applies nothing, which lets the app migrate on every launch without deciding whether it should. A newer database is refused, because guessing what a later version changed corrupts data. And versions run 1 to latest with no gaps or duplicates.",
              "Every command except `migrate` refuses an out-of-date schema. The development database is built through the same migration code as the one on a phone, so the two can't drift.",
            ],
          },
          {
            title: "A migration that fills in data: where food is kept",
            paragraphs: [
              "Migration 006 gave every lot a place (fridge, freezer, or cupboard) and sorted the food already there. Its rule is **a snapshot in SQL, not a call into Swift**, so later code changes can't alter what an already-run migration meant. For a new item, the form asks where it's going with a recommendation preselected, and says when that recommendation is only a fallback.",
              "The freezer and the frozen state are one fact, because freezing changes the shelf life. They're always written together, so food in the freezer can't carry a fridge date.",
            ],
          },
          {
            title: "How the tests are split",
            paragraphs: [
              // About half: 79 of the 158 open a throwaway database.
              "158 engine tests in 26 suites check the rules in milliseconds, about half with no database at all. 129 app tests cover the store's write paths, the double-scan guard, and the wording on each screen. 13 UI tests cover tab wiring, the long-press menu, filtering by place, and correcting an item. None touch the network: the lookup tests replay recorded Open Food Facts responses.",
              "The engine tests began as a hand-rolled runner, because the Swift test frameworks ship inside Xcode and it wasn't installed yet. Porting them to Swift Testing removed the one flaw that setup couldn't detect: **an assertion behind a branch that never ran counted as passing.**",
            ],
          },
        ],
      },
    ],
    result: [
      "**A closed loop, offline-first**: scan or type food in, get reminded, see what's cookable, and record cooking, eating, or wasting it.",
      "**Every rule pinned by tests**: 158 engine tests in 26 suites, plus 129 app and 13 UI tests.",
      // Records 001–008 are dated before the engine; 009–012 followed it. Don't claim all 12 came first.
      "**Decisions written down**: a spec and 12 decision records, each with the options I rejected.",
      "**Honest about what's left**: scans saved offline don't retry their lookup yet.",
    ],
    // Reflection drafted from the repo's docs; wording approved by the user.
    reflection:
      "Pantry+ taught me that the hardest part of software is often deciding what the data is allowed to say. Writing decision records before the code forced me to argue with myself, including against tempting shortcuts like default expiry dates. It also changed how I think about failure: an error is visible, but a plausible wrong number gets trusted. And building for my own kitchen kept me honest, because I'd be the one throwing away food if the app guessed wrong.",
  },
};
