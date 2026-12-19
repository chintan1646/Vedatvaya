"use client";

import dynamic from "next/dynamic";
import { MOTION_OK } from "@/lib/device";
import { useCallback, useRef, useState, type CSSProperties } from "react";
import { services, type Service } from "@/content/services";
import { sections } from "@/content/copy";
import { gsap, useGSAP } from "@/lib/gsap";
import { createRng } from "@/lib/random";
import { servicesUi } from "@/lib/servicesState";
import { useSceneFlags } from "@/lib/sceneState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import { ServiceDrawer } from "@/components/sections/ServiceDrawer";

/* three.js stays out of the main bundle: icons and their canvas load lazily. */
const ServiceIconView = dynamic(
  () => import("@/components/three/ServiceIcons").then((m) => m.ServiceIconView),
  { ssr: false },
);
const IconCanvas = dynamic(
  () => import("@/components/three/IconCanvas").then((m) => m.IconCanvas),
  { ssr: false },
);

/** Resting tilt per card: seeded, so it is the same on every visit. */
const restRng = createRng(7);
const REST = services.map(() => (restRng() * 2 - 1) * 6);

/** Card band: the service's gold → hue gradient, deepened with navy so white text reads. */
function bandStyle(s: Service): CSSProperties {
  const [a, b] = s.gradient;
  return {
    backgroundImage: `linear-gradient(140deg, color-mix(in oklab, ${b} 62%, #060C18) 0%, color-mix(in oklab, ${a} 50%, #060C18) 100%)`,
  };
}

function ServiceCard({
  service,
  index,
  live,
  onOpen,
}: {
  service: Service;
  index: number;
  live: boolean;
  onOpen: (s: Service, from: HTMLElement) => void;
}) {
  const card = useRef<HTMLButtonElement>(null);

  return (
    <li
      data-card-slot=""
      className="w-[74vw] max-w-[300px] shrink-0 snap-center [perspective:1100px] md:w-auto md:max-w-none xl:w-[clamp(180px,15vw,250px)] xl:odd:mt-10"
    >
      <button
        ref={card}
        type="button"
        data-card={index}
        data-slug={service.slug}
        data-cursor="view"
        aria-haspopup="dialog"
        onClick={(e) => onOpen(service, e.currentTarget)}
        className="group relative flex aspect-[3/4.5] w-full flex-col overflow-hidden rounded-2xl border border-gold-500/15 bg-navy-800 text-left shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-500 ease-veda will-change-transform [transform-style:preserve-3d] hover:border-gold-500/45 hover:shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95),0_0_40px_-18px_var(--gold-500)] focus-visible:border-gold-500/60"
      >
        <span className="flex items-center justify-between px-4 pt-4 font-label text-[0.6rem] tracking-[0.28em] text-gold-500/80">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <span aria-hidden className="h-px w-8 bg-gold-500/30" />
        </span>

        {/* Icon well: the 3D view is scissored onto this square. */}
        <span className="relative mx-4 mt-3 block aspect-square overflow-hidden rounded-xl border border-gold-500/10 bg-navy-950">
          <span
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(212,176,106,0.12),transparent_65%)]"
          />
          {live ? (
            <ServiceIconView icon={service.icon} slug={service.slug} card={card} />
          ) : (
            <ServiceGlyph
              icon={service.icon}
              className="absolute inset-[22%] h-auto w-auto text-gold-500"
            />
          )}
        </span>

        <span className="flex-1" />

        <span
          className="relative block border-t border-gold-500/25 px-4 pt-4 pb-5"
          style={bandStyle(service)}
        >
          <span className="block font-display text-[1.35rem] leading-[1.05] font-normal text-white xl:text-[1.2rem]">
            {service.title}
          </span>
          <span className="mt-2 block text-[0.78rem] leading-snug text-white/75 xl:text-[0.72rem]">
            {service.short}
          </span>
          <span className="label mt-4 flex items-center gap-2 text-[0.58rem] text-white/85">
            {sections.services.cardCta}
            <span
              aria-hidden
              className="transition-transform duration-500 ease-veda group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}

/**
 * Services as a hand of tall cards. Desktop (xl): one staggered row, each
 * card resting at a random -6°…6° tilt; on hover it straightens, lifts and
 * tilts toward the cursor, and its 3D icon speeds up. Tablet: two columns.
 * Mobile: a swipe carousel. Click opens the service drawer.
 */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const { mode } = useSceneFlags();
  const live = mode === "3d";
  const [open, setOpen] = useState<Service | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const onOpen = useCallback((s: Service, from: HTMLElement) => {
    returnFocus.current = from;
    setOpen(s);
  }, []);

  const onClose = useCallback(() => {
    setOpen(null);
    returnFocus.current?.focus({ preventScroll: true });
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: MOTION_OK,
          hover: "(hover: hover) and (pointer: fine)",
        },
        (ctx) => {
          const { motion, hover } = ctx.conditions as { motion: boolean; hover: boolean };
          if (!motion) return;
          const cards = gsap.utils.toArray<HTMLElement>("[data-card]");

          gsap.fromTo(
            cards,
            { y: 120, opacity: 0, rotation: 0 },
            {
              y: 0,
              opacity: 1,
              rotation: (i) => REST[i],
              duration: 1.3,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: "[data-card-list]", start: "top 82%", once: true },
            },
          );

          if (!hover) return;
          const cleanups = cards.map((card, i) => {
            const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
            const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });

            const slot = card.parentElement;
            const enter = () => {
              servicesUi.hovered = card.dataset.slug ?? null;
              gsap.set(slot, { zIndex: 5 });
              gsap.to(card, {
                rotation: 0,
                y: -18,
                z: 60,
                scale: 1.04,
                duration: 0.7,
                ease: "power3.out",
                overwrite: "auto",
              });
            };
            const move = (e: PointerEvent) => {
              const r = card.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width - 0.5;
              const py = (e.clientY - r.top) / r.height - 0.5;
              ry(px * 18);
              rx(-py * 14);
            };
            const leave = () => {
              if (servicesUi.hovered === card.dataset.slug) servicesUi.hovered = null;
              rx(0);
              ry(0);
              gsap.to(card, {
                rotation: REST[i],
                y: 0,
                z: 0,
                scale: 1,
                duration: 0.9,
                ease: "power3.out",
                overwrite: "auto",
                onComplete: () => {
                  gsap.set(slot, { zIndex: "auto" });
                },
              });
            };
            card.addEventListener("pointerenter", enter);
            card.addEventListener("pointermove", move);
            card.addEventListener("pointerleave", leave);
            return () => {
              card.removeEventListener("pointerenter", enter);
              card.removeEventListener("pointermove", move);
              card.removeEventListener("pointerleave", leave);
            };
          });
          return () => cleanups.forEach((fn) => fn());
        },
      );
    },
    { scope: root },
  );

  const copy = sections.services;
  return (
    <section
      ref={root}
      id="services"
      aria-labelledby="services-title"
      className="divider-draw relative z-10 overflow-hidden bg-navy-900 py-32 md:py-44"
    >
      <div className="container-veda">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="services-title"
            label={copy.label}
            title={copy.title}
            accent={copy.accent}
          />
          <p className="max-w-sm text-[0.95rem] leading-relaxed text-slate-400">{copy.intro}</p>
        </div>

        <ul
          data-card-list=""
          className="-mx-[clamp(1.25rem,4vw,3rem)] mt-16 flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)] pt-8 pb-14 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 xl:flex xl:justify-center xl:gap-0"
        >
          {services.map((s, i) => (
            <ServiceCard key={s.slug} service={s} index={i} live={live} onOpen={onOpen} />
          ))}
        </ul>
      </div>

      {live && <IconCanvas />}
      <ServiceDrawer service={open} onClose={onClose} />
    </section>
  );
}
