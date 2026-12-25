"use client";

import { useRef } from "react";
import { MOTION_OK } from "@/lib/device";
import { processSteps, sections } from "@/content/copy";
import { gsap, useGSAP } from "@/lib/gsap";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Discover → Design → Build → Scale. The section pins and the four panels
 * slide sideways while a gold line fills and each step's node lights up.
 * Without JS or with reduced motion the panels simply stack.
 */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const copy = sections.process;

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        section.dataset.track = "on";
        const track = section.querySelector<HTMLElement>("[data-process-track]")!;
        const fill = section.querySelector<HTMLElement>("[data-process-fill]")!;
        const nodes = gsap.utils.toArray<HTMLElement>("[data-process-node]", section);
        const panels = gsap.utils.toArray<HTMLElement>("[data-process-panel]", section);
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance() + window.innerHeight * 0.4}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track, { x: () => -distance(), duration: 1 }, 0);
        tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

        // Each panel's content rises in and its node lights as it nears centre.
        panels.forEach((panel, i) => {
          const at = panels.length > 1 ? i / (panels.length - 1) : 0;
          const from = Math.max(0, at - 0.22);
          if (i === 0) {
            // The first step is already in view when the pin starts.
            gsap.set(nodes[0], {
              backgroundColor: "rgba(212,176,106,1)",
              boxShadow: "0 0 24px 2px rgba(212,176,106,0.55)",
            });
            return;
          }
          tl.fromTo(
            panel.querySelectorAll("[data-process-rise]"),
            { y: 50, opacity: 0.4 },
            { y: 0, opacity: 1, duration: 0.18, stagger: 0.02 },
            from,
          );
          tl.fromTo(
            nodes[i],
            { backgroundColor: "rgba(212,176,106,0)", boxShadow: "0 0 0 0 rgba(212,176,106,0)" },
            {
              backgroundColor: "rgba(212,176,106,1)",
              boxShadow: "0 0 24px 2px rgba(212,176,106,0.55)",
              duration: 0.05,
            },
            Math.max(0, at - 0.03),
          );
        });

        return () => {
          delete section.dataset.track;
        };
      });
    },
    { scope: root },
  );

  return (
    // Stable parent: the pin wraps the section in a spacer element.
    <div>
      <section
        ref={root}
        id="process"
        aria-labelledby="process-title"
        className="group/process divider-draw relative z-10 overflow-hidden bg-navy-900 py-32 data-[track=on]:flex data-[track=on]:h-[100svh] data-[track=on]:min-h-[640px] data-[track=on]:flex-col data-[track=on]:py-0 data-[track=on]:pt-28 data-[track=on]:pb-12 md:py-44"
      >
        <div className="container-veda">
          <SectionHeading
            id="process-title"
            label={copy.label}
            title={copy.title}
            accent={copy.accent}
          />
        </div>

        <div className="relative mt-16 flex-1 group-data-[track=on]/process:mt-6 group-data-[track=on]/process:flex group-data-[track=on]/process:min-h-0 group-data-[track=on]/process:items-center group-data-[track=on]/process:pb-[6vh]">
          <div
            data-process-track=""
            className="relative group-data-[track=on]/process:w-max group-data-[track=on]/process:will-change-transform"
          >
            {/* Gold line: runs the length of the track and fills with progress. */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 right-0 left-0 hidden h-px bg-gold-500/15 group-data-[track=on]/process:block"
            >
              <span
                data-process-fill=""
                className="block h-full w-full origin-left bg-gradient-to-r from-gold-700 via-gold-500 to-gold-300"
              />
            </div>
            <ol className="container-veda grid gap-6 group-data-[track=on]/process:flex group-data-[track=on]/process:w-max group-data-[track=on]/process:max-w-none group-data-[track=on]/process:gap-0 md:grid-cols-2">
              {processSteps.map((s) => (
                <li
                  key={s.n}
                  data-process-panel=""
                  className="relative border-t border-gold-500/15 pt-10 group-data-[track=on]/process:w-[min(86vw,640px)] group-data-[track=on]/process:shrink-0 group-data-[track=on]/process:border-t-0 group-data-[track=on]/process:pt-0 group-data-[track=on]/process:pr-[8vw] md:group-data-[track=on]/process:w-[min(62vw,720px)]"
                >
                  <span
                    data-process-node=""
                    aria-hidden
                    className="absolute -top-[5.5px] left-0 hidden h-[11px] w-[11px] rotate-45 border border-gold-500 bg-navy-900 group-data-[track=on]/process:block"
                  />
                  <div className="group-data-[track=on]/process:pt-12">
                    <div data-process-rise="" className="flex items-baseline gap-5">
                      <span className="text-gold-gradient -mb-[0.22em] pb-[0.22em] font-display text-[clamp(5rem,12vw,10rem)] leading-[0.8] font-light">
                        {s.n}
                      </span>
                      <span lang="sa" className="font-deva text-2xl text-gold-500/55">
                        {s.sanskrit}
                      </span>
                    </div>
                    <h3
                      data-process-rise=""
                      className="mt-8 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-none text-ivory-100"
                    >
                      {s.title}
                    </h3>
                    <p
                      data-process-rise=""
                      className="mt-6 max-w-md text-[1.02rem] leading-relaxed text-slate-400"
                    >
                      {s.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
