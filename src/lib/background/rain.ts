import { between, type Random } from "./random";

/**
 * Falling-glyph rain. Each active column has a "drop": a bright head moving
 * down, followed by a fading trail. Glyphs stay fixed in their cells while the
 * brightness travels through them, so the whole canvas is redrawn from state
 * every step (no fade-overlay smudging).
 *
 * Some drops are "commands": they spell a shell command top-to-bottom
 * (e.g. `$ git push`) before trailing off into random glyphs.
 */

/** Weighted glyph pools: Latin, Greek (incl. archaic), math, code, digits. */
const GLYPH_POOLS: ReadonlyArray<{ weight: number; glyphs: readonly string[] }> =
  [
    {
      weight: 0.32,
      glyphs: [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"],
    },
    {
      // Greek letters that don't look like Latin ones, plus archaic
      // koppa (Ϙϙ), digamma (Ϝϝ) and sampi (Ϡϡ).
      weight: 0.2,
      glyphs: [..."ΓΔΘΛΞΠΣΦΨΩαβγδεζηθλμξπρσφχψωϘϙϜϝϠϡ"],
    },
    {
      weight: 0.14,
      glyphs: [..."∑∏∫∂∇√∞≈≠≤≥±×÷∀∃∈∉∧∨¬⊂∪∩∅ℝℕℤ"],
    },
    {
      // Code characters and terminal tokens (two-char tokens fit one column).
      weight: 0.24,
      glyphs: [
        ..."{}[]()<>/\\;:=+*&|!?#%_~@^`$",
        ">_",
        "~/",
        "./",
        "&&",
        "||",
        ">>",
        "=>",
        "->",
        "::",
        "--",
        "#!",
        "!=",
        "==",
      ],
    },
    { weight: 0.1, glyphs: [..."0123456789"] },
  ];
const TOTAL_WEIGHT = GLYPH_POOLS.reduce((sum, pool) => sum + pool.weight, 0);

const COMMANDS: readonly string[] = [
  "git push",
  "git commit",
  "npm run dev",
  "ls -la",
  "cd ~",
  "sudo !!",
  "grep -r",
  "chmod +x",
  "ssh",
  "make",
  "vim",
  "whoami",
  "tail -f",
  "docker ps",
  "python3",
  "kill -9",
  "curl -I",
  "npx tsc",
  "cargo run",
  "echo $?",
  "man",
  "exit",
];
const COMMAND_DROP_RATIO = 0.2;

/** Sample text that forces the font's Greek/math files to load (see Background). */
export const RAIN_FONT_SAMPLE = "Aa0 ΣΩαλπ ∑∫∂";

export const RAIN_FONT_SIZE = 15;
/** Seconds between rain steps (~15 fps): stepped motion, cheap to draw. */
export const RAIN_STEP_SECONDS = 1 / 15;

const LINE_HEIGHT = RAIN_FONT_SIZE * 1.25;
const COLUMN_WIDTH = RAIN_FONT_SIZE * 1.9;
const ACTIVE_COLUMN_RATIO = 0.7;
const MIN_TRAIL = 6;
const MAX_TRAIL = 22;
const MIN_SPEED = 0.35; // rows per step
const MAX_SPEED = 1;
const COMMAND_MAX_SPEED = 0.6;
const MUTATION_CHANCE = 0.05;

const GLYPH_COLOR = "#a3a3a3";
const HEAD_ALPHA = 0.24;
const TRAIL_ALPHA = 0.12;

interface Drop {
  x: number;
  /** Row of the head; fractional so drops can move slower than 1 row/step. */
  head: number;
  length: number;
  speed: number;
  /** Glyphs from the head (index 0) upward. */
  trail: string[];
  /** Command spelled top-to-bottom, or null for a random-glyph drop. */
  script: string | null;
  /** On-screen row where the command's first character is written. */
  scriptRow: number;
}

export interface RainState {
  drops: Drop[];
}

function pick(items: readonly string[], random: Random): string {
  return items[Math.floor(random() * items.length)] ?? "0";
}

function randomGlyph(random: Random): string {
  let roll = random() * TOTAL_WEIGHT;
  for (const pool of GLYPH_POOLS) {
    roll -= pool.weight;
    if (roll < 0) return pick(pool.glyphs, random);
  }
  return "0";
}

/**
 * Writes the glyph for `row` at the head. Glyphs stay in the cell they're
 * written to, so command drops write blanks except on the rows that spell the
 * command, which starts on a visible row (`scriptRow`). The finished command
 * then stays put and fades as the head moves on.
 */
function emitGlyph(drop: Drop, row: number, random: Random): void {
  const glyph =
    drop.script !== null
      ? (drop.script[row - drop.scriptRow] ?? " ")
      : randomGlyph(random);
  drop.trail.unshift(glyph);
  if (drop.trail.length > drop.length) drop.trail.length = drop.length;
}

function rowsFor(height: number): number {
  return Math.ceil(height / LINE_HEIGHT);
}

/**
 * @param scattered true: place the drop anywhere on screen (first frame).
 *                  false: start it above the top edge (respawn).
 */
function createDrop(
  x: number,
  rows: number,
  random: Random,
  scattered: boolean,
): Drop {
  const script =
    random() < COMMAND_DROP_RATIO ? `$ ${pick(COMMANDS, random)}` : null;
  // Command drops get longer trails and move slower, so each finished command
  // stays readable for a few seconds before fading out.
  const [minLength, maxLength] =
    script === null
      ? [MIN_TRAIL, MAX_TRAIL]
      : [script.length + 16, script.length + 26];
  const length = Math.round(between(minLength, maxLength, random));
  const maxSpeed = script === null ? MAX_SPEED : COMMAND_MAX_SPEED;
  const head = scattered
    ? between(-rows * 0.3, rows + length, random)
    : -between(0, rows * 0.6, random);

  // Start the command in the upper part of the screen so all of it fits below.
  const latestStart =
    script === null ? 0 : Math.max(1, Math.min(rows * 0.65, rows - script.length - 1));
  const drop: Drop = {
    x,
    head,
    length,
    speed: between(MIN_SPEED, maxSpeed, random),
    trail: [],
    script,
    scriptRow: Math.floor(between(1, latestStart, random)),
  };
  // Pre-fill the rows already on screen so the first frame isn't empty.
  const headRow = Math.floor(head);
  const visibleRows = Math.max(0, Math.min(length, headRow + 1));
  for (let i = 0; i < visibleRows; i++) {
    emitGlyph(drop, headRow - visibleRows + 1 + i, random);
  }
  return drop;
}

export function createRain(
  width: number,
  height: number,
  random: Random = Math.random,
): RainState {
  const rows = rowsFor(height);
  const columns = Math.max(1, Math.floor(width / COLUMN_WIDTH));
  const firstX = (width - (columns - 1) * COLUMN_WIDTH - RAIN_FONT_SIZE) / 2;
  const drops: Drop[] = [];
  for (let column = 0; column < columns; column++) {
    if (random() > ACTIVE_COLUMN_RATIO) continue;
    drops.push(createDrop(firstX + column * COLUMN_WIDTH, rows, random, true));
  }
  return { drops };
}

export function stepRain(
  state: RainState,
  height: number,
  random: Random = Math.random,
): void {
  const rows = rowsFor(height);
  state.drops.forEach((drop, index) => {
    const before = Math.floor(drop.head);
    drop.head += drop.speed;
    const advanced = Math.floor(drop.head) - before;
    for (let i = 1; i <= advanced; i++) emitGlyph(drop, before + i, random);

    // Flicker random glyphs, but never scramble a command mid-word.
    if (
      drop.script === null &&
      drop.trail.length > 0 &&
      random() < MUTATION_CHANCE
    ) {
      drop.trail[Math.floor(random() * drop.trail.length)] =
        randomGlyph(random);
    }

    if (Math.floor(drop.head) - drop.length > rows) {
      state.drops[index] = createDrop(drop.x, rows, random, false);
    }
  });
}

export function drawRain(
  ctx: CanvasRenderingContext2D,
  state: RainState,
  width: number,
  height: number,
  font: string,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.font = font;
  ctx.textBaseline = "top";
  ctx.fillStyle = GLYPH_COLOR;
  for (const drop of state.drops) {
    const headRow = Math.floor(drop.head);
    // Commands fade linearly (gentler) so they read as words.
    const fadeCurve = drop.script === null ? 1.5 : 1;
    drop.trail.forEach((glyph, k) => {
      const y = (headRow - k) * LINE_HEIGHT;
      if (y < -LINE_HEIGHT || y > height) return;
      ctx.globalAlpha =
        k === 0
          ? HEAD_ALPHA
          : TRAIL_ALPHA * (1 - k / drop.length) ** fadeCurve;
      ctx.fillText(glyph, drop.x, y);
    });
  }
  ctx.globalAlpha = 1;
}
