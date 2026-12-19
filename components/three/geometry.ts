/**
 * Builds the two particle targets for the hero morph:
 *   A — the mandala (flat, from lib/mandala)
 *   B — a layered 3D neural network (nodes + edges)
 * Each particle i travels from A[i] to B[i]. Both sets are sorted by polar
 * angle, so the yantra "unrolls" into the network instead of scrambling.
 */
import { sampleMandala } from "@/lib/mandala";
import { createRng, gaussian, type Rng } from "@/lib/random";

/** World units per mandala unit. Outer gates land at about ±2.7. */
export const MANDALA_SCALE = 2.15;

type V3 = [number, number, number];

export type NeuralNet = {
  nodes: V3[];
  edges: [number, number][];
};

export function buildNeuralNet(rng: Rng): NeuralNet {
  const layers = [5, 8, 10, 8, 5];
  const width = 5.0;
  const nodes: V3[] = [];
  const layerIdx: number[][] = [];

  layers.forEach((n, l) => {
    const ids: number[] = [];
    const x0 = -width / 2 + (width * l) / (layers.length - 1);
    for (let j = 0; j < n; j++) {
      const y = (j / (n - 1) - 0.5) * (n - 1) * 0.3 + (rng() - 0.5) * 0.12;
      const x = x0 + (rng() - 0.5) * 0.25 - y * y * 0.08;
      const z = (rng() - 0.5) * 1.6;
      ids.push(nodes.length);
      nodes.push([x, y, z]);
    }
    layerIdx.push(ids);
  });

  const edges: [number, number][] = [];
  for (let l = 0; l < layerIdx.length - 1; l++) {
    for (const a of layerIdx[l]) {
      const next = [...layerIdx[l + 1]].sort(
        (p, q) => Math.abs(nodes[p][1] - nodes[a][1]) - Math.abs(nodes[q][1] - nodes[a][1]),
      );
      const pool = next.slice(0, 5);
      const k = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < k && pool.length; i++) {
        const pick = pool.splice(Math.floor(rng() * pool.length), 1)[0];
        edges.push([a, pick]);
      }
    }
  }
  return { nodes, edges };
}

export type MorphData = {
  count: number;
  positions: Float32Array; // mandala, vec3
  targets: Float32Array; // neural net, vec3
  rand: Float32Array; // vec4 per particle
  lines: { positions: Float32Array; t: Float32Array; seed: Float32Array };
};

const angle = (x: number, y: number) => Math.atan2(y, x);

export function buildMorphData(count: number, seed = 7): MorphData {
  const rng = createRng(seed);
  const dustCount = Math.round(count * 0.06);
  const binduCount = Math.round(count * 0.02);
  const shapeCount = count - dustCount - binduCount;
  const mainCount = count - dustCount;

  // --- A: mandala -------------------------------------------------------
  const flat = sampleMandala(shapeCount, rng);
  const a: V3[] = [];
  for (let i = 0; i < shapeCount; i++) {
    a.push([flat[i * 2] * MANDALA_SCALE, flat[i * 2 + 1] * MANDALA_SCALE, (rng() - 0.5) * 0.04]);
  }
  for (let i = 0; i < binduCount; i++) {
    a.push([gaussian(rng) * 0.05, gaussian(rng) * 0.05, gaussian(rng) * 0.03]);
  }
  a.sort((p, q) => angle(p[0], p[1]) - angle(q[0], q[1]));

  // --- B: neural net ----------------------------------------------------
  const net = buildNeuralNet(rng);
  const b: V3[] = [];
  const nodeCount = Math.round(mainCount * 0.3);
  for (let i = 0; i < nodeCount; i++) {
    const n = net.nodes[i % net.nodes.length];
    const s = 0.035 + rng() * 0.04;
    b.push([n[0] + gaussian(rng) * s, n[1] + gaussian(rng) * s, n[2] + gaussian(rng) * s]);
  }
  const edgeLens = net.edges.map(([p, q]) => {
    const A = net.nodes[p];
    const B = net.nodes[q];
    return Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
  });
  const totalLen = edgeLens.reduce((x, y) => x + y, 0);
  const edgeCount = mainCount - nodeCount;
  let placed = 0;
  net.edges.forEach(([p, q], ei) => {
    const n =
      ei === net.edges.length - 1
        ? edgeCount - placed
        : Math.round((edgeLens[ei] / totalLen) * edgeCount);
    const A = net.nodes[p];
    const B = net.nodes[q];
    for (let i = 0; i < n && placed < edgeCount; i++) {
      const t = rng();
      const j = 0.012;
      b.push([
        A[0] + (B[0] - A[0]) * t + gaussian(rng) * j,
        A[1] + (B[1] - A[1]) * t + gaussian(rng) * j,
        A[2] + (B[2] - A[2]) * t + gaussian(rng) * j,
      ]);
      placed++;
    }
  });
  while (b.length < mainCount) b.push([...net.nodes[b.length % net.nodes.length]] as V3);
  b.sort((p, q) => angle(p[0], p[1]) - angle(q[0], q[1]));

  // --- Dust: shared by both states, drifting a little between them ------
  const positions = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const rand = new Float32Array(count * 4);
  for (let i = 0; i < mainCount; i++) {
    positions.set(a[i], i * 3);
    targets.set(b[i], i * 3);
  }
  for (let i = mainCount; i < count; i++) {
    const r = 3 + rng() * 3.5;
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    const p: V3 = [
      r * Math.sin(ph) * Math.cos(th),
      r * Math.sin(ph) * Math.sin(th) * 0.7,
      r * Math.cos(ph) * 0.6 - 1,
    ];
    positions.set(p, i * 3);
    targets.set([p[0] * 1.08, p[1] * 1.08 + 0.2, p[2]], i * 3);
  }
  for (let i = 0; i < count * 4; i++) rand[i] = rng();

  // --- Lines: one segment per edge, with t=0→1 for the travelling pulse --
  const E = net.edges.length;
  const linePos = new Float32Array(E * 6);
  const lineT = new Float32Array(E * 2);
  const lineSeed = new Float32Array(E * 2);
  net.edges.forEach(([p, q], i) => {
    linePos.set(net.nodes[p], i * 6);
    linePos.set(net.nodes[q], i * 6 + 3);
    lineT[i * 2] = 0;
    lineT[i * 2 + 1] = 1;
    const s = rng();
    lineSeed[i * 2] = s;
    lineSeed[i * 2 + 1] = s;
  });

  return {
    count,
    positions,
    targets,
    rand,
    lines: { positions: linePos, t: lineT, seed: lineSeed },
  };
}
