"use client";

import { useEffect, useRef } from "react";
import type { Service } from "@/content/services";
import { services } from "@/content/services";
import { sections } from "@/content/copy";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { scrollToTarget, setScrollLocked } from "@/lib/lenis";
import { setContactIntent } from "@/lib/servicesState";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";

/**
 * Service details in a native <dialog> (focus trap, Esc and inert page come
 * free). Slides in from the right on desktop and up from the bottom on
 * mobile. The parent keeps `service` set until the close animation ends.
 */
export function ServiceDrawer({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const afterClose = useRef<(() => void) | null>(null);

  // Opening: show the dialog, animate in.
  useEffect(() => {
    const d = dialog.current;
    if (!service || !d) return;
    closing.current = false;
    if (!d.open) d.showModal();
    setScrollLocked(true);

    const desktop = window.matchMedia("(min-width: 768px)").matches;
    if (prefersReducedMotion()) {
      gsap.set([shade.current, panel.current], { clearProps: "all" });
      return;
    }
    gsap.fromTo(shade.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
    gsap.fromTo(
      panel.current,
      desktop ? { xPercent: 100, yPercent: 0 } : { yPercent: 100, xPercent: 0 },
      { xPercent: 0, yPercent: 0, duration: 0.8, ease: "expo.out" },
    );
    gsap.fromTo(
      d.querySelectorAll("[data-drawer-item]"),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.05, delay: 0.2 },
    );
  }, [service]);

  const finish = () => {
    dialog.current?.close();
    setScrollLocked(false);
    closing.current = false;
    onClose();
    afterClose.current?.();
    afterClose.current = null;
  };

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) return finish();
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    gsap.to(shade.current, { opacity: 0, duration: 0.4, ease: "power2.in" });
    gsap.to(panel.current, {
      ...(desktop ? { xPercent: 100 } : { yPercent: 100 }),
      duration: 0.5,
      ease: "power3.in",
      onComplete: finish,
    });
  };

  const discuss = () => {
    if (!service) return;
    setContactIntent(service.slug);
    afterClose.current = () => scrollToTarget("#contact");
    close();
  };

  const s = service;
  const index = s ? services.findIndex((x) => x.slug === s.slug) : -1;
  const copy = sections.services;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="service-drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ivory-100 backdrop:bg-transparent"
    >
      <div
        ref={shade}
        onClick={close}
        aria-hidden
        className="absolute inset-0 bg-navy-950/70 backdrop-blur-sm"
      />
      <div
        ref={panel}
        data-lenis-prevent=""
        className="absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col overflow-y-auto rounded-t-3xl border-t border-gold-500/25 bg-navy-900 md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[min(560px,92vw)] md:rounded-none md:border-t-0 md:border-l"
      >
        {s && (
          <>
            <header
              className="relative overflow-hidden px-7 pt-7 pb-9 md:px-10 md:pt-10"
              style={{
                backgroundImage: `linear-gradient(140deg, color-mix(in oklab, ${s.gradient[1]} 55%, #060C18) 0%, color-mix(in oklab, ${s.gradient[0]} 42%, #060C18) 100%)`,
              }}
            >
              <ServiceGlyph
                icon={s.icon}
                className="pointer-events-none absolute -right-6 -bottom-10 h-48 w-48 text-white/10"
              />
              <div className="flex items-center justify-between">
                <span className="label text-white/75">
                  {String(index + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  autoFocus
                  onClick={close}
                  aria-label="Close"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/30 text-white transition-colors duration-300 hover:border-white hover:bg-white/10"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
              </div>
              <ServiceGlyph icon={s.icon} className="mt-8 h-14 w-14 text-gold-300" />
              <h2
                id="service-drawer-title"
                className="mt-5 font-display text-[clamp(2rem,5vw,2.9rem)] leading-[1] font-light text-white"
              >
                {s.title}
              </h2>
            </header>

            <div className="flex flex-1 flex-col gap-10 px-7 pt-9 pb-10 md:px-10">
              <p data-drawer-item="" className="text-[1.02rem] leading-relaxed text-ivory-100/85">
                {s.description}
              </p>

              <div data-drawer-item="">
                <h3 className="label text-gold-500">{copy.drawerDeliverables}</h3>
                <ul className="mt-5 space-y-3.5">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex gap-4 text-[0.95rem] text-ivory-100/90">
                      <span
                        aria-hidden
                        className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-500"
                      />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              <div data-drawer-item="">
                <h3 className="label text-gold-500">{copy.drawerTech}</h3>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.tech.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-gold-500/25 px-4 py-2 font-label text-[0.68rem] tracking-[0.12em] text-ivory-100/85"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div data-drawer-item="" className="mt-auto pt-2">
                <button
                  type="button"
                  onClick={discuss}
                  className="group inline-flex h-14 items-center gap-3 rounded-full bg-gold-500 px-9 font-label text-[0.72rem] tracking-[0.22em] text-navy-950 uppercase transition-[background-color,box-shadow] duration-500 ease-veda hover:bg-gold-300 hover:shadow-[0_0_40px_-8px_var(--gold-500)]"
                >
                  {copy.drawerCta}
                  <span
                    aria-hidden
                    className="transition-transform duration-500 ease-veda group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
