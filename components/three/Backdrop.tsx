"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { backdropFragment, backdropVertex } from "./shaders/particles";

/**
 * Full-screen navy gradient drawn first, behind everything, with a soft gold
 * glow that follows the mandala's centre. `center` is in 0–1 screen UV.
 */
export function Backdrop({ center }: { center: THREE.Vector2 }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: backdropVertex,
        fragmentShader: backdropFragment,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uCenter: { value: center },
          uAspect: { value: 1 },
          uInner: { value: new THREE.Color("#16274A") },
          uOuter: { value: new THREE.Color("#060C18") },
          uGlow: { value: new THREE.Color("#D4B06A") },
          uGlowAmount: { value: 0.05 },
        },
      }),
    [center],
  );

  useFrame((state) => {
    material.uniforms.uAspect.value = state.size.width / state.size.height;
  });

  return (
    <mesh renderOrder={-10} frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
