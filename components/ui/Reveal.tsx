"use client";

import { useRef, type ReactNode } from "react";
import { MOTION_OK } from "@/lib/device";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Staggers its `[data-reveal]` descendants up into place the first time
 * the group scrolls into view. Content is visible without JS and with
 * reduced motion.
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
}: {
  as?: "div" | "ul" | "ol";
  className?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-reveal]", {
          y: 60,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <Tag ref={root as never} className={className}>
      {children}
    </Tag>
  );
}
