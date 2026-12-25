"use client";

import { useRef } from "react";
import { MOTION_OK } from "@/lib/device";
import { manifesto } from "@/content/copy";
import { gsap, useGSAP } from "@/lib/gsap";

type Token = { word: string; accent: boolean; tail: string };

/** "*craft*," → { word: "craft", accent: true, tail: "," } */
function tokenize(text: string): Token[] {
  return text.split(/\s+/).map((raw) => {
    const m = raw.match(/^\*(.+?)\*(.*)$/);
    return m ? { word: m[1], accent: true, tail: m[2] } : { word: raw, accent: false, tail: "" };
  });
}

/**
 * Large serif statement revealed word by word as you scroll: each word
 * goes from 40% to 100% opacity (40% still reads at 3.4:1). *Starred* words in the copy render in
 * gold italic. Without JS or with reduced motion the text is simply shown.
 */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const tokens = tokenize(manifesto.text);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.4 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: {
              trigger: "[data-manifesto-text]",
              start: "top 78%",
              end: "bottom 42%",
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          "[data-manifesto-line]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 35%", scrub: true },
          },
        );
        gsap.fromTo(
          "[data-manifesto-mark]",
          { yPercent: 25 },
          {
            yPercent: -25,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="manifesto"
      aria-label={manifesto.label}
      className="relative z-10 overflow-hidden bg-navy-900 py-36 md:py-52"
    >
      <span
        data-manifesto-mark=""
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-[4vw] -translate-y-1/2 font-deva text-[32vw] leading-none text-gold-500/[0.035] select-none"
      >
        {manifesto.watermark}
      </span>

      <div className="container-veda relative">
        <p className="label flex items-center gap-4 text-gold-500">
          <span
            data-manifesto-line=""
            aria-hidden
            className="h-px w-16 origin-left bg-gold-500/70"
          />
          {manifesto.label}
        </p>

        <p
          data-manifesto-text=""
          className="mt-10 max-w-6xl font-display text-[clamp(2rem,4.6vw,4.5rem)] leading-[1.12] font-light text-ivory-100"
        >
          {tokens.map((t, i) => (
            <span key={i}>
              <span data-word="" className="inline-block">
                {t.accent ? <em className="text-gold-gradient font-normal">{t.word}</em> : t.word}
                {t.tail}
              </span>
              {i < tokens.length - 1 ? " " : null}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
