// Geometry of the shelf: records stand edge-on, the centred one turns to face.
// One number, `s`, is the shelf position (0 = first record centred). Everything derives from it.

export interface Dims {
  /** Sleeve side, px. */
  S: number;
  /** Spine thickness, px. */
  t: number;
  /** Gap between neighbouring spines, px. */
  g: number;
  /** Distance between spine centres at rest. */
  pitch: number;
  /** Extra room the row opens up around the turned record. */
  K: number;
  /** How far the turned record comes forward. */
  pop: number;
  /** Baseline (ledge line) from the top of the stage, px. */
  base: number;
  /** Pixels of drag that move the shelf by one record. */
  dragStep: number;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function smoothstep(x: number): number {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

/** How turned a record is: 1 when centred, 0 once it is a full place away. */
export function turn(r: number): number {
  return smoothstep(1 - Math.abs(r));
}

/** Parting of the row: eases from -0.5 to 0.5 across the centred place, flat beyond it. */
export function part(r: number): number {
  if (r >= 1) return 0.5;
  if (r <= -1) return -0.5;
  return 0.5 * Math.sin((r * Math.PI) / 2);
}

export function computeDims(w: number, h: number): Dims {
  // on a phone the sleeve stays narrow enough that neighbouring spines remain in view
  const S = Math.round(clamp(Math.min(h * 0.47, w * 0.64), 150, 480));
  const t = Math.round(S * 0.085);
  const g = Math.max(2, Math.round(S * 0.008));
  const margin = S * 0.075;
  const pitch = t + g;
  const K = S + 2 * margin - t - 2 * g;
  const base = Math.round(Math.max(S + 104, h * 0.61));
  return { S, t, g, pitch, K, pop: S * 0.1, base, dragStep: S * 0.42 };
}

/** Horizontal offset of place `u` from the stage centre when the shelf is at `s`. */
export function placeX(u: number, s: number, d: Dims): number {
  const r = u - s;
  return r * d.pitch + d.K * part(r);
}
