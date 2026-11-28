import * as THREE from 'three';
import type { RecordData } from '@/lib/records';
import { SLEEVE } from '@/lib/records';

// The herumi house label, painted for the 3D record. It matches components/Disc.tsx.
// The model's label UVs map the paper disc onto the full square, top of the image at v = 0.

const SIZE = 1024;

function sleeveFont(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-sleeve').trim();
  return v || 'Georgia, serif';
}

function paint(canvas: HTMLCanvasElement, record: RecordData) {
  const g = canvas.getContext('2d');
  if (!g) return;
  const c = SIZE / 2;
  const r = SIZE / 2;
  const font = sleeveFont();
  g.clearRect(0, 0, SIZE, SIZE);
  g.fillStyle = SLEEVE.ochre;
  g.fillRect(0, 0, SIZE, SIZE);

  // a little unevenness in the printed paper
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(90,50,10,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * SIZE, Math.random() * SIZE, 2, 2);
  }

  g.strokeStyle = SLEEVE.brown;
  g.lineWidth = 9;
  g.beginPath();
  g.arc(c, c, r * 0.76, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = SLEEVE.brown;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = `400 ${Math.round(r * 0.36)}px ${font}`;
  g.fillText('herumi', c, c - r * 0.3);

  g.font = `400 ${Math.round(r * 0.19)}px ${font}`;
  const side = `SIDE A · ${record.no}`;
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Math.round(r * 0.03)}px`;
  g.fillText(side, c, c + r * 0.58);
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';

  g.font = `italic 400 ${Math.round(r * 0.105)}px ${font}`;
  g.fillText(record.title, c, c + r * 0.3);

  g.fillStyle = SLEEVE.shellac;
  g.beginPath();
  g.arc(c, c, r * 0.05, 0, Math.PI * 2);
  g.fill();
}

export function makeLabelTexture(record: RecordData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  paint(canvas, record);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 8;
  // repaint once the sleeve typeface has arrived, if it had not yet
  const family = sleeveFont();
  if (document.fonts && !document.fonts.check(`400 40px ${family}`)) {
    void document.fonts.load(`400 40px ${family}`).then(() => {
      paint(canvas, record);
      tex.needsUpdate = true;
    });
  }
  return tex;
}
