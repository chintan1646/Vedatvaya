"use client";

import Image from "next/image";
import { MOTION_OK } from "@/lib/device";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Image that drifts slower than the page while it scrolls past. The image
 * is 120% of the frame's height so the drift never shows an edge.
 */
export function ParallaxImage({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-parallax]",
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: frame.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.from("[data-parallax-inner]", { scale: 1.12, duration: 1.8, ease: "expo.out" });
      });
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={`relative overflow-hidden ${className ?? ""}`}>
      <div data-parallax="" className="absolute inset-x-0 -top-[10%] h-[120%]">
        <div data-parallax-inner="" className="relative h-full w-full">
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
