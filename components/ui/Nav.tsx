"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navLinks, primaryCta, site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { setScrollLocked } from "@/lib/lenis";
import { useScrollDirection } from "@/lib/useScrollProgress";
import { AnchorLink } from "./AnchorLink";
import { Button } from "./Button";
import { LogoMark } from "./LogoMark";

export function Nav() {
  const { hidden, atTop } = useScrollDirection();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the menu on route change.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 transition-transform duration-700 ease-veda md:pt-5 ${
          hidden && !open ? "-translate-y-[140%]" : "translate-y-0"
        }`}
      >
        <nav
          aria-label="Primary"
          className={`glass pointer-events-auto flex h-14 w-full max-w-5xl items-center justify-between rounded-full pr-2 pl-4 transition-shadow duration-700 md:h-[3.75rem] md:pl-5 ${
            atTop ? "" : "shadow-[0_18px_50px_-20px_rgba(0,0,0,0.8)]"
          }`}
        >
          <AnchorLink
            href="/#top"
            className="flex items-center gap-2.5 rounded-full"
            aria-label={`${site.name} — home`}
          >
            <LogoMark className="h-8 w-8" id="nav-logo" />
            <span className="font-display text-base font-medium tracking-[0.24em] text-ivory-100">
              VEDATVAYA
            </span>
          </AnchorLink>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.href}>
                <AnchorLink
                  href={l.href}
                  className="label relative rounded-full px-4 py-2 text-[0.62rem] text-ivory-100/80 transition-colors duration-500 hover:text-gold-300"
                  data-cursor="link"
                >
                  {l.label}
                </AnchorLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <Button href={primaryCta.href} size="sm" arrow>
                {primaryCta.label}
              </Button>
            </span>
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span
                className={`absolute h-px w-4 bg-gold-300 transition-transform duration-500 ease-veda ${
                  open ? "rotate-45" : "-translate-y-[3px]"
                }`}
              />
              <span
                className={`absolute h-px w-4 bg-gold-300 transition-transform duration-500 ease-veda ${
                  open ? "-rotate-45" : "translate-y-[3px]"
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(root.current, { visibility: "visible" })
        .fromTo(
          root.current,
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "expo.inOut" },
        )
        .from(
          "[data-menu-item]",
          { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" },
          "-=0.35",
        )
        .from("[data-menu-foot]", { opacity: 0, y: 12, duration: 0.6 }, "-=0.6");
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (open) {
      setScrollLocked(true);
      t.timeScale(1).play();
      const first = root.current?.querySelector<HTMLElement>("a");
      first?.focus({ preventScroll: true });
    } else if (t.progress() > 0) {
      t.timeScale(1.6).reverse();
      setScrollLocked(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className="invisible fixed inset-0 z-40 flex flex-col justify-between bg-navy-950 px-6 pt-28 pb-10 lg:hidden"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-6 bottom-24 font-deva text-[9rem] leading-none text-gold-500/[0.06]"
      >
        {site.devanagari}
      </span>
      <ul className="flex flex-col gap-2">
        {navLinks.map((l, i) => (
          <li key={l.href} className="overflow-hidden">
            <AnchorLink
              href={l.href}
              onClick={() => {
                // Unlock synchronously so the smooth scroll to the anchor can run.
                setScrollLocked(false);
                onClose();
              }}
              data-menu-item=""
              className="flex items-baseline gap-4 py-1 font-display text-5xl text-ivory-100 sm:text-6xl [@media(max-height:820px)]:text-4xl"
            >
              <span className="label text-[0.6rem] text-gold-500">0{i + 1}</span>
              {l.label}
            </AnchorLink>
          </li>
        ))}
      </ul>
      <div
        data-menu-foot=""
        className="flex flex-col gap-6"
        onClickCapture={() => {
          setScrollLocked(false);
          onClose();
        }}
      >
        <Button href={primaryCta.href} arrow size="lg" magnetic={false} className="w-full">
          {primaryCta.label}
        </Button>
        <a href={`mailto:${site.contact.email}`} className="label text-center text-slate-400">
          {site.contact.email}
        </a>
      </div>
    </div>
  );
}
