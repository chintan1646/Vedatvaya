"use client";

import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import { prefersReducedMotion } from "./device";

/**
 * Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger and Lenis
 * share one clock (no double rAF, no jitter on pinned sections).
 * Skipped entirely when the user prefers reduced motion.
 */

let lenis: Lenis | null = null;

export function startLenis(): () => void {
  if (lenis || prefersReducedMotion()) return () => {};

  const instance = new Lenis({
    // The only scroll smoothing on the site: ScrollTriggers use scrub: true, so
    // animations stay locked to the page instead of trailing behind it.
    lerp: 0.11,
    smoothWheel: true,
    autoRaf: false,
  });
  lenis = instance;

  instance.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Smooth-scroll to a selector, element or y-offset; falls back to native scrolling. */
export function scrollToTarget(
  target: string | HTMLElement | number,
  opts: { offset?: number; immediate?: boolean } = {},
) {
  // Section anchors already carry scroll-margin-top (see globals.css), which Lenis honours.
  const offset = opts.offset ?? 0;
  if (lenis) {
    lenis.scrollTo(target, { offset, immediate: opts.immediate, duration: 1.4 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: opts.immediate ? "auto" : "smooth" });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: opts.immediate || prefersReducedMotion() ? "auto" : "smooth" });
}

/** Pause / resume scrolling, e.g. while a modal or the mobile menu is open. */
export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
