"use client";

import { useMemo, useRef, type ComponentType, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "gsap";
import type { ServiceIconKey } from "@/content/services";
import { createRng } from "@/lib/random";
import { servicesUi } from "@/lib/servicesState";

/**
 * Small live 3D icons for the service cards — gold wireframe, no lighting.
 * Each renders into a drei <View> on the shared, transparent icon canvas
 * (IconCanvas), over the card's own navy well. The icon copies the card's
 * CSS rotation and hover tilt, so it leans with the card.
 */

const GOLD = "#D4B06A";
const GLOW = "#F3D79A";

const lineMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9 });
const faintMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.35 });
const glowMat = new THREE.MeshBasicMaterial({ color: GLOW });
const nodeGeo = new THREE.SphereGeometry(1, 12, 12);

/** Compiles the icons' shaders up front, so scrolling into Services doesn't stall. */
export function warmIconShaders(gl: THREE.WebGLRenderer, camera: THREE.Camera) {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(nodeGeo, glowMat), new THREE.LineSegments(nodeGeo, lineMat));
  gl.compile(scene, camera);
}

const { damp } = THREE.MathUtils;

/** Clock that runs faster while this card is hovered. */
function useIconClock(slug: string) {
  const clock = useRef({ t: Math.random() * 10, speed: 1 });
  useFrame((_, dt) => {
    const c = clock.current;
    const k = Math.min(dt, 0.1);
    c.speed = damp(c.speed, servicesUi.hovered === slug ? 3.2 : 1, 4, k);
    c.t += k * c.speed;
  });
  return clock;
}

function circlePoints(r: number, seg = 96) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return new THREE.BufferGeometry().setFromPoints(
    s.getPoints(12).map((p) => new THREE.Vector3(p.x, p.y, 0)),
  );
}

const edges = (g: THREE.BufferGeometry) => new THREE.EdgesGeometry(g);

type IconProps = { slug: string };

// --- AI Agents: orbiting nodes around a core -----------------------------
function AgentsIcon({ slug }: IconProps) {
  const clock = useIconClock(slug);
  const root = useRef<THREE.Group>(null);
  const nodes = useRef<(THREE.Mesh | null)[]>([]);
  const core = useMemo(() => edges(new THREE.IcosahedronGeometry(0.42, 1)), []);
  const ring = useMemo(() => circlePoints(1.05), []);
  const rings = useMemo(
    () => [new THREE.Euler(1.2, 0, 0), new THREE.Euler(1.2, 0, 2.1), new THREE.Euler(1.2, 0, 4.2)],
    [],
  );
  const spokes = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6 * 2 * 3), 3));
    return g;
  }, []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const t = clock.current.t;
    if (root.current) root.current.rotation.y = t * 0.35;
    const pos = spokes.attributes.position as THREE.BufferAttribute;
    nodes.current.forEach((n, i) => {
      if (!n) return;
      const ringIdx = i % 3;
      const a = t * (0.9 + ringIdx * 0.25) + (i < 3 ? 0 : Math.PI);
      tmp.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0).applyEuler(rings[ringIdx]);
      n.position.copy(tmp);
      pos.setXYZ(i * 2, 0, 0, 0);
      pos.setXYZ(i * 2 + 1, tmp.x, tmp.y, tmp.z);
    });
    pos.needsUpdate = true;
  });

  return (
    <group ref={root}>
      <lineSegments geometry={core} material={lineMat} />
      <mesh geometry={nodeGeo} material={glowMat} scale={0.09} />
      {rings.map((r, i) => (
        <lineLoop key={i} geometry={ring} material={faintMat} rotation={r} />
      ))}
      <lineSegments geometry={spokes} material={faintMat} />
      {Array.from({ length: 6 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            nodes.current[i] = m;
          }}
          geometry={nodeGeo}
          material={glowMat}
          scale={0.05}
        />
      ))}
    </group>
  );
}

// --- Web: floating layered browser panes ---------------------------------
function WebIcon({ slug }: IconProps) {
  const clock = useIconClock(slug);
  const root = useRef<THREE.Group>(null);
  const panes = useRef<(THREE.Group | null)[]>([]);
  const frame = useMemo(() => roundedRect(1.7, 1.15, 0.1), []);
  const bar = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.85, 0.38, 0),
        new THREE.Vector3(0.85, 0.38, 0),
        new THREE.Vector3(-0.55, 0.05, 0),
        new THREE.Vector3(0.35, 0.05, 0),
        new THREE.Vector3(-0.55, -0.15, 0),
        new THREE.Vector3(0.6, -0.15, 0),
        new THREE.Vector3(-0.55, -0.35, 0),
        new THREE.Vector3(0.1, -0.35, 0),
      ]),
    [],
  );
  const dot = useMemo(() => circlePoints(0.035, 16), []);

  useFrame(() => {
    const t = clock.current.t;
    if (root.current) root.current.rotation.y = Math.sin(t * 0.6) * 0.45 - 0.35;
    panes.current.forEach((p, i) => {
      if (p) p.position.y = (1 - i) * 0.16 + Math.sin(t * 1.4 + i * 1.3) * 0.06;
    });
  });

  return (
    <group ref={root}>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(g) => {
            panes.current[i] = g;
          }}
          position={[(i - 1) * 0.22, 0, (i - 1) * 0.45]}
        >
          <lineLoop geometry={frame} material={i === 2 ? lineMat : faintMat} />
          {i === 2 && (
            <>
              <lineSegments geometry={bar} material={lineMat} />
              {[0, 1, 2].map((d) => (
                <lineLoop
                  key={d}
                  geometry={dot}
                  material={lineMat}
                  position={[-0.72 + d * 0.11, 0.48, 0]}
                />
              ))}
            </>
          )}
        </group>
      ))}
    </group>
  );
}

// --- App: rotating phone frame -------------------------------------------
function AppIcon({ slug }: IconProps) {
  const clock = useIconClock(slug);
  const root = useRef<THREE.Group>(null);
  const body = useMemo(() => roundedRect(0.92, 1.8, 0.16), []);
  const screen = useMemo(() => roundedRect(0.78, 1.5, 0.08), []);
  const notch = useMemo(() => roundedRect(0.26, 0.06, 0.03), []);
  const ui = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.28, 0.42, 0),
        new THREE.Vector3(0.28, 0.42, 0),
        new THREE.Vector3(-0.28, 0.25, 0),
        new THREE.Vector3(0.12, 0.25, 0),
        new THREE.Vector3(-0.28, -0.55, 0),
        new THREE.Vector3(0.28, -0.55, 0),
      ]),
    [],
  );
  const card = useMemo(() => roundedRect(0.56, 0.5, 0.05), []);
  const sides = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (const [x, y] of [
      [-0.46, 0.74],
      [0.46, 0.74],
      [-0.46, -0.74],
      [0.46, -0.74],
    ]) {
      pts.push(new THREE.Vector3(x, y, 0.06), new THREE.Vector3(x, y, -0.06));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(() => {
    const t = clock.current.t;
    if (root.current) {
      root.current.rotation.y = t * 0.8;
      root.current.rotation.z = Math.sin(t * 0.7) * 0.08;
    }
  });

  return (
    <group ref={root} scale={0.95}>
      <lineLoop geometry={body} material={lineMat} position-z={0.06} />
      <lineLoop geometry={body} material={faintMat} position-z={-0.06} />
      <lineSegments geometry={sides} material={faintMat} />
      <lineLoop geometry={screen} material={faintMat} position-z={0.065} />
      <lineLoop geometry={notch} material={lineMat} position={[0, 0.66, 0.07]} />
      <lineSegments geometry={ui} material={lineMat} position-z={0.07} />
      <lineLoop geometry={card} material={lineMat} position={[0, -0.12, 0.07]} />
    </group>
  );
}

// --- Backend: stacked server blocks with data pulses ---------------------
function BackendIcon({ slug }: IconProps) {
  const clock = useIconClock(slug);
  const root = useRef<THREE.Group>(null);
  const leds = useRef<(THREE.Mesh | null)[]>([]);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const box = useMemo(() => edges(new THREE.BoxGeometry(1.5, 0.34, 0.9)), []);
  const bus = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0.95, -0.75, 0),
        new THREE.Vector3(0.95, 0.75, 0),
        new THREE.Vector3(-0.95, -0.75, 0),
        new THREE.Vector3(-0.95, 0.75, 0),
      ]),
    [],
  );

  useFrame(() => {
    const t = clock.current.t;
    if (root.current) root.current.rotation.y = -0.55 + Math.sin(t * 0.45) * 0.3;
    leds.current.forEach((m, i) => {
      if (m) m.scale.setScalar(0.035 + 0.025 * Math.max(0, Math.sin(t * 3 + i * 1.7)));
    });
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const p = (t * 0.45 + i * 0.25) % 1;
      m.position.set(i % 2 ? -0.95 : 0.95, -0.75 + p * 1.5, 0);
      m.scale.setScalar(0.05 * Math.sin(p * Math.PI));
    });
  });

  return (
    <group ref={root}>
      {[-0.46, 0, 0.46].map((y, i) => (
        <group key={i} position-y={y}>
          <lineSegments geometry={box} material={i === 1 ? lineMat : faintMat} />
          {[0, 1].map((d) => (
            <mesh
              key={d}
              ref={(m) => {
                leds.current[i * 2 + d] = m;
              }}
              geometry={nodeGeo}
              material={glowMat}
              position={[-0.55 + d * 0.15, 0, 0.46]}
            />
          ))}
        </group>
      ))}
      <lineSegments geometry={bus} material={faintMat} />
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            pulses.current[i] = m;
          }}
          geometry={nodeGeo}
          material={glowMat}
        />
      ))}
    </group>
  );
}

// --- Cloud: particle cloud with orbit rings ------------------------------
function CloudIcon({ slug }: IconProps) {
  const clock = useIconClock(slug);
  const cloud = useRef<THREE.Points>(null);
  const orbit = useRef<THREE.Group>(null);
  const sat = useRef<THREE.Mesh>(null);
  const points = useMemo(() => {
    const rng = createRng(11);
    const blobs: [number, number, number, number][] = [
      [-0.45, -0.05, 0, 0.42],
      [0.08, 0.15, 0, 0.55],
      [0.55, -0.05, 0, 0.38],
    ];
    const pts: number[] = [];
    while (pts.length < 420 * 3) {
      const [cx, cy, cz, r] = blobs[Math.floor(rng() * blobs.length)];
      const u = rng() * 2 - 1;
      const th = rng() * Math.PI * 2;
      const rr = r * Math.cbrt(rng());
      const x = cx + rr * Math.sqrt(1 - u * u) * Math.cos(th);
      const y = cy + rr * u;
      const z = cz + rr * Math.sqrt(1 - u * u) * Math.sin(th) * 0.7;
      if (y < -0.32) continue; // flat base, like a cloud
      pts.push(x, y, z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const pointsMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: GOLD,
        size: 0.022,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.9,
      }),
    [],
  );
  const ring = useMemo(() => circlePoints(1.15), []);

  useFrame(() => {
    const t = clock.current.t;
    if (cloud.current) cloud.current.rotation.y = t * 0.3;
    if (orbit.current) orbit.current.rotation.z = t * 0.5;
    if (sat.current) sat.current.position.set(1.15, 0, 0);
  });

  return (
    <group>
      <points ref={cloud} geometry={points} material={pointsMat} />
      <group rotation={[1.25, 0.2, 0]}>
        <group ref={orbit}>
          <lineLoop geometry={ring} material={faintMat} />
          <mesh ref={sat} geometry={nodeGeo} material={glowMat} scale={0.06} />
        </group>
      </group>
      <lineLoop geometry={ring} material={faintMat} rotation={[1.0, -0.6, 0]} scale={0.88} />
    </group>
  );
}

// --- Digital marketing: rising bar graph with a trend line ---------------
function MarketingIcon({ slug }: IconProps) {
  const clock = useIconClock(slug);
  const root = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.LineSegments | null)[]>([]);
  const unitBox = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    return edges(g);
  }, []);
  const trend = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(5 * 3), 3));
    return g;
  }, []);
  const base = [0.35, 0.6, 0.8, 1.1, 1.45];

  useFrame(() => {
    const t = clock.current.t;
    if (root.current) root.current.rotation.y = -0.45 + Math.sin(t * 0.5) * 0.25;
    const pos = trend.attributes.position as THREE.BufferAttribute;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = base[i] * (0.8 + 0.2 * Math.sin(t * 1.6 - i * 0.7));
      b.scale.set(0.22, h, 0.22);
      pos.setXYZ(i, b.position.x, -0.8 + h + 0.12, 0);
    });
    pos.needsUpdate = true;
  });

  return (
    <group ref={root}>
      {base.map((_, i) => (
        <lineSegments
          key={i}
          ref={(b) => {
            bars.current[i] = b;
          }}
          geometry={unitBox}
          material={i === base.length - 1 ? lineMat : faintMat}
          position={[-0.8 + i * 0.4, -0.8, 0]}
        />
      ))}
      <lineLoop geometry={trend} material={lineMat} />
    </group>
  );
}

const ICONS: Record<ServiceIconKey, ComponentType<IconProps>> = {
  agents: AgentsIcon,
  web: WebIcon,
  app: AppIcon,
  backend: BackendIcon,
  cloud: CloudIcon,
  marketing: MarketingIcon,
};

const { degToRad } = THREE.MathUtils;

/** Mirrors the card's CSS rotate / rotateX / rotateY onto the icon. */
function FollowCard({
  card,
  children,
}: {
  card: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const el = card.current;
    const g = group.current;
    if (!el || !g) return;
    const get = gsap.getProperty(el);
    // CSS y points down and its rotate() is clockwise: flip x and z.
    g.rotation.set(
      -degToRad(Number(get("rotationX")) || 0),
      degToRad(Number(get("rotationY")) || 0),
      -degToRad(Number(get("rotation")) || 0),
    );
  });
  return <group ref={group}>{children}</group>;
}

/** Drop-in for a card's icon well: a tracked <View> rendering one icon. */
export function ServiceIconView({
  icon,
  slug,
  card,
}: {
  icon: ServiceIconKey;
  slug: string;
  card: RefObject<HTMLElement | null>;
}) {
  const Icon = ICONS[icon];
  return (
    <View className="absolute inset-0">
      <PerspectiveCamera makeDefault position={[0, 0, 4.4]} fov={35} />
      <FollowCard card={card}>
        <Icon slug={slug} />
      </FollowCard>
    </View>
  );
}
