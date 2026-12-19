"use client";

import { forwardRef, useMemo } from "react";
import * as THREE from "three";
import { LOGO_DIAMOND, LOGO_STROKES, LOGO_STROKE_WIDTH, type Point } from "@/lib/logo";

/** Logo units (100-box) → mesh units. The parent group scales it into the scene. */
const BEVEL = 1.1;
const DEPTH = 3.2;

const toShape = ([x, y]: Point) => new THREE.Vector2(x - 50, 50 - y);

/** A stroke with round end caps, inset by the bevel so the final width matches the SVG. */
function capsule(from: Point, to: Point, width: number) {
  const a = toShape(from);
  const b = toShape(to);
  const r = width / 2;
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const n = new THREE.Vector2(-Math.sin(ang), Math.cos(ang)).multiplyScalar(r);
  const s = new THREE.Shape();
  s.moveTo(a.x + n.x, a.y + n.y);
  s.lineTo(b.x + n.x, b.y + n.y);
  s.absarc(b.x, b.y, r, ang + Math.PI / 2, ang - Math.PI / 2, true);
  s.lineTo(a.x - n.x, a.y - n.y);
  s.absarc(a.x, a.y, r, ang - Math.PI / 2, ang - (3 * Math.PI) / 2, true);
  return s;
}

function diamond() {
  const pts = LOGO_DIAMOND.map(toShape);
  const c = pts.reduce((acc, p) => acc.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length);
  const inset = pts.map((p) => {
    const d = p.clone().sub(c);
    const len = d.length();
    return c.clone().add(d.multiplyScalar((len - BEVEL * 1.4) / len));
  });
  return new THREE.Shape(inset);
}

export function useLogoGeometries() {
  return useMemo(() => {
    const settings: THREE.ExtrudeGeometryOptions = {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 1.4,
      bevelSize: BEVEL,
      bevelSegments: 6,
      curveSegments: 28,
    };
    const shapes = [
      ...LOGO_STROKES.map((s) => capsule(s.from, s.to, LOGO_STROKE_WIDTH - BEVEL * 2)),
      diamond(),
    ];
    return shapes.map((shape) => {
      const g = new THREE.ExtrudeGeometry(shape, settings);
      g.translate(0, 0, -DEPTH / 2);
      return g;
    });
  }, []);
}

/**
 * The Vedatvaya "V" extruded in gold metal. Geometry is centred on the
 * logo's 100×100 box, so its screen centre matches the SVG mark exactly
 * (that is what the preloader hands over to).
 */
export const LogoMark3D = forwardRef<THREE.Group, { material: THREE.Material }>(function LogoMark3D(
  { material },
  ref,
) {
  const geometries = useLogoGeometries();
  return (
    <group ref={ref}>
      {geometries.map((g, i) => (
        <mesh key={i} geometry={g} material={material} scale={0.01} />
      ))}
    </group>
  );
});
