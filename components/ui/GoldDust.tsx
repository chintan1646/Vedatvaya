"use client";

import { useEffect, useRef } from "react";
import { createRng } from "@/lib/random";
import { prefersReducedMotion } from "@/lib/device";

/** Drawing at 30 fps and 1x is plenty for dust this slow, and half the work or less. */
const FRAME_MS = 1000 / 30;

/** One soft dot, stamped for every speck: much cheaper than filling paths. */
function dotSprite(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(8, 8, 7, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

/**
 * Slowly drifting, twinkling gold dust on a small 2D canvas. Animates only
 * while on screen; with reduced motion it draws one still frame.
 */
export function GoldDust({ count = 90, className }: { count?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const reduced = prefersReducedMotion();
    const rng = createRng(3);
    const dust = Array.from({ length: count }, () => ({
      x: rng(),
      y: rng(),
      r: 0.4 + rng() * rng() * 1.8,
      vx: (rng() - 0.5) * 0.006,
      vy: -(0.004 + rng() * 0.012),
      phase: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 1.6,
    }));

    const gold = dotSprite("#D4B06A");
    const glow = dotSprite("#E9CF8F");

    let w = 0;
    let h = 0;
    const resize = () => {
      w = el.width = el.clientWidth;
      h = el.height = el.clientHeight;
    };

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dust) {
        d.x = (d.x + d.vx * dt + 1) % 1;
        d.y = (d.y + d.vy * dt + 1) % 1;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * d.speed + d.phase));
        ctx.globalAlpha = twinkle * 0.75;
        const s = d.r * 2.3; // the dot fills 14 of the sprite's 16 px
        ctx.drawImage(d.r > 1.3 ? glow : gold, d.x * w - s / 2, d.y * h - s / 2, s, s);
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0, 0);
    });
    ro.observe(el);

    if (reduced) {
      draw(0, 0);
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 4) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      draw(now / 1000, dt);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [count]);

  return <canvas ref={canvas} aria-hidden className={className} />;
}
