"use client";

import { useEffect, useRef } from "react";
import { createRng } from "@/lib/random";
import { prefersReducedMotion } from "@/lib/device";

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

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dust) {
        d.x = (d.x + d.vx * dt + 1) % 1;
        d.y = (d.y + d.vy * dt + 1) % 1;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * d.speed + d.phase));
        ctx.globalAlpha = twinkle * 0.75;
        ctx.fillStyle = d.r > 1.3 ? "#E9CF8F" : "#D4B06A";
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fill();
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
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      draw(now / 1000, dt);
      raf = requestAnimationFrame(loop);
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
