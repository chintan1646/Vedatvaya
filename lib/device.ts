"use client";

import { useSyncExternalStore } from "react";

/*
 * Reduced motion. Every motion check goes through here, so a dev-only switch
 * can force the fallback: open any page with ?reduce-motion (it sticks for the
 * tab; ?reduce-motion=0 clears it). Production only ever uses the OS setting.
 */
const DEV_FORCED_REDUCE: boolean = (() => {
  if (typeof window === "undefined" || process.env.NODE_ENV === "production") return false;
  try {
    const q = new URLSearchParams(window.location.search).get("reduce-motion");
    if (q !== null) sessionStorage.setItem("veda:reduce-motion", q === "0" ? "0" : "1");
    const on = sessionStorage.getItem("veda:reduce-motion") === "1";
    if (on) document.documentElement.classList.add("reduce-motion");
    return on;
  } catch {
    return false;
  }
})();

/** A media query that never matches but still composes with `and`. */
const NEVER = "(max-width: 0px)";

/** gsap.matchMedia / matchMedia query for "motion is fine". */
export const MOTION_OK = DEV_FORCED_REDUCE ? NEVER : "(prefers-reduced-motion: no-preference)";
/** Hover-capable fine pointer, with motion allowed (tilts, magnetic buttons, cursor). */
export const FINE_POINTER_MOTION = `(hover: hover) and (pointer: fine) and ${MOTION_OK}`;

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/** Live reduced-motion value. Server render assumes motion is allowed. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCE_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => DEV_FORCED_REDUCE || window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && (DEV_FORCED_REDUCE || window.matchMedia(REDUCE_QUERY).matches)
  );
}

export function isTouchDevice(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches
  );
}

export type DeviceTier = "low" | "mid" | "high";

/**
 * Rough GPU budget used to size particle counts and DPR.
 * Refined at runtime by drei's <PerformanceMonitor> in the 3D scene.
 */
export function getDeviceTier(): DeviceTier {
  if (typeof window === "undefined") return "mid";
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const small = window.innerWidth < 768;
  if (small || cores <= 4 || memory <= 2) return "low";
  if (cores >= 8 && memory >= 8) return "high";
  return "mid";
}

/** Particle budget per tier — "low" is 60% fewer than "high", per the brief. */
export const PARTICLE_BUDGET: Record<DeviceTier, number> = {
  low: 5200,
  mid: 9000,
  high: 13000,
};

export const DPR_RANGE: [number, number] = [1, 1.75];

let gl: { ok: boolean; integrated: boolean } | null = null;

/** Checks WebGL once: is it there, and is the GPU an integrated / mobile one? */
export function probeWebGL() {
  if (gl) return gl;
  gl = { ok: false, integrated: true };
  try {
    const c = document.createElement("canvas");
    const ctx = c.getContext("webgl2");
    if (ctx) {
      const info = ctx.getExtension("WEBGL_debug_renderer_info");
      const name = String(ctx.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : ctx.RENDERER));
      const discrete = /nvidia|geforce|quadro|rtx|radeon (rx|pro)|\barc\b|apple m\d/i.test(name);
      gl = { ok: true, integrated: !discrete };
      // Browsers cap live contexts: give this one back.
      ctx.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    // No WebGL: keep the defaults.
  }
  return gl;
}

/**
 * Canvas pixel ratio that keeps the pixel count within what the GPU can redraw
 * every frame. Never below 1 here; the scene may step lower if it still struggles.
 */
export function budgetDpr(tier: DeviceTier): number {
  const cap = Math.min(window.devicePixelRatio || 1, tier === "low" ? 1.25 : DPR_RANGE[1]);
  const megapixels = probeWebGL().integrated ? 1.7 : 5;
  const fit = Math.sqrt((megapixels * 1e6) / (window.innerWidth * window.innerHeight));
  return Math.max(Math.min(1, cap), Math.min(cap, fit));
}
