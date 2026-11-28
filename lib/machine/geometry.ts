// Where the moving parts of the gramophone are, in the exported model's coordinates
// (glTF: metres, +Y up). Read from gramophone/blender/gramophone.blend on 15 Nov 2026.
// Points on the horizontal plane are written [x, z].

export type XZ = readonly [number, number];

export const MODEL_URL = '/models/gramophone.glb';
export const DRACO_PATH = '/draco/';

// the record and turntable
export const RECORD_CENTER: XZ = [-0.025, -0.015];
export const RECORD_TOP_Y = 0.1858;
export const RECORD_RADIUS = 0.127; // a 10-inch disc
export const PLATTER_RADIUS = 0.13;

// the tone arm swings on a vertical post at the back of the board and lifts at its socket
export const ARM_POST: XZ = [-0.0009, 0.1433];
export const ARM_SOCKET = [0.0016, 0.2435, 0.1285] as const;
export const NEEDLE_BASE: XZ = [0.0616, 0.035]; // needle tip in the exported pose (in the groove)
export const SOUNDBOX_BASE = [0.0572, 0.2435, 0.0256] as const;
export const ARM_REST: XZ = [0.128, 0.096]; // the forked cradle on the arm rest

// the crank turns on a shaft through the right-hand wall, along the X axis
export const CRANK_AXIS = [0.165, 0.096, 0.05] as const;
export const CRANK_GRIP = [0.214, 0.0485, 0.0203] as const;

// the brake arm swings on a post at the front of the board
export const BRAKE_POST: XZ = [0.062, -0.15];
export const BRAKE_PAD_BASE: XZ = [0.032, -0.1445];
const BRAKE_PAD_HALF = 0.004;

// the speed lever slides in a slot along Z; the model's pose is 78 rpm
export const SPEED_LEVER_78_Z = -0.0708;
export const SPEED_Z_PER_RPM = -0.0034;

// radii of the groove: lead-in, first and last bar of music, locked run-out groove
export const GROOVE = { leadIn: 0.1225, start: 0.119, end: 0.057, runOut: 0.0495 } as const;

// angles the arm is raised by: clear of the record, and resting on its cradle
export const ARM_LIFT_UP = 0.13;
export const ARM_LIFT_REST = 0.085;

const dist = (a: XZ, b: XZ) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * The angle to set on a Y-rotation about `pivot` that carries `from` onto the direction of `to`.
 * three.js turns (x, z) by +a into (x cos a + z sin a, -x sin a + z cos a).
 */
export function angleTo(from: XZ, to: XZ, pivot: XZ): number {
  const a0 = Math.atan2(from[1] - pivot[1], from[0] - pivot[0]);
  const a1 = Math.atan2(to[1] - pivot[1], to[0] - pivot[0]);
  return wrap(-(a1 - a0));
}

/**
 * The swing about `pivot` that puts `point` at distance `radius` from `centre`,
 * choosing the solution nearest the model's own pose.
 */
export function swingFor(point: XZ, pivot: XZ, centre: XZ, radius: number): number {
  const L = dist(point, pivot);
  const d = dist(pivot, centre);
  const a = (L * L - radius * radius + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L * L - a * a));
  const ex = (centre[0] - pivot[0]) / d;
  const ez = (centre[1] - pivot[1]) / d;
  const mx = pivot[0] + a * ex;
  const mz = pivot[1] + a * ez;
  const s1: XZ = [mx - h * ez, mz + h * ex];
  const s2: XZ = [mx + h * ez, mz - h * ex];
  const a1 = angleTo(point, s1, pivot);
  const a2 = angleTo(point, s2, pivot);
  return Math.abs(a1) < Math.abs(a2) ? a1 : a2;
}

export const armAngleFor = (radius: number) => swingFor(NEEDLE_BASE, ARM_POST, RECORD_CENTER, radius);

export const ARM_REST_ANGLE = angleTo([SOUNDBOX_BASE[0], SOUNDBOX_BASE[2]], ARM_REST, ARM_POST);

export const BRAKE_ON_ANGLE = swingFor(BRAKE_PAD_BASE, BRAKE_POST, RECORD_CENTER, PLATTER_RADIUS + BRAKE_PAD_HALF);

/** Horizontal axis the arm lifts about: perpendicular to the arm, through its socket. */
export const ARM_LIFT_AXIS = (() => {
  const dx = SOUNDBOX_BASE[0] - ARM_SOCKET[0];
  const dz = SOUNDBOX_BASE[2] - ARM_SOCKET[2];
  const n = Math.hypot(dx, dz);
  // the sign is chosen so a positive angle raises the soundbox
  return [-dz / n, 0, dx / n] as const;
})();

// The arrival shot looks down at the record from this far off vertical, along the final view's
// direction, so the horn (which arches over the turntable) never comes between them.
// The record sheet squashes its record by cos(ARRIVAL_TILT) so the hand-over lines up.
export const ARRIVAL_TILT = 0.5;

// The whole machine, for framing the camera.
export const MACHINE_BOUNDS = { min: [-0.394, -0.03, -0.219], max: [0.227, 0.734, 0.171] } as const;
