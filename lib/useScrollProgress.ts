"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger } from "./gsap";

/**
 * 0→1 progress of an element through the viewport (ScrollTrigger-backed,
 * so it stays in sync with Lenis and pinned sections).
 * Pass `onProgress` to read it every frame without re-rendering;
 * the returned value updates React state at most once per frame.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  opts: { start?: string; end?: string; onProgress?: (p: number) => void; track?: boolean } = {},
) {
  const { start = "top bottom", end = "bottom top", track = false } = opts;
  const [progress, setProgress] = useState(0);
  const cb = useRef(opts.onProgress);
  useEffect(() => {
    cb.current = opts.onProgress;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onUpdate: (self) => {
        cb.current?.(self.progress);
        if (track) setProgress(self.progress);
      },
    });
    return () => st.kill();
  }, [ref, start, end, track]);

  return progress;
}

/** Direction-aware page scroll state, used by the nav to hide on scroll down. */
export function useScrollDirection(threshold = 8) {
  const [state, setState] = useState({ hidden: false, atTop: true });

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - last;
        if (Math.abs(delta) < threshold) return;
        setState({ hidden: delta > 0 && y > 160, atTop: y < 24 });
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return state;
}
