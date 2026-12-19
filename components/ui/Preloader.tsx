"use client";

import { useEffect, useRef, useState } from "react";
import { preloader as copy } from "@/content/copy";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { scrollToTarget, setScrollLocked } from "@/lib/lenis";
import { getFlags, sceneState, setFlag } from "@/lib/sceneState";
import { LogoMark } from "./LogoMark";

export const INTRO_SEEN_KEY = "veda:intro-seen";

/** Shortest time the intro plays, even on a fast connection. */
const MIN_MS = 2600;
/** Give up waiting for WebGL after this and continue anyway. */
const MAX_MS = 9000;

/**
 * Navy screen while the 3D scene loads: the "V" draws itself, the wordmark
 * and Devanagari fade in, a rolling counter tracks real progress (fonts,
 * 3D chunk, first frames). On exit the mark flies to where the 3D logo sits,
 * the curtain wipes up and the 3D logo takes over in the same spot.
 * Skipped on repeat visits in the same tab (sessionStorage) and for
 * reduced-motion users.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const digits = useRef<(HTMLSpanElement | null)[]>([]);
  const exitRef = useRef<(fast?: boolean) => void>(() => {});
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {}

    const finish = () => {
      setScrollLocked(false);
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, "1");
      } catch {}
      setFlag("preloaderExit", true);
      setFlag("preloaderDone", true);
      setGone(true);
    };

    if (!el || seen || prefersReducedMotion()) {
      finish();
      return;
    }

    history.scrollRestoration = "manual";
    scrollToTarget(0, { immediate: true });
    setScrollLocked(true);

    const ctx = gsap.context(() => {
      // --- Intro -------------------------------------------------------------
      gsap
        .timeline({ delay: 0.15 })
        .fromTo(
          "[data-logo-stroke]",
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.3, stagger: 0.22, ease: "power2.inOut" },
        )
        .from(
          "[data-logo-diamond]",
          { opacity: 0, scale: 0.3, transformOrigin: "50% 50%", duration: 0.8, ease: "expo.out" },
          "-=0.25",
        )
        .from(
          "[data-pl-letter]",
          { opacity: 0, y: 14, filter: "blur(6px)", duration: 0.9, stagger: 0.06 },
          "-=0.9",
        )
        .from("[data-pl-deva]", { opacity: 0, y: 8, duration: 1 }, "-=0.5")
        .from("[data-pl-meta]", { opacity: 0, duration: 0.8, stagger: 0.1 }, "-=1.2");
    }, el);

    // --- Progress ----------------------------------------------------------
    let fontsDone = 0;
    document.fonts?.ready.then(() => (fontsDone = 1));
    const t0 = performance.now();
    let shown = 0;
    let exiting = false;

    const setDigits = (v: number) => {
      const n = Math.min(100, Math.round(v));
      const parts = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
      parts.forEach((d, i) => {
        const col = digits.current[i];
        if (col) col.style.transform = `translateY(${-d * 10}%)`;
      });
      el.setAttribute("aria-valuenow", String(n));
    };

    const tick = () => {
      const f = getFlags();
      const elapsed = performance.now() - t0;
      const real =
        fontsDone * 0.25 +
        (f.sceneLoaded ? 0.35 : 0) +
        (f.sceneReady || f.mode === "fallback" ? 0.4 : 0);
      const timeCap = Math.min(1, elapsed / MIN_MS);
      const target = elapsed > MAX_MS ? timeCap : Math.min(real, timeCap);
      shown += (target * 100 - shown) * 0.09;
      if (target >= 1 && shown > 99.4) shown = 100;
      setDigits(shown);
      if (shown >= 100 && !exiting) exit();
    };
    gsap.ticker.add(tick);

    // --- Exit: fly the mark onto the 3D logo, then wipe the curtain up ------
    const exit = (fast = false) => {
      if (exiting) return;
      exiting = true;
      gsap.ticker.remove(tick);
      setDigits(100);

      const mark = el.querySelector<HTMLElement>("[data-pl-mark]");
      const rect = sceneState.logoRect;
      const tl = gsap.timeline({ onComplete: finish });
      if (fast) tl.timeScale(1.8);

      tl.to("[data-pl-fade]", {
        opacity: 0,
        y: -10,
        duration: 0.5,
        stagger: 0.04,
        ease: "power2.in",
      });
      if (mark && rect) {
        const box = mark.getBoundingClientRect();
        tl.to(
          mark,
          {
            x: rect.x - (box.left + box.width / 2),
            y: rect.y - (box.top + box.height / 2),
            scale: rect.size / box.height,
            duration: 1.15,
            ease: "expo.inOut",
          },
          0.15,
        );
      }
      tl.add(() => setFlag("preloaderExit", true), "-=0.35").to(
        "[data-pl-curtain]",
        { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" },
        "-=0.4",
      );
      // The 3D logo fades in underneath; the SVG mark fades out on top of it.
      if (mark) tl.to(mark, { opacity: 0, duration: 0.7, ease: "power1.out" }, "<0.1");
    };
    exitRef.current = exit;

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      data-preloader=""
      role="progressbar"
      aria-label={copy.loading}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="fixed inset-0 z-[80]"
    >
      <div
        data-pl-curtain=""
        className="absolute inset-0 bg-navy-950"
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,176,106,0.08),transparent_60%)]"
        />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div data-pl-mark="" className="will-change-transform">
          <LogoMark className="h-24 w-24 md:h-28 md:w-28" id="preloader-logo" />
        </div>
        <p
          data-pl-fade=""
          aria-hidden
          className="mt-10 flex pl-[0.6em] font-display text-xl tracking-[0.6em] text-ivory-100 md:text-2xl"
        >
          {copy.word.split("").map((ch, i) => (
            <span key={i} data-pl-letter="" className="inline-block">
              {ch}
            </span>
          ))}
        </p>
        <p
          data-pl-fade=""
          data-pl-deva=""
          aria-hidden
          className="mt-3 font-deva text-lg text-gold-500/85"
        >
          {site.devanagari}
        </p>
      </div>

      <div
        data-pl-fade=""
        data-pl-meta=""
        aria-hidden
        className="absolute right-6 bottom-6 flex items-end font-display text-[clamp(3.5rem,9vw,7rem)] leading-none font-light text-gold-500 tabular-nums md:right-10 md:bottom-8"
      >
        {[0, 1, 2].map((i) => (
          <span key={i} className="relative inline-block h-[1em] overflow-hidden">
            <span
              ref={(n) => {
                digits.current[i] = n;
              }}
              className="flex flex-col transition-transform duration-500 ease-veda"
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="block h-[1em] leading-none">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ))}
        <span className="mb-[0.12em] ml-2 text-[0.35em] text-gold-300">%</span>
      </div>

      <button
        type="button"
        data-pl-fade=""
        data-pl-meta=""
        onClick={() => exitRef.current(true)}
        className="label absolute bottom-8 left-6 rounded-full border border-gold-500/30 px-5 py-2.5 text-[0.6rem] text-ivory-100/80 transition-colors duration-500 hover:border-gold-500 hover:text-gold-300 md:left-10"
      >
        {copy.skip}
      </button>
    </div>
  );
}
