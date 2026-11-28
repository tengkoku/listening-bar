import * as THREE from 'three';
import { MACHINE_BOUNDS } from '@/lib/machine/geometry';

export interface Insets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface Framing {
  /** Point the camera looks at. */
  target: THREE.Vector3;
  /** Camera distance from the target. */
  distance: number;
  /** Shift of the picture, in CSS px, that puts the machine in the middle of the free space. */
  offsetX: number;
  offsetY: number;
}

const MARGIN = 18;

const MACHINE_BOX = new THREE.Box3(new THREE.Vector3(...MACHINE_BOUNDS.min), new THREE.Vector3(...MACHINE_BOUNDS.max));
const corners = Array.from({ length: 8 }, () => new THREE.Vector3());
const centre = new THREE.Vector3();

function setBox(box: THREE.Box3) {
  const { min, max } = box;
  let i = 0;
  for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) corners[i++].set(x, y, z);
  box.getCenter(centre);
}

const probe = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();

/** Projected extent of the machine, in px, for a camera at `distance` along `dir`. */
function extent(dir: THREE.Vector3, distance: number, fov: number, w: number, h: number) {
  probe.fov = fov;
  probe.aspect = w / h;
  probe.near = 0.01;
  probe.far = 20;
  probe.updateProjectionMatrix();
  probe.position.copy(centre).addScaledVector(dir, distance);
  probe.lookAt(centre);
  probe.updateMatrixWorld();
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const c of corners) {
    v.copy(c).project(probe);
    const px = (v.x * 0.5 + 0.5) * w;
    const py = (0.5 - v.y * 0.5) * h;
    x0 = Math.min(x0, px);
    x1 = Math.max(x1, px);
    y0 = Math.min(y0, py);
    y1 = Math.max(y1, py);
  }
  return { x0, x1, y0, y1 };
}

/**
 * Frame the whole machine, seen along `dir`, inside the part of the screen the controls leave
 * free. The bounding box is generous (it includes the horn's full sweep), so this errs on the
 * side of space around the machine.
 */
export function frameMachine(dir: THREE.Vector3, fov: number, w: number, h: number, insets: Insets): Framing {
  return frameBox(MACHINE_BOX, dir, fov, w, h, insets);
}

/** Frame any box of the model, seen along `dir`, inside the free part of the screen. */
export function frameBox(
  box: THREE.Box3,
  dir: THREE.Vector3,
  fov: number,
  w: number,
  h: number,
  insets: Insets,
  margin = MARGIN,
): Framing {
  setBox(box);
  const freeW = Math.max(120, w - insets.left - insets.right - 2 * margin);
  const freeH = Math.max(120, h - insets.top - insets.bottom - 2 * margin);
  let distance = 2;
  for (let i = 0; i < 4; i++) {
    const e = extent(dir, distance, fov, w, h);
    const k = Math.max((e.x1 - e.x0) / freeW, (e.y1 - e.y0) / freeH);
    distance *= k;
  }
  // never inside or right against the thing being framed
  distance = Math.max(distance, box.getSize(v).length() * 0.75, 0.12);
  const e = extent(dir, distance, fov, w, h);
  const freeCx = insets.left + margin + freeW / 2;
  const freeCy = insets.top + margin + freeH / 2;
  return {
    target: centre.clone(),
    distance,
    offsetX: (e.x0 + e.x1) / 2 - freeCx,
    offsetY: (e.y0 + e.y1) / 2 - freeCy,
  };
}
