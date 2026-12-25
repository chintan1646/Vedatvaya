"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { sceneState } from "@/lib/sceneState";
import { Backdrop } from "./Backdrop";
import { createLive } from "./live";
import { LogoMark3D } from "./LogoMark3D";
import { ParticleMorph } from "./ParticleMorph";

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;

/** World size of the logo's 100×100 box when centred in the mandala. */
const LOGO_SIZE = 1.75;
/** Diameter the mandala needs, gates included, plus breathing room. */
const SCENE_EXTENT = 5.8;
const LOGO_Z = 0.6;
/** How tightly the scene follows the scroll. Lenis already smooths the scroll itself. */
const FOLLOW = 9;

/**
 * Hero composition: backdrop, mandala/neural particles and the 3D logo.
 * The same world closes the page: behind Contact the network reassembles
 * into the mandala (sceneState.contactProgress).
 * Owns the layout (responsive anchors), scroll smoothing, pointer parallax
 * and reports the logo's screen rect for the preloader handoff.
 */
export function HeroWorld({ count }: { count: number }) {
  const live = useMemo(createLive, []);
  const root = useRef<THREE.Group>(null);
  const field = useRef<THREE.Group>(null);
  const logo = useRef<THREE.Group>(null);
  const backdropCenter = useMemo(() => new THREE.Vector2(0.62, 0.52), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const origin = useMemo(() => new THREE.Vector3(), []);

  const logoMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#D4B06A",
        metalness: 0.92,
        roughness: 0.3,
        envMapIntensity: 2.2,
        emissive: "#3A2808",
        transparent: true,
        opacity: 0,
      }),
    [],
  );

  useFrame((state, dt) => {
    const { camera, size } = state;
    const vp = state.viewport.getCurrentViewport(camera, origin);
    const landscape = vp.width / vp.height > 1.1;
    // Landscape keeps the mandala to ~70% of the height so the headline stays clear.
    const extent = landscape ? SCENE_EXTENT * 1.28 : SCENE_EXTENT;
    const fit = Math.min(1, (vp.width * 0.94) / extent, (vp.height * 0.92) / extent);

    // --- Scroll → morph, smoothed ------------------------------------------
    const p = sceneState.heroProgress;
    const k = Math.min(dt, 0.1);
    live.contact = damp(live.contact, sceneState.contactProgress, FOLLOW, k);
    // Contact: the network comes back together as the section arrives.
    const back = smoothstep(live.contact, 0.3, 0.95);
    live.morph = damp(live.morph, clamp((p - 0.22) / 0.6, 0, 1) * (1 - back), FOLLOW, k);
    live.aside = damp(live.aside, smoothstep(p, 0.1, 0.6), FOLLOW, k);
    live.intro = sceneState.intro;
    live.logoReveal = sceneState.logoReveal;

    // --- Layout -------------------------------------------------------------
    // Mandala sits right of the headline on wide screens, above it on tall ones.
    const ax = landscape ? vp.width * 0.2 : 0;
    const ay = landscape ? 0.15 : vp.height * 0.16;
    // In Contact the composition re-centres on the screen.
    const cB = smoothstep(live.contact, 0, 0.6);
    const cx = lerp(lerp(ax, 0, live.morph), 0, cB);
    const cy = lerp(lerp(ay, landscape ? 0 : vp.height * 0.04, live.morph), 0, cB);

    if (field.current) {
      field.current.position.set(cx, cy, 0);
      // The network is wider than the mandala is tall: let it grow as it forms.
      const heroScale = lerp(1, landscape ? 1.4 : 1.1, live.morph);
      field.current.scale.setScalar(fit * lerp(heroScale, landscape ? 1.25 : 1.05, cB));
    }

    // --- Pointer parallax on the whole composition --------------------------
    const ptr = sceneState.pointer;
    if (root.current) {
      root.current.rotation.x = damp(root.current.rotation.x, -ptr.y * 0.1, 2.5, k);
      root.current.rotation.y = damp(root.current.rotation.y, ptr.x * 0.16, 2.5, k);
    }

    // --- Logo: centred in the mandala → aside and small ---------------------
    if (logo.current) {
      const asideX = landscape ? vp.width * 0.36 : 0;
      const asideY = landscape ? vp.height * 0.27 : vp.height * 0.33;
      const a = live.aside;
      const reveal = live.logoReveal;
      const s = LOGO_SIZE * fit * lerp(1, landscape ? 0.42 : 0.5, a) * lerp(0.92, 1, reveal);
      logo.current.position.set(lerp(ax, asideX, a), lerp(ay, asideY, a), LOGO_Z);
      logo.current.scale.setScalar(s);
      const t = state.clock.elapsedTime;
      logo.current.rotation.y = damp(
        logo.current.rotation.y,
        Math.sin(t * 0.45) * 0.22 + ptr.x * 0.45,
        3,
        k,
      );
      logo.current.rotation.x = damp(logo.current.rotation.x, -ptr.y * 0.25, 3, k);
      const shown = reveal * (1 - cB);
      logoMaterial.opacity = shown;
      logoMaterial.visible = shown > 0.001;

      // Screen rect of the logo box, for the preloader's shared-position exit.
      logo.current.getWorldPosition(tmp);
      const depth = camera.position.z - tmp.z;
      tmp.project(camera);
      const persp = camera as THREE.PerspectiveCamera;
      const pxPerUnit =
        size.height / (2 * depth * Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)));
      sceneState.logoRect = {
        x: ((tmp.x + 1) / 2) * size.width,
        y: ((1 - tmp.y) / 2) * size.height,
        size: s * pxPerUnit,
      };
    }

    // Backdrop glow follows the mandala centre.
    tmp.set(cx, cy, 0).project(camera);
    backdropCenter.set((tmp.x + 1) / 2, (tmp.y + 1) / 2);
  }, -1);

  return (
    <>
      <Backdrop center={backdropCenter} />
      <Environment resolution={256} frames={1}>
        {/* Front strips: the faces looking at the camera reflect these. */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFE7B8"
          position={[0, 2.5, 6]}
          scale={[10, 1.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#FFF4DE"
          position={[-4, -1.5, 5]}
          rotation-y={0.6}
          scale={[4, 1, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#F3D79A"
          position={[4, -1, 4]}
          scale={2.5}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#FFE7B8"
          position={[0, 5, -3]}
          scale={[10, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#3E5C9A"
          position={[0, -5, 0]}
          rotation-x={-Math.PI / 2}
          scale={[10, 10, 1]}
        />
      </Environment>
      <directionalLight position={[3, 4, 6]} intensity={1.2} color="#FFF1D6" />
      <group ref={root}>
        <group ref={field}>
          <ParticleMorph count={count} live={live} />
        </group>
        <LogoMark3D ref={logo} material={logoMaterial} />
      </group>
    </>
  );
}
