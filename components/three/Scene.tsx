"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode, type BloomEffect } from "postprocessing";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { budgetDpr, getDeviceTier, PARTICLE_BUDGET } from "@/lib/device";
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

/** Bloom is a soft glow: finding the bright areas at half size looks the same. */
function halfResBloom(bloom: BloomEffect | null) {
  if (bloom) bloom.luminancePass.resolution.scale = 0.5;
}

/**
 * The site's one WebGL canvas: fixed behind the page, pointer-transparent.
 * Sections sit above it (relative z-10); the hero and contact sections are
 * see-through, so the scene shows there. Rendering pauses in between.
 */
export function Scene() {
  const tier = useMemo(getDeviceTier, []);
  // Resolution only ever steps down: each change reallocates every render
  // target, so going back and forth would itself drop frames.
  const [dpr, setDpr] = useState(() => budgetDpr(tier));
  const [monitoring, setMonitoring] = useState(false);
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

  // The scene has its own grain. Drop the page-wide overlay while it is on
  // screen: every full-screen layer over a moving canvas is blended each frame.
  useEffect(() => {
    if (!active || tier === "low") return;
    document.documentElement.classList.add("scene-live");
    return () => document.documentElement.classList.remove("scene-live");
  }, [active, tier]);

  // Judge the frame rate only after start-up (shader compiles, preloader) is over.
  useEffect(() => {
    let timer = 0;
    const cancel = whenFlags(
      (f) => f.preloaderExit && f.sceneReady,
      () => {
        timer = window.setTimeout(() => setMonitoring(true), 3500);
      },
    );
    return () => {
      cancel();
      window.clearTimeout(timer);
    };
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
        dpr={dpr}
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#060C18");
          // Reading shader logs blocks until the GPU driver has finished compiling.
          gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        }}
      >
        {monitoring && (
          <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.75, d - 0.2))} />
        )}
        <HeroWorld count={PARTICLE_BUDGET[tier]} />
        {/* Post-processing (bloom, grain, vignette) is skipped on low-tier devices,
            phones included: each pass is another shader to compile and run. */}
        {tier !== "low" && (
          <EffectComposer multisampling={0}>
            <Bloom
              ref={halfResBloom}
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
