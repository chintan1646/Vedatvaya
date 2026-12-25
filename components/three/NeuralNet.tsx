"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MorphData } from "./geometry";
import type { Live } from "./live";
import { lineFragment, lineVertex } from "./shaders/particles";

/** Neural-net edges. They fade in over the last third of the morph. */
export function NeuralLines({ lines, live }: { lines: MorphData["lines"]; live: Live }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(lines.positions, 3));
    g.setAttribute("aT", new THREE.BufferAttribute(lines.t, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(lines.seed, 1));
    return g;
  }, [lines]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: lineVertex,
        fragmentShader: lineFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uGold: { value: new THREE.Color("#D4B06A") },
          uGlow: { value: new THREE.Color("#FFF1CF") },
        },
      }),
    [],
  );

  const mesh = useRef<THREE.LineSegments>(null);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uReveal.value =
      THREE.MathUtils.smoothstep(live.morph, 0.62, 1) * Math.min(1, live.intro * 1.5);
    // Fully faded out: skip the draw instead of blending invisible lines.
    if (mesh.current) mesh.current.visible = material.uniforms.uReveal.value > 0.001;
  });

  return <lineSegments ref={mesh} geometry={geometry} material={material} frustumCulled={false} />;
}
