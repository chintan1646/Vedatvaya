"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startLenis, scrollToTarget } from "@/lib/lenis";
import { ScrollTrigger } from "@/lib/gsap";

/** Boots Lenis once and resets scroll position on route changes. */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => startLenis(), []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      // Let the new page lay out before scrolling to the anchor.
      requestAnimationFrame(() => scrollToTarget(hash, { immediate: true }));
    } else {
      scrollToTarget(0, { immediate: true, offset: 0 });
    }
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}
