"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared state between the DOM (preloader, hero, scroll) and the WebGL scene.
 *
 * `sceneState` holds per-frame numbers. It is mutated freely (GSAP can tween it)
 * and read inside useFrame, so it never triggers React renders.
 *
 * `flags` are one-way lifecycle milestones. Components subscribe to them with
 * useSceneFlags() or whenFlag().
 */
export const sceneState = {
  /** Raw 0→1 scroll progress through the pinned hero. */
  heroProgress: 0,
  /** 0→1 progress through the contact section (neural net → mandala), step e. */
  contactProgress: 0,
  /** Particle fly-in, tweened 0→1 after the preloader. */
  intro: 0,
  /** 3D logo fade-in, tweened 0→1 as the preloader hands over. */
  logoReveal: 0,
  /** Pointer in -1..1, from window events (the canvas never takes input). */
  pointer: { x: 0, y: 0 },
  /** Where the 3D logo sits on screen, in CSS px, for the preloader handoff. */
  logoRect: null as null | { x: number; y: number; size: number },
};

export type SceneMode = "pending" | "3d" | "fallback";

type Flags = {
  mode: SceneMode;
  sceneLoaded: boolean;
  sceneReady: boolean;
  preloaderExit: boolean;
  preloaderDone: boolean;
};

const initial: Flags = {
  mode: "pending",
  sceneLoaded: false,
  sceneReady: false,
  preloaderExit: false,
  preloaderDone: false,
};

let flags: Flags = initial;
const subscribers = new Set<() => void>();

export function setFlag<K extends keyof Flags>(key: K, value: Flags[K]) {
  if (flags[key] === value) return;
  flags = { ...flags, [key]: value };
  subscribers.forEach((fn) => fn());
}

export function getFlags() {
  return flags;
}

function subscribe(fn: () => void) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

export function useSceneFlags(): Flags {
  return useSyncExternalStore(subscribe, getFlags, () => initial);
}

/** Run `cb` once, as soon as `test(flags)` is true. Returns a cancel function. */
export function whenFlags(test: (f: Flags) => boolean, cb: () => void): () => void {
  if (test(flags)) {
    cb();
    return () => {};
  }
  const check = () => {
    if (test(flags)) {
      unsubscribe();
      cb();
    }
  };
  const unsubscribe = () => subscribers.delete(check);
  subscribers.add(check);
  return unsubscribe;
}
