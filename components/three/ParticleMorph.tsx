"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildMorphData } from "./geometry";
import type { Live } from "./live";
import { NeuralLines } from "./NeuralNet";
import { particleFragment, particleVertex } from "./shaders/particles";

/**
 * ~5–13k gold particles that form the mandala, then morph into the neural
 * network as `live.morph` goes 0→1. The neural-net edges (with travelling
 * pulses) share the same group, so they line up with the particles exactly.
 */
export function ParticleMorph({ count, live }: { count: number; live: Live }) {
  const data = useMemo(() => buildMorphData(count), [count]);
  const dpr = useThree((s) => s.viewport.dpr);
  const spin = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    g.setAttribute("aTarget", new THREE.BufferAttribute(data.targets, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(data.rand, 4));
    // Bounds must cover both states, or the points get culled mid-morph.
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
    return g;
  }, [data]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uIntro: { value: 0 },
          uSize: { value: 38 },
          uPixelRatio: { value: 1 },
          uOpacity: { value: 1 },
          uGold: { value: new THREE.Color("#D4B06A") },
          uGlow: { value: new THREE.Color("#FFF1CF") },
        },
      }),
    [],
  );

  useFrame((state) => {
    const u = material.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uMorph.value = live.morph;
    u.uIntro.value = live.intro;
    u.uPixelRatio.value = dpr;

    // The yantra turns slowly; the turn unwinds as it becomes the network.
    if (spin.current) {
      const turn = ((state.clock.elapsedTime * 0.04 + Math.PI) % (Math.PI * 2)) - Math.PI;
      spin.current.rotation.z = turn * (1 - live.morph);
      spin.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.35 * live.morph;
    }
  });

  return (
    <group ref={spin}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <NeuralLines lines={data.lines} live={live} />
    </group>
  );
}
