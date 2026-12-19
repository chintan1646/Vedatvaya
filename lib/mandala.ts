/**
 * The mandala / Sri-Yantra-like figure, as plain 2D shapes in a unit box
 * (y up, centre at 0,0, outer gates at about ±1.25).
 * Used by the particle sampler (3D hero) and MandalaSVG (static fallback),
 * so the two always look the same.
 */
import type { Point } from "./logo";
import type { Rng } from "./random";

export type MandalaShape =
  | { kind: "circle"; r: number; weight?: number }
  | { kind: "polyline"; pts: Point[]; closed?: boolean; weight?: number }
  | { kind: "quad"; p0: Point; p1: Point; p2: Point; weight?: number };

const polar = (r: number, a: number): Point => [r * Math.cos(a), r * Math.sin(a)];

function triangles(out: MandalaShape[]) {
  const R = 0.6;
  const tri = (base: number, apex: number) => {
    const h = Math.abs(apex - base);
    const w = Math.min(h * 0.62, Math.sqrt(Math.max(R * R - base * base, 1e-4)));
    out.push({
      kind: "polyline",
      closed: true,
      weight: 1.3,
      pts: [
        [-w, base],
        [w, base],
        [0, apex],
      ],
    });
  };
  // Four upward (Shiva) and five downward (Shakti) triangles.
  for (const [b, a] of [
    [-0.4, 0.6],
    [-0.22, 0.42],
    [-0.06, 0.26],
    [0.06, 0.15],
  ])
    tri(b, a);
  for (const [b, a] of [
    [0.42, -0.6],
    [0.3, -0.44],
    [0.18, -0.3],
    [0.06, -0.18],
    [-0.02, -0.1],
  ])
    tri(b, a);
}

function petals(out: MandalaShape[], n: number, rBase: number, rTip: number) {
  const d = Math.PI / n;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2 + Math.PI / 2;
    const left = polar(rBase, t - d);
    const right = polar(rBase, t + d);
    const tip = polar(rTip, t);
    out.push({
      kind: "quad",
      p0: left,
      p1: polar(rTip * 0.97, t - d * 0.55),
      p2: tip,
      weight: 1.1,
    });
    out.push({
      kind: "quad",
      p0: tip,
      p1: polar(rTip * 0.97, t + d * 0.55),
      p2: right,
      weight: 1.1,
    });
  }
}

/** Square enclosure (bhupura) with a gate in the middle of each side. */
function bhupura(out: MandalaShape[], s: number, gate = 0.16, depth = 0.09) {
  const side: Point[] = [
    [-s, s],
    [-gate, s],
    [-gate, s + depth],
    [gate, s + depth],
    [gate, s],
    [s, s],
  ];
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    out.push({
      kind: "polyline",
      weight: 0.8,
      pts: side.map(([x, y]) => [x * c - y * sn, x * sn + y * c] as Point),
    });
  }
}

export function mandalaShapes(): MandalaShape[] {
  const s: MandalaShape[] = [];
  triangles(s);
  s.push({ kind: "circle", r: 0.64 }, { kind: "circle", r: 0.68 });
  petals(s, 8, 0.68, 0.84);
  s.push({ kind: "circle", r: 0.86 });
  petals(s, 16, 0.86, 0.98);
  s.push(
    { kind: "circle", r: 1.0, weight: 0.8 },
    { kind: "circle", r: 1.03, weight: 0.8 },
    { kind: "circle", r: 1.06, weight: 0.8 },
  );
  bhupura(s, 1.16);
  return s;
}

const quadAt = (p0: Point, p1: Point, p2: Point, t: number): Point => {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
};

const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function polyPoints(shape: MandalaShape): Point[] {
  if (shape.kind === "polyline") return shape.closed ? [...shape.pts, shape.pts[0]] : shape.pts;
  if (shape.kind === "quad") {
    return Array.from({ length: 17 }, (_, i) => quadAt(shape.p0, shape.p1, shape.p2, i / 16));
  }
  return [];
}

function shapeLength(shape: MandalaShape) {
  if (shape.kind === "circle") return Math.PI * 2 * shape.r;
  const pts = polyPoints(shape);
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]);
  return len;
}

function pointOnPolyline(pts: Point[], t: number): Point {
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = dist(pts[i - 1], pts[i]);
    lens.push(l);
    total += l;
  }
  let target = t * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : target / lens[i];
      const a = pts[i];
      const b = pts[i + 1];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    target -= lens[i];
  }
  return pts[pts.length - 1];
}

/**
 * Spread `count` points along the shapes, proportional to length × weight,
 * evenly spaced with a little jitter so the line-work stays crisp.
 */
export function sampleMandala(count: number, rng: Rng, jitter = 0.005): Float32Array {
  const shapes = mandalaShapes();
  const weights = shapes.map((s) => shapeLength(s) * (s.weight ?? 1));
  const total = weights.reduce((a, b) => a + b, 0);
  const out = new Float32Array(count * 2);
  let idx = 0;

  shapes.forEach((shape, si) => {
    const n = si === shapes.length - 1 ? count - idx : Math.round((weights[si] / total) * count);
    const pts = polyPoints(shape);
    for (let i = 0; i < n && idx < count; i++) {
      const t = (i + rng() * 0.7) / n;
      let p: Point;
      if (shape.kind === "circle") p = polar(shape.r, t * Math.PI * 2);
      else p = pointOnPolyline(pts, t);
      out[idx * 2] = p[0] + (rng() - 0.5) * jitter;
      out[idx * 2 + 1] = p[1] + (rng() - 0.5) * jitter;
      idx++;
    }
  });
  return out;
}
