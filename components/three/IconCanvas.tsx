"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { ScrollTrigger } from "@/lib/gsap";
import { budgetDpr, getDeviceTier } from "@/lib/device";
import { warmIconShaders } from "./ServiceIcons";

/** Wipes the whole (transparent) canvas once per frame, before the Views draw. */
function ClearPass() {
  useFrame(({ gl }) => {
    gl.setScissorTest(false);
    gl.clear(true, true, false);
  }, 0);
  return null;
}

/**
 * One transparent canvas for every service-card icon (drei <View> scissors
 * each icon into its card's well). It sits above the page sections and
 * below the nav, never takes pointer input, and only renders — and is only
 * visible — while the Services section is on screen.
 */
export function IconCanvas() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [dpr] = useState(() => budgetDpr(getDeviceTier()));

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: "#services",
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => setActive(self.isActive),
    });
    setActive(st.isActive);
    return () => st.kill();
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20"
      style={{ visibility: active ? "visible" : "hidden" }}
    >
      <Canvas
        dpr={dpr}
        frameloop={active ? "always" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 4.4], fov: 35 }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0);
          gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
          warmIconShaders(gl, camera);
        }}
      >
        <ClearPass />
        <View.Port />
      </Canvas>
    </div>
  );
}
