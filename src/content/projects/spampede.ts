import type { Project } from "@/types/content";

/*
 * Provenance (verified in github.com/yacquah/spampede's history):
 *  - Course starter (first commit, Nov 30 2025): MVC classes, game-loop thread,
 *    single shown image, all 65 JUnit tests, and model methods left as
 *    `TODO HW #10.2A/B`. The BFS queue setup and random-move fallback were provided.
 *  - The user (Dec 2025): neighbor lookups, movement and spam logic, reversal,
 *    the BFS search loop, and getFirstCellInPath.
 *  - The user's later pass (Oct 2026, AI-assisted per the user): fixing the race
 *    between key presses and the game loop, double-buffered rendering, sound-clip
 *    cleanup, the Start-button fix, and moving the remaining tests to JUnit 5. The
 *    stress-test and sampled-paint numbers come from those commit messages.
 */
export const spampede: Project = {
  slug: "spampede",
  name: "Spampede",
  summary:
    "Snake-style Java Swing game with a breadth-first-search autopilot that re-plans the shortest path about 16 times per second.",
  subtitle:
    "A course game with a breadth-first-search autopilot, later hardened against the concurrency bugs that only show up under stress.",
  kind: "course",
  period: "Course: Nov–Dec 2025 · Revisited: Oct 2026",
  role: "Solo course project, with AI assistance in later iterations.",
  stack: ["Java", "Java Swing / Java2D", "JUnit 5"],
  metrics: [
    { value: "72 → 5", label: "game-overs in a 60-second stress test" },
    { value: "2,543 → 0", label: "half-drawn frames (about 300K paints sampled per run)" },
    { value: "65", label: "JUnit 5 tests" },
    { value: "~16/s", label: "BFS re-plans" },
  ],
  links: [{ label: "GitHub", href: "https://github.com/yacquah/spampede" }],
  // Real recording from the repo's README (docs/images/ai-mode-demo.gif),
  // cropped to the game board (window chrome and the SPAM-can logo removed)
  // and scaled 2× with nearest-neighbor so the grid stays sharp. Served as
  // video, encoded from that GIF (128 KB) with ffmpeg: H.264 MP4 (31 KB;
  // -preset veryslow -tune animation -crf 20 -pix_fmt yuv420p -movflags
  // +faststart) and VP9 WebM (21 KB; -crf 30 -b:v 0). Poster: frame 1, as
  // lossless WebP.
  media: {
    src: "/projects/spampede/ai-mode-board-poster.webp",
    video: {
      webm: "/projects/spampede/ai-mode-board.webm",
      mp4: "/projects/spampede/ai-mode-board.mp4",
    },
    alt: "Spampede in AI mode: the green snake steers itself around a walled 50 by 30 grid to each orange piece of spam, growing as it eats.",
    width: 1000,
    height: 600,
    caption:
      "AI mode, recorded from the real game and cropped to the board. The snake re-plans its route before every move.",
    windowTitle: "spampede — AI mode",
    // The real board is bright white; capped so it doesn't dominate the dark page.
    displayMaxWidth: 480,
  },
  caseStudy: {
    problem: [
      "Spampede started as a course assignment: a Snake-style game in Java Swing where the snake roams a walled 50 × 30 grid, eats spam, and grows. The course provided the starter code, and my job was to implement the game logic inside the model: neighbor lookups, movement, spam, reversal, and an AI mode that plays the game itself.",
      "That AI mode is the headline. Press `a`, and before every move the snake searches for the **shortest path to the nearest spam**, on a board that keeps changing underneath it as new spam appears and its own body moves.",
      "After the course, I came back to it and found bugs the tests never caught: rare false Game Overs, a corrupted snake, and frames that painted half-drawn. **The goal of that second pass was a game that stays correct under stress, with numbers to prove it.**",
    ],
    architecture: [
      "The game is split into Model–View–Controller classes. The controller owns input, sound, and a game-loop thread that calls `model.cycle()` every 30 ms; the model holds the board, the snake, the rules, and the BFS autopilot; the view draws each frame. Key presses arrive on a different thread, Swing's event thread, and **that split is where the hard bugs lived**.",
    ],
    architectureDiagram: {
      caption:
        "Two threads touch the game: Swing's event thread (key presses and painting) and the game-loop thread. Every state change goes through one lock on the controller, and finished frames are swapped in under a second lock on the image.",
      nodes: [
        { label: "Keyboard input", detail: "Swing's event thread" },
        {
          label: "SpampedeController",
          detail: "key handling · game loop every 30 ms · sound",
        },
        {
          label: "SpampedeModel",
          detail: "board, snake, rules · BFS autopilot",
          highlight: true,
        },
        { label: "SpampedeView", detail: "draws each frame into a back buffer" },
        { label: "Window (Swing panel)", detail: "paints the latest finished frame" },
      ],
      links: [
        { down: "key events" },
        { down: "cycle() under one lock" },
        { down: "updateGraphics()" },
        { down: "copy under the image lock" },
      ],
    },
    architectureDetails: [
      {
        title: "Timing",
        paragraphs: [
          "The loop sleeps 30 ms between cycles, and the snake moves every second cycle, so the autopilot re-plans about every 60 ms, roughly 16 times per second. The board is 50 × 30 cells of 10 pixels each.",
        ],
      },
      {
        title: "The second pass",
        paragraphs: [
          "Coming back after the course, I fixed the concurrency and rendering bugs below, closed sound clips after they finish playing, stopped the Start button from reviving a finished game, and moved the remaining tests to JUnit 5.",
        ],
      },
    ],
    stories: [
      {
        id: "bfs-autopilot",
        title: "A breadth-first-search autopilot",
        challenge:
          "In AI mode the snake picks its next move about 16 times per second, heading for the **nearest** spam while new spam appears and its own body shifts every step.",
        solution:
          "I wrote a **breadth-first search** from the snake's head over open cells. Each newly reached cell records a parent pointer; when the search dequeues a spam cell, I follow those pointers back to the cell next to the head, and that's the move.",
        takeaway:
          "The right algorithm makes the hard part simple: BFS finds the shortest path by construction.",
        skills: ["Java", "Breadth-first search", "Graph traversal"],
        deepDive: [
          {
            title: "Search and path reconstruction",
            paragraphs: [
              "Each move starts fresh: every cell's search state is cleared, and a FIFO queue begins at the head. Neighbors are expanded in a fixed order, skipping walls and body cells, and each cell is queued at most once. Because BFS explores outward in rings of increasing distance, the first spam it dequeues is the nearest one. If no spam is reachable, the snake moves to a random neighboring cell.",
            ],
            code: {
              caption:
                "My part of `getNextCellFromBFS` and `getFirstCellInPath` in SpampedeModel.java, condensed (comments trimmed, two checks merged), built on the course's starter code.",
              language: "java",
              source: `while (!cellsToSearch.isEmpty()) {
  BoardCell current = cellsToSearch.remove();
  if (current.isSpam()) {
    return this.getFirstCellInPath(current);
  }
  for (BoardCell nbr : this.getNeighbors(current)) {
    if (nbr.isOpen() && !nbr.alreadySearched()) {
      nbr.addToSearch();
      nbr.setParent(current);
      cellsToSearch.add(nbr);
    }
  }
}

// Walk the parent pointers back to the cell next to the head
private BoardCell getFirstCellInPath(BoardCell start) {
  BoardCell current = start;
  while (current.getParent() != null && !current.getParent().isHead()) {
    current = current.getParent();
  }
  return current;
}`,
            },
          },
          {
            title: "Known limitation",
            paragraphs: [
              "The autopilot is greedy: it always takes the shortest path to the nearest spam and doesn't plan around its own growing body, so a long snake can box itself in. The next step would be a safety check that only takes a path if the snake's tail is still reachable once it arrives.",
            ],
          },
        ],
      },
      {
        id: "race-condition",
        title: "A race between two threads",
        challenge:
          "The game loop ran `model.cycle()` on its own thread while key presses ran on Swing's event thread, with nothing preventing overlap. Pressing `r` mid-cycle could reverse the snake halfway through a move, leaving a **duplicated head, ghost body cells, or a false Game Over**.",
        solution:
          "I put every state change behind **one lock, the controller itself**: game cycles, key presses, new games, pause, and game over. The lock is released while the loop sleeps, so input waits at most one cycle.",
        takeaway:
          "Concurrency bugs hide in rare timings, so I tested at timings no person would hit.",
        skills: ["Java concurrency", "Synchronization", "Stress testing"],
        deepDive: [
          {
            title: "The stress test",
            paragraphs: [
              "To make the race reproducible, I ran AI mode for 60 seconds while pressing `r` and `a` about 400 times a second. The old code died **72 times** and left a corrupted snake; with the lock it died **5 times**, was never corrupted, and never deadlocked.",
            ],
            code: {
              caption:
                "The game loop from SpampedeController.java in the repo. `keyPressed`, `startNewGame`, `pause`, and `gameOver` take the same lock.",
              language: "java",
              source: `while (this.running) {
  try {
    Thread.sleep(Preferences.SLEEP_TIME); // sleep without holding the lock
    synchronized (this) {
      while (this.threadSuspended) {
        this.wait(); // releases the lock until notify() wakes it up
      }
      this.model.cycle(); // one update cycle, with key presses locked out
    }
  } catch (InterruptedException e) {
    // interrupted while sleeping or paused; go around the loop again
  }
}`,
            },
          },
          {
            title: "New Game in the middle of a cycle",
            paragraphs: [
              "The same race affected New Game: it could swap in a fresh model while the old game's cycle was still finishing, which could end the new game before it started. The model is now swapped and redrawn under the same lock, so a cycle of the old game can never finish against the new one.",
            ],
          },
        ],
      },
      {
        id: "double-buffering",
        title: "Never painting a half-drawn frame",
        challenge:
          "The game thread drew each frame straight into the image the window paints from, so a repaint on Swing's thread could catch a frame mid-draw. Sampling 20 seconds of paints at random moments, **2,543 of 291,001** showed a half-drawn frame.",
        solution:
          "Each frame is now drawn into a separate **back buffer**, then copied into the visible image in one step under that image's lock, and the panel paints under the same lock. Half-drawn frames dropped to **0 of 298,511**.",
        takeaway: "Two locks are safe when every thread takes them in the same order.",
        skills: ["Java2D", "Double buffering", "Deadlock avoidance"],
        deepDive: [
          {
            title: "Ruling out deadlock",
            paragraphs: [
              "A second lock creates a deadlock risk if two threads can take the locks in opposite orders. Here the order is fixed: the game thread already holds the controller's lock when it takes the image's lock to copy a frame, and the panel only ever takes the image's lock. No thread waits for the controller's lock while holding the image's, so a cycle of waiting can't form.",
            ],
            code: {
              caption:
                "From SpampedeView.java (game thread) and SpampedeImagePanel.java (Swing's paint thread) in the repo.",
              language: "java",
              source: `// SpampedeView: game thread, already holding the controller's lock
synchronized (this.image) {
  this.frontGraphics.drawImage(this.backImage, 0, 0, null);
}
this.panel.repaint();

// SpampedeImagePanel: Swing's paint thread
synchronized (this.image) {
  g.drawImage(this.image, 0, 0, this);
}`,
            },
          },
        ],
      },
    ],
    result: [
      "**A self-playing snake**: the BFS autopilot re-plans the shortest route to the nearest spam about 16 times per second.",
      "**No more corrupted games**: in a 60-second stress test, game-overs fell from 72 to 5 and corrupted states to zero.",
      "**Clean rendering**: half-drawn frames fell from 2,543 of 291,001 sampled paints to none, without deadlocks.",
      "**Every change checked** against the 65-test suite, now fully on JUnit 5.",
    ],
    reflection:
      "Spampede taught me the difference between code that passes its tests and code that holds up. The tests could all pass while the game still broke under pressure: the race only appeared when input and the game loop collided at the wrong moment, and the half-drawn frames were invisible until I sampled hundreds of thousands of paints. Revisiting it, I learned to make a bug reproducible first, fix it with the smallest rule that covers every path, like one lock and one lock order, and measure the result instead of trusting it. BFS was what the assignment asked for; the engineering was everything around it.",
  },
};
