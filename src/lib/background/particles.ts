import { between, type Random } from "./random";

/** Small glowing copper/gold dots that drift slowly upward and twinkle. */

const AREA_PER_PARTICLE = 32_000; // px² of viewport per particle
const MIN_PARTICLES = 10;
const MAX_PARTICLES = 45;
const WRAP_MARGIN = 12;

/** Glow tints: [copper, gold] as "r, g, b". */
export const PARTICLE_TINTS = ["196, 127, 57", "188, 148, 73"] as const;

export interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number; // px/s
  vy: number; // px/s (negative = upward)
  phase: number;
  twinkle: number; // twinkle speed, radians/s
  tint: 0 | 1;
}

export function createParticles(
  width: number,
  height: number,
  random: Random = Math.random,
): Particle[] {
  const count = Math.round(
    Math.min(
      MAX_PARTICLES,
      Math.max(MIN_PARTICLES, (width * height) / AREA_PER_PARTICLE),
    ),
  );
  return Array.from({ length: count }, () => ({
    x: random() * width,
    y: random() * height,
    radius: between(0.8, 2.2, random),
    vx: between(-3, 3, random),
    vy: -between(3, 10, random),
    phase: random() * Math.PI * 2,
    twinkle: between(0.6, 1.8, random),
    tint: random() < 0.7 ? 0 : 1,
  }));
}

export function stepParticles(
  particles: Particle[],
  dt: number,
  width: number,
  height: number,
): void {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y < -WRAP_MARGIN) p.y = height + WRAP_MARGIN;
    if (p.x < -WRAP_MARGIN) p.x = width + WRAP_MARGIN;
    else if (p.x > width + WRAP_MARGIN) p.x = -WRAP_MARGIN;
  }
}

/** Pre-renders one soft glow so each frame is a cheap drawImage per particle. */
export function createGlowSprite(rgb: string, size = 64): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const center = size / 2;
  const gradient = ctx.createRadialGradient(
    center,
    center,
    0,
    center,
    center,
    center,
  );
  gradient.addColorStop(0, `rgba(${rgb}, 1)`);
  gradient.addColorStop(0.3, `rgba(${rgb}, 0.95)`);
  gradient.addColorStop(0.45, `rgba(${rgb}, 0.35)`);
  gradient.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: readonly Particle[],
  sprites: readonly [CanvasImageSource, CanvasImageSource],
  timeSeconds: number,
  width: number,
  height: number,
): void {
  ctx.clearRect(0, 0, width, height);
  for (const p of particles) {
    const size = p.radius * 7;
    ctx.globalAlpha =
      0.35 + 0.45 * (0.5 + 0.5 * Math.sin(timeSeconds * p.twinkle + p.phase));
    ctx.drawImage(sprites[p.tint], p.x - size / 2, p.y - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}
