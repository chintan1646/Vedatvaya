"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { DPR_RANGE, getDeviceTier, PARTICLE_BUDGET } from "@/lib/device";
import { sceneState, setFlag, whenFlags } from "@/lib/sceneState";
import { HeroWorld } from "./HeroWorld";

/** Marks the scene ready once a few frames have rendered (shaders compiled). */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) setFlag("sceneReady", true);
  });
  return null;
}

/**
 * The site's one WebGL canvas: fixed behind the page, pointer-transparent.
 * Sections sit above it (relative z-10); the hero and contact sections are
 * see-through, so the scene shows there. Rendering pauses in between.
 */
export function Scene() {
  const tier = useMemo(getDeviceTier, []);
  const [maxDpr, setMaxDpr] = useState(tier === "low" ? 1.25 : DPR_RANGE[1]);
  const [active, setActive] = useState(true);

  // Render only while a see-through 3D region (hero, contact) is on screen.
  useEffect(() => {
    const visible = new Set<string>();
    // For the hero, the wrapper: only its height includes the pin distance.
    const triggers = ["hero", "contact"].map((region) =>
      ScrollTrigger.create({
        trigger: `[data-scene-region='${region}']`,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) visible.add(region);
          else visible.delete(region);
          setActive(visible.size > 0);
        },
      }),
    );
    return () => triggers.forEach((st) => st.kill());
  }, []);

  // Pointer from the window: the canvas never receives events itself.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Fly the particles in and fade the 3D logo in once the preloader hands over.
  useEffect(
    () =>
      whenFlags(
        (f) => f.preloaderExit,
        () => {
          gsap.to(sceneState, { intro: 1, duration: 3, ease: "power2.out", delay: 0.15 });
          gsap.to(sceneState, { logoReveal: 1, duration: 0.9, ease: "power2.out" });
        },
      ),
    [],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={[DPR_RANGE[0], maxDpr]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor("#060C18")}
      >
        <PerformanceMonitor
          onDecline={() => setMaxDpr(1)}
          onIncline={() => setMaxDpr((d) => Math.min(DPR_RANGE[1], d + 0.25))}
        />
        <HeroWorld count={PARTICLE_BUDGET[tier]} />
        {/* Post-processing (bloom, grain, vignette) is skipped on low-tier devices,
            phones included: each pass is another shader to compile and run. */}
        {tier !== "low" && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              intensity={0.95}
              luminanceThreshold={0.16}
              luminanceSmoothing={0.3}
              radius={0.7}
            />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <Vignette offset={0.22} darkness={0.72} />
            <Noise opacity={0.035} premultiply blendFunction={BlendFunction.SOFT_LIGHT} />
          </EffectComposer>
        )}
        <ReadySignal />
      </Canvas>
    </div>
  );
}
