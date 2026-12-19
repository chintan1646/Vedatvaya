"use client";

/**
 * Single place where GSAP plugins are registered. Import gsap and plugins
 * from here (never straight from "gsap") so registration always happens.
 * All plugins below ship free in the public `gsap` package (3.13+).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, useGSAP);

  // House easing: slow, confident, no overshoot.
  gsap.defaults({ ease: "power3.out", duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const EASE = {
  out: "power3.out",
  inOut: "power2.inOut",
  expo: "expo.out",
} as const;

export { gsap, ScrollTrigger, SplitText, Flip, Draggable, useGSAP };
