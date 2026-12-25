"use client";

import Image from "next/image";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { useLayoutEffect, useRef, useState } from "react";
import {
  categoryLabels,
  projects as allProjects,
  type Project,
  type ProjectCategory,
} from "@/content/projects";
import { sections } from "@/content/copy";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, MOTION_OK, FINE_POINTER_MOTION } from "@/lib/device";
import { Button } from "@/components/ui/Button";

type Filter = ProjectCategory | "all";
const FILTERS: Filter[] = ["all", ...(Object.keys(categoryLabels) as ProjectCategory[])];

function ProjectCard({ project, priority }: { project: Project; priority?: boolean }) {
  const meta = [project.client, project.industry].filter(Boolean).join(" · ");
  return (
    <AnchorLink
      href={`/work/${project.slug}`}
      data-tilt=""
      data-cursor="view"
      className="group relative block aspect-video overflow-hidden rounded-2xl border border-gold-500/15 bg-navy-800 transition-[border-color,box-shadow] duration-500 ease-veda will-change-transform hover:border-gold-500/60 hover:shadow-[0_0_0_1px_rgba(212,176,106,0.25),0_0_60px_-18px_var(--gold-500)] focus-visible:border-gold-500/70"
    >
      <Image
        src={project.thumbnail}
        alt=""
        fill
        priority={priority}
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition-transform duration-[900ms] ease-veda group-hover:scale-105"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-7">
        <span className="block min-w-0">
          <span className="label block text-[0.6rem] text-gold-300">
            {categoryLabels[project.category]}
          </span>
          <span className="mt-2 block font-display text-[clamp(1.5rem,2.6vw,2.3rem)] leading-[1.02] text-ivory-100">
            {project.title}
          </span>
          {meta && <span className="mt-2 block text-[0.82rem] text-slate-400">{meta}</span>}
        </span>
        <span className="label hidden shrink-0 translate-y-3 items-center gap-2 rounded-full border border-gold-500/50 bg-navy-950/60 px-4 py-2.5 text-[0.58rem] text-gold-300 opacity-0 backdrop-blur-sm transition-[opacity,transform] duration-500 ease-veda group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:inline-flex">
          {sections.projects.viewCase}
          <span aria-hidden>↗</span>
        </span>
      </span>
    </AnchorLink>
  );
}

/**
 * All projects: ghost serif heading, pill filters, a 2-column grid of 16:9
 * cards. Switching filters animates cards out/in with GSAP Flip. `limit`
 * caps the cards shown per filter (home page); `/work` shows everything.
 * Filters are toggle buttons (aria-pressed), not tabs: they filter one list.
 */
export function ProjectsGrid({
  limit,
  showViewAll = false,
  headingLevel = "h2",
  id,
  intro,
  eager = false,
}: {
  limit?: number;
  showViewAll?: boolean;
  headingLevel?: "h1" | "h2";
  id?: string;
  intro?: string;
  /** Load the first images eagerly (when the grid is near the top of the page). */
  eager?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const flipState = useRef<Flip.FlipState | null>(null);
  const prevHeight = useRef(0);
  const copy = sections.projects;
  const Heading = headingLevel;

  const matches = allProjects.filter((p) => filter === "all" || p.category === filter);
  const visible = new Set(matches.slice(0, limit ?? matches.length).map((p) => p.slug));

  const choose = (f: Filter) => {
    if (f === filter) return;
    if (grid.current && !prefersReducedMotion()) {
      flipState.current = Flip.getState(grid.current.querySelectorAll("[data-project]"));
      prevHeight.current = grid.current.offsetHeight;
    }
    setFilter(f);
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    const el = grid.current;
    if (!state || !el) return;
    flipState.current = null;
    // Cards go absolute while they fly; hold the grid's height and ease it
    // to the new one so nothing below jumps.
    const nextHeight = el.offsetHeight;
    gsap.fromTo(
      el,
      { height: prevHeight.current },
      { height: nextHeight, duration: 0.75, ease: "power3.inOut", clearProps: "height" },
    );
    Flip.from(state, {
      duration: 0.75,
      ease: "power3.inOut",
      absolute: true,
      stagger: 0.03,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.94, y: 30 },
          { opacity: 1, scale: 1, y: 0, duration: 0.6, delay: 0.25, stagger: 0.05 },
        ),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.4, ease: "power2.in" }),
    });
  }, [filter]);

  // Slight 3D tilt toward the cursor (fine pointers only).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FINE_POINTER_MOTION, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-tilt]");
        const offs = cards.map((card) => {
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.6 });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.6 });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 6);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 5);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          };
        });
        return () => offs.forEach((off) => off());
      });

      mm.add(MOTION_OK, () => {
        gsap.from("[data-ghost-title]", {
          yPercent: 30,
          opacity: 0,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-ghost-title]", start: "top 88%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id={id}
      aria-labelledby="projects-title"
      className="divider-draw relative z-10 bg-navy-900 py-32 md:py-44"
    >
      <div className="container-veda">
        <p className="label flex items-center gap-4 text-gold-500">
          <span aria-hidden className="h-px w-10 bg-gold-500/60" />
          {copy.label}
        </p>
        <Heading
          id="projects-title"
          data-ghost-title=""
          className="mt-6 font-display text-[clamp(3.25rem,11vw,10.5rem)] leading-[0.9] font-light text-transparent [-webkit-text-stroke:1px_rgba(212,176,106,0.55)]"
        >
          {copy.title}
        </Heading>
        {intro && <p className="mt-8 max-w-xl text-slate-400">{intro}</p>}

        <div
          role="group"
          aria-label={copy.filterLabel}
          className="-mx-[clamp(1.25rem,4vw,3rem)] mt-12 flex [scrollbar-width:none] gap-2.5 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)] py-2 md:mx-0 md:flex-wrap md:px-0"
        >
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => choose(f)}
                className={`h-11 shrink-0 rounded-full border px-5 font-label text-[0.66rem] tracking-[0.16em] uppercase transition-[border-color,color,box-shadow,background-color] duration-500 ease-veda ${
                  active
                    ? "border-gold-500 bg-gold-500/10 text-gold-300 shadow-[0_0_24px_-6px_var(--gold-500)]"
                    : "border-ivory-100/15 text-ivory-100/70 hover:border-gold-500/50 hover:text-ivory-100"
                }`}
              >
                {f === "all" ? copy.all : categoryLabels[f]}
              </button>
            );
          })}
        </div>

        <ul ref={grid} className="mt-10 grid gap-5 md:grid-cols-2 md:gap-7">
          {allProjects.map((p, i) => (
            <li
              key={p.slug}
              data-project=""
              data-flip-id={p.slug}
              hidden={!visible.has(p.slug)}
              className="[perspective:1200px]"
            >
              <ProjectCard project={p} priority={eager && i < 2} />
            </li>
          ))}
        </ul>
        {visible.size === 0 && <p className="mt-10 text-slate-400">{copy.empty}</p>}

        {showViewAll && (
          <div className="mt-16 flex justify-center">
            <Button href="/work" size="lg" arrow>
              {copy.viewAll}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
