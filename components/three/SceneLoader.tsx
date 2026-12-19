"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/lib/device";
import { setFlag, useSceneFlags } from "@/lib/sceneState";

/** three.js + R3F live in this lazily loaded chunk; nothing 3D is rendered on the server. */
const Scene = dynamic(
  () =>
    import("./Scene").then((m) => {
      setFlag("sceneLoaded", true);
      return m.Scene;
    }),
  { ssr: false },
);

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Decides between the WebGL scene and the static fallback (reduced motion or
 * no WebGL). The decision is published as flags.mode for the hero to read.
 */
export function SceneLoader() {
  const reduced = usePrefersReducedMotion();
  const { mode } = useSceneFlags();

  useEffect(() => {
    if (reduced || !hasWebGL()) {
      setFlag("mode", "fallback");
      setFlag("sceneLoaded", true);
      setFlag("sceneReady", true);
      return;
    }
    // Start three.js once the page has loaded and the main thread is idle,
    // so first paint and hydration don't compete with shader compiles.
    // The preloader covers the wait on a first visit.
    let idle = 0;
    let timer = 0;
    const start = () => setFlag("mode", "3d");
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        timer = window.setTimeout(start, 300);
      }
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [reduced]);

  return mode === "3d" ? <Scene /> : null;
}
