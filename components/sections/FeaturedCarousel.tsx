"use client";

import Image from "next/image";
import { MOTION_OK } from "@/lib/device";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { useRef } from "react";
import { categoryLabels, featuredProjects, type Project } from "@/content/projects";
import { sections } from "@/content/copy";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MandalaSVG } from "@/components/ui/MandalaSVG";
import { GoldDust } from "@/components/ui/GoldDust";

/** Fewer projects than this still make a full ring: the list repeats. */
const MIN_SLOTS = 8;

function ringSlots(list: Project[]) {
  if (list.length === 0) return [];
  const slots: { project: Project; copy: boolean }[] = [];
  for (let i = 0; slots.length < Math.max(MIN_SLOTS, list.length); i++) {
    slots.push({ project: list[i % list.length], copy: i >= list.length });
  }
  return slots;
}

function RingCard({ project, copy, index }: { project: Project; copy: boolean; index: number }) {
  return (
    <li
      data-ring-card={index}
      aria-hidden={copy || undefined}
      className="aspect-[9/14] w-[clamp(220px,62vw,300px)] shrink-0 snap-center group-data-[ring=on]/ring:absolute group-data-[ring=on]/ring:top-0 group-data-[ring=on]/ring:left-0 group-data-[ring=on]/ring:aspect-auto group-data-[ring=on]/ring:w-auto group-data-[ring=on]/ring:will-change-transform"
    >
      <AnchorLink
        href={`/work/${project.slug}`}
        tabIndex={copy ? -1 : undefined}
        draggable={false}
        data-ring-link={index}
        data-cursor="view"
        className="group/card relative block h-full w-full overflow-hidden rounded-2xl border border-gold-500/20 bg-navy-800 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-500 ease-veda select-none [backface-visibility:hidden] hover:border-gold-500/60 hover:shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9),0_0_50px_-20px_var(--gold-500)]"
      >
        <Image
          src={project.portrait ?? project.thumbnail}
          alt=""
          fill
          sizes="(max-width: 768px) 62vw, 300px"
          draggable={false}
          className="object-cover transition-transform duration-700 ease-veda group-hover/card:scale-105"
        />
        {/* Tiny copy of the image, stretched: fades in as the card turns away, for
            a depth-of-field look without a live blur filter. */}
        <Image
          src={project.portrait ?? project.thumbnail}
          alt=""
          aria-hidden
          fill
          sizes="40px"
          draggable={false}
          data-ring-soft=""
          className="object-cover opacity-0 group-data-[ring=on]/ring:will-change-[opacity]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent"
        />
        <span
          aria-hidden
          className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full border border-gold-500/40 bg-navy-950/60 text-gold-300 transition-transform duration-500 ease-veda group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
        >
          ↗
        </span>
        <span className="absolute inset-x-0 bottom-0 block p-5">
          <span className="label inline-block rounded-full border border-gold-500/40 bg-navy-950/70 px-3 py-1.5 text-[0.56rem] text-gold-300">
            {categoryLabels[project.category]}
          </span>
          <span className="mt-3 block font-display text-[1.65rem] leading-[1.02] text-ivory-100">
            {project.title}
          </span>
        </span>
        {/* Dims cards away from the front (driven by the ring). */}
        <span
          data-ring-dim=""
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-navy-950 opacity-0 group-data-[ring=on]/ring:will-change-[opacity]"
        />
      </AnchorLink>
    </li>
  );
}

/**
 * Featured work on the inside of a 3D ring (CSS 3D). The section pins and
 * scroll turns the ring; drag or swipe sideways and the arrow keys turn it
 * too, by moving the scroll position, so every input stays in sync. The
 * front card is lit and enlarged; the rest dim and blur with distance.
 * Without JS or with reduced motion it is a plain swipeable row.
 */
export function FeaturedCarousel() {
  const root = useRef<HTMLElement>(null);
  const slots = ringSlots(featuredProjects);
  const realCount = featuredProjects.length;
  const copy = sections.work;

  useGSAP(
    () => {
      const section = root.current;
      const n = slots.length;
      if (!section || n === 0) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const stage = section.querySelector<HTMLElement>("[data-ring-stage]")!;
        const ring = section.querySelector<HTMLElement>("[data-ring]")!;
        const mandala = section.querySelector<HTMLElement>("[data-ring-mandala]");
        const counter = section.querySelector<HTMLElement>("[data-ring-counter]");
        const cards = gsap.utils.toArray<HTMLElement>("[data-ring-card]", section);
        const links = cards.map((c) => c.querySelector<HTMLElement>("[data-ring-link]")!);
        const dims = cards.map((c) => c.querySelector<HTMLElement>("[data-ring-dim]")!);
        const softs = cards.map((c) => c.querySelector<HTMLElement>("[data-ring-soft]")!);

        section.dataset.ring = "on";
        const step = 360 / n;
        // Turn through the real projects only; repeats just fill the ring.
        const maxAngle = Math.max(1, realCount - 1) * step;
        const geo = { w: 0, h: 0, r: 0 };
        const state = { angle: 0 };
        let front = -1;

        const layout = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          geo.w = Math.round(Math.min(320, vw * 0.58, vh * 0.42));
          geo.h = Math.round((geo.w * 14) / 9);
          const gap = geo.w * 0.16;
          geo.r = (geo.w + gap) / (2 * Math.sin(Math.PI / n));
          // Camera sits inside the ring (0.8 r from its centre): side cards
          // curve toward the viewer; the front card sits just behind scale 1.
          stage.style.perspective = `${Math.round(geo.r * 1.68)}px`;
          cards.forEach((c) => {
            c.style.width = `${geo.w}px`;
            c.style.height = `${geo.h}px`;
            c.style.marginLeft = `${-geo.w / 2}px`;
            c.style.marginTop = `${-geo.h / 2}px`;
          });
        };

        const render = () => {
          const a = state.angle;
          ring.style.transform = `translateZ(${geo.r * 0.88}px) rotateY(${a}deg)`;
          if (mandala) mandala.style.transform = `rotate(${-a * 0.25}deg)`;
          cards.forEach((card, i) => {
            const own = -i * step;
            const eff = ((((own + a) % 360) + 540) % 360) - 180;
            const d = Math.abs(eff) / step; // distance from the front, in cards
            if (d > 2.25) {
              card.style.visibility = "hidden";
              return;
            }
            card.style.visibility = "visible";
            const lift = Math.max(0, 1 - d);
            card.style.transform = `rotateY(${own}deg) translateZ(${-geo.r}px) scale(${1 + lift * 0.1})`;
            dims[i].style.opacity = String(Math.min(0.72, d * 0.5));
            softs[i].style.opacity = String(Math.min(1, d * 1.2));
          });
          const f = Math.round(a / step);
          if (f !== front) {
            front = f;
            const shown = (((f % realCount) + realCount) % realCount) + 1;
            if (counter)
              counter.textContent = `${String(shown).padStart(2, "0")} / ${String(realCount).padStart(2, "0")}`;
            cards.forEach((c, i) => c.toggleAttribute("data-front", i === f));
          }
        };

        layout();
        render();

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${Math.max(1, realCount - 1) * window.innerHeight * 0.55}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        tl.to(state, { angle: maxAngle, ease: "none", onUpdate: render });
        const st = tl.scrollTrigger!;

        /** Scroll position that puts card `i` (or a fractional angle) in front. */
        const scrollForAngle = (angle: number) =>
          st.start + (gsap.utils.clamp(0, maxAngle, angle) / maxAngle) * (st.end - st.start);
        const scrollTo = (y: number, immediate = false) => {
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(y, { immediate, duration: 0.9 });
          else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
        };
        const currentAngle = () => st.progress * maxAngle;
        const goTo = (i: number) =>
          scrollTo(scrollForAngle(gsap.utils.clamp(0, realCount - 1, i) * step));

        // Drag / swipe sideways: move the scroll position, snap on release.
        let dragging = false;
        let moved = 0;
        let startX = 0;
        let startAngle = 0;
        let lastX = 0;
        let lastT = 0;
        let velocity = 0;
        let suppressClickUntil = 0;
        const degPerPx = () => step / (geo.w * 1.1);

        const down = (e: PointerEvent) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          if (!st.isActive) return;
          dragging = true;
          moved = 0;
          startX = lastX = e.clientX;
          lastT = performance.now();
          startAngle = currentAngle();
          velocity = 0;
        };
        const move = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - startX;
          moved = Math.max(moved, Math.abs(dx));
          if (moved > 6 && !stage.hasPointerCapture(e.pointerId)) {
            stage.setPointerCapture(e.pointerId);
          }
          const now = performance.now();
          velocity = (e.clientX - lastX) / Math.max(1, now - lastT);
          lastX = e.clientX;
          lastT = now;
          if (moved > 6) scrollTo(scrollForAngle(startAngle - dx * degPerPx()), true);
        };
        const up = (e: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
          if (moved <= 6) return;
          suppressClickUntil = performance.now() + 120;
          const fling = -velocity * 260 * degPerPx();
          goTo(Math.round((currentAngle() + fling) / step));
        };
        // The click that ends a drag must not open the card under the pointer.
        // Keyboard clicks (detail 0) always go through.
        const click = (e: MouseEvent) => {
          if (e.detail > 0 && performance.now() < suppressClickUntil) {
            e.preventDefault();
            e.stopPropagation();
          }
        };
        const key = (e: KeyboardEvent) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const next = gsap.utils.clamp(
            0,
            realCount - 1,
            front + (e.key === "ArrowRight" ? 1 : -1),
          );
          goTo(next);
          links[next]?.focus({ preventScroll: true });
        };
        // Tabbing to a card turns it to the front.
        const focus = (e: FocusEvent) => {
          const i = links.indexOf(e.target as HTMLElement);
          if (i >= 0 && i !== front) goTo(i);
        };

        stage.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
        stage.addEventListener("click", click, true);
        stage.addEventListener("keydown", key);
        stage.addEventListener("focusin", focus);
        const onResize = () => {
          layout();
          render();
        };
        window.addEventListener("resize", onResize);

        return () => {
          stage.removeEventListener("pointerdown", down);
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          stage.removeEventListener("click", click, true);
          stage.removeEventListener("keydown", key);
          stage.removeEventListener("focusin", focus);
          window.removeEventListener("resize", onResize);
          delete section.dataset.ring;
          stage.style.perspective = "";
          ring.style.transform = "";
          if (mandala) mandala.style.transform = "";
          cards.forEach((c, i) => {
            c.removeAttribute("style");
            c.removeAttribute("data-front");
            softs[i].style.opacity = "";
            dims[i].style.opacity = "";
          });
          ScrollTrigger.refresh();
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
        id="work"
        aria-labelledby="work-title"
        className="group/ring divider-draw relative z-10 overflow-hidden bg-navy-950 py-32 data-[ring=on]:h-[100svh] data-[ring=on]:min-h-[620px] data-[ring=on]:py-0"
      >
        <GoldDust className="pointer-events-none absolute inset-0 h-full w-full" />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 hidden h-[min(120vh,1100px)] w-[min(120vh,1100px)] -translate-x-1/2 -translate-y-1/2 group-data-[ring=on]/ring:block"
        >
          <div data-ring-mandala="" className="h-full w-full will-change-transform">
            <MandalaSVG className="h-full w-full" opacity={0.09} strokeWidth={0.003} />
          </div>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_55%,transparent,rgba(6,12,24,0.85))]"
        />

        <div className="container-veda relative group-data-[ring=on]/ring:absolute group-data-[ring=on]/ring:inset-x-0 group-data-[ring=on]/ring:top-0 group-data-[ring=on]/ring:z-10 group-data-[ring=on]/ring:pt-24 md:group-data-[ring=on]/ring:pt-28">
          <SectionHeading
            id="work-title"
            label={copy.label}
            title={copy.title}
            accent={copy.accent}
            className="[&_h2]:text-[clamp(2.25rem,5vw,4.5rem)]"
          />
        </div>

        <div
          data-ring-stage=""
          data-cursor="drag"
          role="group"
          aria-roledescription="carousel"
          aria-label={copy.label}
          className="relative mt-12 touch-pan-y group-data-[ring=on]/ring:absolute group-data-[ring=on]/ring:inset-0 group-data-[ring=on]/ring:mt-0 group-data-[ring=on]/ring:cursor-grab group-data-[ring=on]/ring:active:cursor-grabbing"
        >
          <p className="sr-only">{copy.keyboardHint}</p>
          <ul
            data-ring=""
            className="flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)] pb-4 group-data-[ring=on]/ring:absolute group-data-[ring=on]/ring:top-[56%] group-data-[ring=on]/ring:left-1/2 group-data-[ring=on]/ring:block group-data-[ring=on]/ring:h-0 group-data-[ring=on]/ring:w-0 group-data-[ring=on]/ring:overflow-visible group-data-[ring=on]/ring:p-0 group-data-[ring=on]/ring:[transform-style:preserve-3d]"
          >
            {slots.map((s, i) => (
              <RingCard key={i} project={s.project} copy={s.copy} index={i} />
            ))}
          </ul>
        </div>

        <div className="container-veda pointer-events-none relative mt-8 hidden items-end justify-between group-data-[ring=on]/ring:absolute group-data-[ring=on]/ring:inset-x-0 group-data-[ring=on]/ring:bottom-8 group-data-[ring=on]/ring:flex">
          <span
            data-ring-counter=""
            className="font-display text-2xl whitespace-nowrap text-ivory-100 tabular-nums"
          >
            01 / {String(realCount).padStart(2, "0")}
          </span>
          <span className="label flex items-center gap-3 text-right text-slate-400">
            <span aria-hidden className="h-px w-10 bg-gold-500/50" />
            {copy.hint}
          </span>
        </div>
      </section>
    </div>
  );
}
