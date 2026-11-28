// The rest of the wall: unlit records either side of tonight's six.
// Generated once from a fixed seed so the server and the browser draw the same shelf.

export interface FillerSpine {
  x: number;
  w: number;
  h: number;
  fill: string;
  band: number | null;
}

/** Filler artwork is drawn in units where 200 = one sleeve height. */
export const FILLER_H = 200;
export const FILLER_W = 1000;

const CARD = ['#1d130e', '#24170f', '#170f0b', '#2a1a12', '#1f1410', '#130c09', '#2e1c10', '#211209'];

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(seed: number): FillerSpine[] {
  const rnd = mulberry(seed);
  const out: FillerSpine[] = [];
  let x = 0;
  while (x < FILLER_W) {
    const w = 4 + rnd() * 6;
    const h = FILLER_H - rnd() * rnd() * 16;
    out.push({
      x,
      w,
      h,
      fill: CARD[Math.floor(rnd() * CARD.length)],
      band: rnd() < 0.22 ? 20 + rnd() * 60 : null,
    });
    x += w + 0.7;
  }
  return out;
}

export const FILLER_LEFT = build(1905);
export const FILLER_RIGHT = build(1925);
