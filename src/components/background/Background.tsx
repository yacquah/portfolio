"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import {
  PARTICLE_TINTS,
  createGlowSprite,
  createParticles,
  drawParticles,
  stepParticles,
  type Particle,
} from "@/lib/background/particles";
import {
  RAIN_FONT_SAMPLE,
  RAIN_FONT_SIZE,
  RAIN_STEP_SECONDS,
  createRain,
  drawRain,
  stepRain,
  type RainState,
} from "@/lib/background/rain";

const MAX_PIXEL_RATIO = 2;
/** Caps the time step after long frames (e.g. a stalled tab) so nothing jumps. */
const MAX_FRAME_SECONDS = 0.1;

/** JetBrains Mono covers Latin, Greek and most math symbols; the rest fall back. */
function rainFont(): string {
  const mono = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-jetbrains-mono")
    .trim();
  return `${RAIN_FONT_SIZE}px ${mono || "monospace"}, monospace`;
}

function sizeCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pixelRatio: number,
): void {
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  // Resizing resets the context, so the scale is re-applied every time.
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

/**
 * Fixed full-viewport backdrop: falling glyphs plus glowing particles.
 * Static for visitors who prefer reduced motion; paused while the tab is hidden.
 */
export function Background() {
  const rainRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion() === true;

  useEffect(() => {
    const rainCanvas = rainRef.current;
    const particleCanvas = particlesRef.current;
    const rainCtx = rainCanvas?.getContext("2d");
    const particleCtx = particleCanvas?.getContext("2d");
    if (!rainCanvas || !particleCanvas || !rainCtx || !particleCtx) return;

    const sprites = [
      createGlowSprite(PARTICLE_TINTS[0]),
      createGlowSprite(PARTICLE_TINTS[1]),
    ] as const;
    let font = rainFont();
    let width = 0;
    let height = 0;
    let rain: RainState = { drops: [] };
    let particles: Particle[] = [];
    let frameId = 0;
    let lastTime = 0;
    let rainElapsed = 0;
    let disposed = false;

    const drawAll = (timeSeconds: number) => {
      drawRain(rainCtx, rain, width, height, font);
      drawParticles(particleCtx, particles, sprites, timeSeconds, width, height);
    };

    const resize = () => {
      const nextWidth = rainCanvas.clientWidth;
      const nextHeight = rainCanvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      sizeCanvas(rainCanvas, rainCtx, nextWidth, nextHeight, pixelRatio);
      sizeCanvas(particleCanvas, particleCtx, nextWidth, nextHeight, pixelRatio);
      // Rebuild only when the width changes: mobile browsers resize the height
      // constantly as the URL bar shows and hides.
      if (nextWidth !== width) {
        rain = createRain(nextWidth, nextHeight);
        particles = createParticles(nextWidth, nextHeight);
      }
      width = nextWidth;
      height = nextHeight;
      drawAll(lastTime / 1000);
    };

    const tick = (time: number) => {
      const dt = lastTime
        ? Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS)
        : 0;
      lastTime = time;

      rainElapsed += dt;
      if (rainElapsed >= RAIN_STEP_SECONDS) {
        rainElapsed %= RAIN_STEP_SECONDS;
        stepRain(rain, height);
        drawRain(rainCtx, rain, width, height, font);
      }
      stepParticles(particles, dt, width, height);
      drawParticles(particleCtx, particles, sprites, time / 1000, width, height);

      frameId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduceMotion || frameId || document.hidden) return;
      lastTime = 0;
      frameId = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };
    const onVisibilityChange = () => (document.hidden ? stop() : start());

    const observer = new ResizeObserver(resize);
    observer.observe(rainCanvas);
    document.addEventListener("visibilitychange", onVisibilityChange);
    start();

    // A canvas doesn't reliably trigger web-font downloads, and only the Latin
    // file is preloaded. Load the Greek/math files explicitly, then redraw so
    // the first frame isn't stuck on a fallback font.
    void Promise.all([
      document.fonts.load(font, RAIN_FONT_SAMPLE),
      document.fonts.ready,
    ])
      .catch(() => undefined)
      .then(() => {
        if (disposed) return;
        font = rainFont();
        drawAll(lastTime / 1000);
      });

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduceMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={rainRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={particlesRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
