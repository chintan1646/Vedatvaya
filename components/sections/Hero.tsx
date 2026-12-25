"use client";

import { useRef } from "react";
import { MOTION_OK } from "@/lib/device";
import { hero } from "@/content/copy";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { sceneState, useSceneFlags, whenFlags } from "@/lib/sceneState";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/LogoMark";
import { MandalaSVG } from "@/components/ui/MandalaSVG";

/**
 * Hero. The 3D scene (components/three) renders on the fixed canvas behind
 * this see-through section. The section pins for 200vh; its scroll progress
 * drives the mandala → neural-net morph via sceneState.heroProgress.
 * With reduced motion or no WebGL it shows a static gold mandala instead.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { mode } = useSceneFlags();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // --- Intro, played once the preloader hands over -------------------
        // Word wrappers break background-clip:text on the parent, so the
        // gold gradient is applied to each word of the accent line.
        // aria "none": split into words only, so screen readers still read the
        // heading as written (the default puts aria-label on a bare span).
        const lead = SplitText.create("[data-hero-line='lead']", {
          type: "words",
          mask: "words",
          aria: "none",
        });
        const accent = SplitText.create("[data-hero-line='accent']", {
          type: "words",
          mask: "words",
          aria: "none",
          wordsClass: "text-gold-gradient pb-[0.12em]",
        });
        const intro = gsap
          .timeline({ paused: true })
          .from([...lead.words, ...accent.words], {
            yPercent: 115,
            duration: 1.3,
            stagger: 0.07,
            ease: "expo.out",
          })
          .from("[data-hero-fade]", { opacity: 0, y: 18, duration: 1.1, stagger: 0.1 }, "-=1.0")
          .from("[data-hero-ghost-inner]", { opacity: 0, duration: 2.6, ease: "power1.out" }, 0);
        const cancel = whenFlags(
          (f) => f.preloaderExit,
          () => gsap.delayedCall(0.45, () => intro.play()),
        );

        // --- Pinned scroll: text out, captions in, morph driven by progress --
        const scroll = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              sceneState.heroProgress = self.progress;
            },
          },
        });
        scroll
          .to("[data-hero-intro]", { opacity: 0, y: -70, duration: 0.2, ease: "power1.in" }, 0)
          .to("[data-hero-cue]", { opacity: 0, duration: 0.08 }, 0)
          .to("[data-hero-ghost]", { yPercent: -35, opacity: 0.35, duration: 1 }, 0)
          .fromTo(
            "[data-caption='0']",
            { opacity: 0, y: 50 },
            { opacity: 1, y: 0, duration: 0.1 },
            0.16,
          )
          .to("[data-caption='0']", { opacity: 0, y: -50, duration: 0.1 }, 0.4)
          .fromTo(
            "[data-caption='1']",
            { opacity: 0, y: 50 },
            { opacity: 1, y: 0, duration: 0.1 },
            0.74,
          )
          .to({}, { duration: 0.06 }, 0.94);

        return () => {
          cancel();
          lead.revert();
          accent.revert();
          sceneState.heroProgress = 0;
        };
      });
    },
    { scope: root },
  );

  const fallback = mode === "fallback";

  return (
    // Stable React-owned parent: GSAP wraps the pinned section in a pin-spacer,
    // and React must never need to insert siblings next to the moved node.
    <div data-scene-region="hero">
      <section
        ref={root}
        id="top"
        aria-labelledby="hero-title"
        className={`relative z-10 flex h-[100svh] min-h-[600px] flex-col justify-end overflow-hidden pt-28 pb-12 md:pb-14 ${
          fallback
            ? "bg-[radial-gradient(ellipse_at_68%_40%,var(--color-navy-800),var(--color-navy-950)_70%)]"
            : ""
        }`}
      >
        <p className="sr-only">{hero.sceneDescription}</p>

        {/* Soft shade behind the headline so it stays legible over bright particles.
            Sized to the gradient, not the screen: less to blend over the canvas. */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-[68%] w-[78%] bg-[radial-gradient(ellipse_83.3%_80.9%_at_15.4%_82.4%,rgba(6,12,24,0.78),transparent)]"
        />

        <div
          data-hero-ghost=""
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[20%]"
        >
          <span
            data-hero-ghost-inner=""
            className="block text-center font-display text-[21vw] leading-none font-medium tracking-[0.02em] whitespace-nowrap text-ivory-100/[0.035] select-none"
          >
            {hero.ghostWord}
          </span>
        </div>

        {fallback && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-[12%] flex justify-center md:inset-y-0 md:top-0 md:items-center md:justify-end md:pr-[8vw]"
          >
            <div className="relative h-[min(78vw,46vh)] w-[min(78vw,46vh)] md:h-[min(40vw,74vh)] md:w-[min(40vw,74vh)]">
              <MandalaSVG className="absolute inset-0 h-full w-full" />
              <LogoMark
                className="absolute top-1/2 left-1/2 h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_30px_rgba(212,176,106,0.4)]"
                id="hero-fallback-logo"
              />
            </div>
          </div>
        )}

        <div className="container-veda relative">
          <div data-hero-intro="" className="max-w-3xl">
            <p
              data-hero-fade=""
              className="label mb-6 text-gold-500 max-md:[text-shadow:0_0_10px_#060c18,0_0_18px_#060c18]"
            >
              {hero.eyebrow}
            </p>
            <h1
              id="hero-title"
              className="font-display text-[clamp(3rem,8.5vw,7.5rem)] leading-[0.92] font-light text-ivory-100"
            >
              <span data-hero-line="lead" className="block">
                {hero.titleLead}
              </span>
              <em data-hero-line="accent" className="text-gold-gradient block pb-2 font-normal">
                {hero.titleAccent}
              </em>
            </h1>
            <p
              data-hero-fade=""
              className="mt-6 max-w-md text-base leading-relaxed text-slate-400 md:text-lg"
            >
              {hero.subhead}
            </p>
            <div data-hero-fade="" className="mt-9 flex flex-wrap gap-4">
              <Button href={hero.primaryCta.href} arrow size="lg">
                {hero.primaryCta.label}
              </Button>
              <Button href={hero.secondaryCta.href} variant="outline" size="lg">
                {hero.secondaryCta.label}
              </Button>
            </div>
          </div>

          {/* Captions for the morph; hidden until the pinned scroll reveals them. */}
          {hero.morphCaptions.map((c, i) => (
            <div
              key={c.kicker}
              data-caption={i}
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-[clamp(1.25rem,4vw,3rem)] max-w-xl opacity-0"
            >
              <p className="label text-gold-500">{c.kicker}</p>
              <p className="mt-5 font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1] font-light text-ivory-100">
                {c.lead}
                <br />
                <em className="text-gold-gradient font-normal">{c.accent}</em>
              </p>
            </div>
          ))}
        </div>

        {/* Outer element is faded by the scroll timeline, inner by the intro — never the same node. */}
        <div
          data-hero-cue=""
          aria-hidden
          className="absolute right-[clamp(1.25rem,4vw,3rem)] bottom-12 hidden md:block"
        >
          <div data-hero-fade="" className="flex flex-col items-center gap-3">
            <span className="label text-[0.55rem] text-slate-400 [writing-mode:vertical-rl]">
              Scroll
            </span>
            <span className="relative block h-16 w-px overflow-hidden bg-gold-500/20">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-gold-300" />
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
