/* Point clouds the particle stage morphs between. Units: roughly -1.3 to 1.3, y up. */
export interface Cloud {
  positions: Float32Array;
  colors: Float32Array;
}
type Vec = [number, number, number];
type Point = { at: Vec; color: Vec };

const hex = (value: string): Vec => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as Vec;
const BLUE = hex('#2874C8');
const ELECTRIC = hex('#449BFF');
const ARCTIC = hex('#B9DAFF');
const TEAL = hex('#35D4B4');
const GOLD = hex('#F3C46B');
const AMBER = hex('#D9963A');
const LEAF = hex('#178B79');

const mix = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* Same page, same shapes: a small seeded generator keeps every visit identical. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
type Random = () => number;

/* Evenly spread points over the visible faces of a box. */
const onBox = (r: Random, x: number, y: number, z: number, w: number, h: number, d: number): Vec => {
  const side = (w + d) * h * 2;
  const pick = r() * (side + w * d);
  if (pick > side) return [x + (r() - 0.5) * w, y + h, z + (r() - 0.5) * d];
  const along = r() * (w + d) * 2;
  const up = y + r() * h;
  if (along < w) return [x - w / 2 + along, up, z + d / 2];
  if (along < w + d) return [x + w / 2, up, z + d / 2 - (along - w)];
  if (along < 2 * w + d) return [x + w / 2 - (along - w - d), up, z - d / 2];
  return [x - w / 2, up, z - d / 2 + (along - 2 * w - d)];
};

const snap = (value: number, step: number) => Math.round(value / step) * step;

const scatter = (r: Random): Point => {
  const angle = r() * Math.PI * 2;
  const radius = 0.7 + Math.pow(r(), 0.6) * 2.6;
  return {
    at: [Math.cos(angle) * radius, (r() - 0.5) * 2.8, Math.sin(angle) * radius * 0.7],
    color: r() < 0.2 ? TEAL : mix(BLUE, ARCTIC, r()),
  };
};

/* Business Suite: an invoice beside rising sales. */
const ledger = (r: Random): Point => {
  const part = r();
  if (part < 0.5) {
    const w = 1.05,
      h = 1.7,
      left = -1.25,
      bottom = -0.85;
    const z = (r() - 0.5) * 0.05;
    const kind = r();
    if (kind < 0.34) {
      const edge = r() * (w + h) * 2;
      const at: Vec = edge < w ? [left + edge, bottom, z] : edge < 2 * w ? [left + edge - w, bottom + h, z] : edge < 2 * w + h ? [left, bottom + edge - 2 * w, z] : [left + w, bottom + edge - 2 * w - h, z];
      return { at, color: ELECTRIC };
    }
    if (kind < 0.5) return { at: [left + 0.12 + r() * 0.42, bottom + h - 0.14 - r() * 0.15, z], color: BLUE };
    if (kind < 0.62) return { at: [left + w - 0.4 + r() * 0.28, bottom + 0.12 + r() * 0.13, z], color: TEAL };
    const row = Math.floor(r() * 6);
    const amount = r() < 0.35;
    return {
      at: [amount ? left + w - 0.32 + r() * 0.2 : left + 0.12 + r() * (0.36 + ((row * 37) % 20) / 100), bottom + 0.4 + row * 0.155 + (r() - 0.5) * 0.035, z],
      color: amount ? ARCTIC : mix(BLUE, ARCTIC, 0.55),
    };
  }
  if (part < 0.92) {
    const bar = Math.floor(r() * 5);
    const height = [0.5, 0.78, 0.68, 1.06, 1.42][bar];
    const at = onBox(r, 0.18 + bar * 0.27, -0.85, 0, 0.18, height, 0.18);
    return { at, color: mix(BLUE, bar === 4 ? TEAL : ELECTRIC, (at[1] + 0.85) / height) };
  }
  const t = r() * 4;
  const heights = [0.5, 0.78, 0.68, 1.06, 1.42];
  const i = Math.min(3, Math.floor(t));
  const y = heights[i] + (heights[i + 1] - heights[i]) * (t - i);
  return { at: [0.18 + t * 0.27, -0.85 + y + 0.18, 0.02], color: TEAL };
};

/* Mill: ears of wheat. */
const EARS = [
  { x: 0, lean: 0.05, top: 1.2, z: 0.12 },
  { x: -0.42, lean: -0.34, top: 0.92, z: -0.12 },
  { x: 0.42, lean: 0.36, top: 0.98, z: -0.05 },
];
const wheat = (r: Random): Point => {
  const ear = EARS[Math.floor(r() * EARS.length)];
  const base = -1.1;
  const span = ear.top - base;
  const curve = (t: number): Vec => [ear.x * t * 0.55 + ear.lean * t * t, base + span * t, ear.z * t];
  const part = r();
  if (part < 0.1) {
    const [x, y, z] = curve(r() * 0.66);
    return { at: [x + (r() - 0.5) * 0.025, y, z + (r() - 0.5) * 0.025], color: mix(LEAF, AMBER, r() * 0.7) };
  }
  if (part < 0.18) {
    const t = r();
    const side = ear.lean >= 0.3 || (ear.lean > 0 && r() < 0.5) ? 1 : -1;
    const [x, y, z] = curve(0.22);
    return { at: [x + side * t * 0.5, y + Math.sin(t * 2.3) * 0.3 + (r() - 0.5) * 0.07 * (1 - t), z + (r() - 0.5) * 0.06], color: mix(LEAF, TEAL, t) };
  }
  // Kernels sit in pairs up the ear, each a small tilted grain with a bristle.
  const rows = 9;
  const row = Math.floor(r() * (rows + 0.5));
  const side = row >= rows ? 0 : r() < 0.5 ? -1 : 1;
  const [cx, cy, cz] = curve(0.5 + ((row + (side > 0 ? 0.45 : 0)) / rows) * 0.46);
  const size = 1 - Math.abs(row / rows - 0.35) * 0.4;
  const tilt = -side * 0.62 - ear.lean * 0.5;
  const reach = side * 0.088 * size;
  if (part > 0.9) {
    const far = r();
    return { at: [cx + reach * 1.5 + side * far * 0.13, cy + 0.09 + far * 0.36, cz], color: mix(AMBER, ARCTIC, 0.25 + far * 0.4) };
  }
  const u = r() * Math.PI * 2;
  const v = Math.acos(2 * r() - 1);
  const px = Math.sin(v) * Math.cos(u) * 0.05 * size;
  const py = Math.cos(v) * 0.105 * size;
  const pz = Math.sin(v) * Math.sin(u) * 0.05 * size;
  return {
    at: [cx + reach + px * Math.cos(tilt) - py * Math.sin(tilt), cy + px * Math.sin(tilt) + py * Math.cos(tilt), cz + pz],
    // Darker at the root of each grain, so every grain stands apart.
    color: mix(mix(AMBER, [0.35, 0.2, 0.06], 0.45), GOLD, Math.min(1, (Math.cos(v) + 1) * 0.62)),
  };
};

/* Realty: a small skyline with lit windows. */
const TOWERS: [number, number, number, number, number][] = [
  [-0.95, 0.1, 0.4, 0.4, 0.95],
  [-0.42, -0.12, 0.46, 0.44, 1.65],
  [0.12, 0.2, 0.42, 0.4, 1.15],
  [0.62, -0.1, 0.44, 0.42, 2.0],
  [1.1, 0.2, 0.32, 0.36, 0.75],
];
const skyline = (r: Random): Point => {
  if (r() < 0.1) return { at: [snap((r() - 0.5) * 2.9, 0.12), -1.02, snap((r() - 0.5) * 1.3, 0.12)], color: mix(BLUE, ELECTRIC, 0.3) };
  const total = TOWERS.reduce((sum, [, , w, d, h]) => sum + (w + d) * h, 0);
  let pick = r() * total;
  const tower = TOWERS.find(([, , w, d, h]) => (pick -= (w + d) * h) <= 0) ?? TOWERS[0];
  const [x, z, w, d, h] = tower;
  const at = onBox(r, x, -1, z, w, h, d);
  at[1] = Math.min(-1 + h, -1 + snap(at[1] + 1, 0.075));
  const lit = r();
  return { at, color: lit < 0.1 ? GOLD : lit < 0.2 ? TEAL : mix(BLUE, ARCTIC, 0.15 + ((at[1] + 1) / 2) * 0.6) };
};

/* The AARTHA mark: hexagon and letter A. */
const mark = (r: Random): Point => {
  const depth = (r() - 0.5) * 0.16;
  if (r() < 0.55) {
    const side = Math.floor(r() * 6);
    const t = r();
    const corner = (i: number): [number, number] => [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)];
    const [ax, ay] = corner(side);
    const [bx, by] = corner(side + 1);
    const radius = 1.14 + r() * 0.1;
    const at: Vec = [(ax + (bx - ax) * t) * radius, (ay + (by - ay) * t) * radius, depth];
    return { at, color: mix(ELECTRIC, BLUE, (at[1] + 1.2) / 2.4) };
  }
  const part = r();
  const thick = (r() - 0.5) * 0.17;
  if (part < 0.8) {
    const t = r();
    const side = part < 0.4 ? -1 : 1;
    return { at: [side * (1 - t) * 0.54 + thick, -0.62 + t * 1.24, depth], color: mix(ARCTIC, [1, 1, 1], r()) };
  }
  const t = r();
  return { at: [-0.5 + t * 0.8, -0.42 + t * 0.36 + (r() - 0.5) * 0.11, depth + 0.05], color: mix(ELECTRIC, TEAL, t) };
};

/* Copies are drawn smaller where a shape has fine detail. */
export const SIZES = [1, 0.92, 0.62, 0.86, 1];
export const SHAPES = [scatter, ledger, wheat, skyline, mark];

export function buildClouds(count: number): Cloud[] {
  return SHAPES.map((shape, index) => {
    const r = seeded(index * 977 + 11);
    const points = Array.from({ length: count }, () => shape(r));
    // Neighbours stay neighbours, so shapes flow into each other instead of exploding.
    points.sort((a, b) => a.at[0] + a.at[1] * 0.35 - b.at[0] - b.at[1] * 0.35);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    points.forEach((point, i) => {
      positions.set(point.at, i * 3);
      colors.set(point.color, i * 3);
    });
    return { positions, colors };
  });
}
