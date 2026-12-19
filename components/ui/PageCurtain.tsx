"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pageTransition } from "@/content/copy";
import { MOTION_OK } from "@/lib/device";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/lenis";
import { diamondPath } from "@/lib/logo";
import { registerCurtain } from "@/lib/pageTransition";

/**
 * Navy curtain with the logo diamond between routes: wipes up to cover,
 * the route changes underneath, then it lifts away. Only client
 * navigations through <AnchorLink> use it; back/forward stay instant.
 */
export function PageCurtain() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const covering = useRef(false);
  const failsafe = useRef<number | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MOTION_OK);
    const sync = () => {
      if (!mq.matches) return registerCurtain(null);
      registerCurtain((href) => {
        const el = root.current;
        if (!el || covering.current) return;
        covering.current = true;
        setBusy(true);
        gsap.killTweensOf(el.querySelectorAll("[data-curtain-panel], [data-curtain-mark]"));
        gsap
          .timeline({
            onComplete: () => {
              router.push(href);
              // If the route never changes (an error, a very slow network), lift anyway.
              failsafe.current = window.setTimeout(reveal, 10000);
            },
          })
          .set(el, { autoAlpha: 1 })
          .fromTo(
            "[data-curtain-panel]",
            { yPercent: 100 },
            { yPercent: 0, duration: 0.6, ease: "power3.inOut" },
          )
          .fromTo(
            "[data-curtain-mark]",
            { scale: 0, rotate: -90, autoAlpha: 0 },
            { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(2)" },
            "-=0.2",
          );
      });
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      registerCurtain(null);
    };
  }, [router]);

  function reveal() {
    const el = root.current;
    window.clearTimeout(failsafe.current);
    if (!el || !covering.current) return;
    covering.current = false;
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(el, { autoAlpha: 0 });
          setBusy(false);
        },
      })
      .to("[data-curtain-mark]", { scale: 0.6, autoAlpha: 0, duration: 0.3, ease: "power2.in" })
      .to("[data-curtain-panel]", { yPercent: -100, duration: 0.7, ease: "power3.inOut" }, "-=0.1");
  }

  // The new route has rendered: give it two frames to paint, then lift.
  useEffect(() => {
    if (!covering.current) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        // Pinned sections add their scroll length only now, so the browser's own
        // jump to "#work" landed too high. Measure again, then jump while covered.
        ScrollTrigger.refresh();
        if (window.location.hash) {
          scrollToTarget(window.location.hash, { immediate: true });
        }
        reveal();
      });
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [pathname]);

  return (
    <div
      ref={root}
      className="pointer-events-none invisible fixed inset-0 z-[150] opacity-0 data-[busy=true]:pointer-events-auto"
      data-busy={busy}
      aria-hidden={!busy}
    >
      <div
        data-curtain-panel=""
        className="absolute inset-0 flex items-center justify-center bg-navy-950"
      >
        <svg
          data-curtain-mark=""
          viewBox="38 7 24 26"
          className="h-14 w-14 drop-shadow-[0_0_24px_rgba(212,176,106,0.55)]"
        >
          <defs>
            <linearGradient id="curtain-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#E9CF8F" />
              <stop offset="1" stopColor="#A8853F" />
            </linearGradient>
          </defs>
          <path d={diamondPath()} fill="url(#curtain-gold)" />
        </svg>
      </div>
      {busy && (
        <span className="sr-only" role="status">
          {pageTransition.loading}
        </span>
      )}
    </div>
  );
}
