"use client";

import { useEffect, useRef, useState } from "react";
import { cursorLabels } from "@/content/copy";
import { FINE_POINTER_MOTION } from "@/lib/device";
import { gsap } from "@/lib/gsap";

/**
 * Gold dot + trailing ring. Grows over [data-cursor] targets:
 * "link" swells the ring, "view" / "drag" fill it and show a label.
 * Desktop with a fine pointer and motion allowed only; text fields,
 * open dialogs and touch keep the system cursor.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER_MOTION);
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!enabled || !el || !dot.current || !ring.current) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });
    let seen = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!seen) {
        // First move: jump there instead of sliding in from the corner.
        seen = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      el.dataset.visible = "true";
    };

    const over = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const field = t.closest("input, textarea, select, [contenteditable='true']");
      const tagged = t.closest("[data-cursor]")?.getAttribute("data-cursor");
      const clickable = t.closest("a[href], button:not(:disabled), [role='button'], label");
      const kind = field ? "hidden" : (tagged ?? (clickable ? "link" : ""));
      if (el.dataset.kind === kind) return;
      el.dataset.kind = kind;
      if (label.current) label.current.textContent = cursorLabels[kind] ?? "";
    };

    const leave = (e: MouseEvent) => {
      if (!e.relatedTarget) el.dataset.visible = "false";
    };
    const down = () => (el.dataset.pressed = "true");
    const up = () => (el.dataset.pressed = "false");

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("mouseout", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("mouseout", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={root}
      data-cursor-root=""
      data-kind=""
      data-visible="false"
      data-pressed="false"
      aria-hidden
      className="group/cursor pointer-events-none fixed inset-0 z-[200] opacity-0 transition-opacity duration-300 data-[kind=hidden]:opacity-0 data-[visible=true]:opacity-100"
    >
      <div ref={ring} className="absolute top-0 left-0">
        <div className="flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold-500/55 transition-[width,height,background-color,border-color] duration-500 ease-veda group-data-[kind=drag]/cursor:h-22 group-data-[kind=drag]/cursor:w-22 group-data-[kind=drag]/cursor:border-gold-300 group-data-[kind=drag]/cursor:bg-gold-500/90 group-data-[kind=link]/cursor:h-14 group-data-[kind=link]/cursor:w-14 group-data-[kind=link]/cursor:border-gold-300/70 group-data-[kind=link]/cursor:bg-gold-500/10 group-data-[kind=view]/cursor:h-22 group-data-[kind=view]/cursor:w-22 group-data-[kind=view]/cursor:border-gold-300 group-data-[kind=view]/cursor:bg-gold-500/90 group-data-[pressed=true]/cursor:scale-90">
          <span
            ref={label}
            className="label text-[0.6rem] text-navy-950 opacity-0 transition-opacity duration-300 group-data-[kind=drag]/cursor:opacity-100 group-data-[kind=view]/cursor:opacity-100"
          />
        </div>
      </div>
      <div ref={dot} className="absolute top-0 left-0">
        <div className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-300 transition-transform duration-300 group-data-[kind=drag]/cursor:scale-0 group-data-[kind=link]/cursor:scale-0 group-data-[kind=view]/cursor:scale-0" />
      </div>
    </div>
  );
}
