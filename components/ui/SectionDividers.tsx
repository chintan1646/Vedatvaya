"use client";

import { usePathname } from "next/navigation";
import { MOTION_OK } from "@/lib/device";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Draws every `.divider-draw` hairline (see globals.css) from the centre
 * out when its section scrolls in. Without JS or with reduced motion the
 * lines are simply there.
 */
export function SectionDividers() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const lines = gsap.utils.toArray<HTMLElement>(".divider-draw");
        lines.forEach((el) => {
          // Already on screen when the page loads: leave it drawn.
          if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
          gsap.set(el, { "--draw": 0 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
            once: true,
            onEnter: () =>
              gsap.to(el, { "--draw": 1, duration: 1.6, ease: "expo.out", overwrite: true }),
          });
        });
        return () => gsap.set(lines, { clearProps: "--draw" });
      });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
