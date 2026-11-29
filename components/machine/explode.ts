import * as THREE from 'three';
import { ARM_SOCKET, SOUNDBOX_BASE } from '@/lib/machine/geometry';

// The exploded view of "Explore the machine": where every part goes when the machine is pulled
// all the way apart. Metres, in the model's own axes: +Y up, -Z the front, +X the crank side.
//
// It is laid out as an exploded drawing, a column rising from the plinth with the walls pushed
// straight out around it, rather than as a burst from the middle: parts that share a centre
// would not separate, and half of them would go through the bar top.

type Triple = readonly [number, number, number];

export interface Explosion {
  /** Travels with its assembly, in the first part of the slider. */
  group: THREE.Vector3;
  /** Then away from its neighbours. */
  part: THREE.Vector3;
  /** Outward from the part's own shaft. A turning part carries this round with it. */
  radial: THREE.Vector3;
}

/** The assemblies that turn or slide as one: their travel is applied to the whole, not to each part. */
export const CARRIED = {
  spin: [0, 0.58, 0],
  arm: [0, 0.82, 0],
  crank: [0.36, 0.05, 0],
  brake: [0, 0.48, 0],
  lever: [0, 0.48, 0],
} as const satisfies Record<string, Triple>;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** Assemblies part first, then come to pieces; the two overlap. */
export const groupAt = (e: number) => smooth(e / 0.65);
export const partAt = (e: number) => smooth((e - 0.3) / 0.7);

const HORN_AXIS = new THREE.Vector3(-0.56, 0.68, -0.47).normalize();
const HORN_TRAVEL = 0.58;
const BOARD: Triple = CARRIED.brake;
const WALL_OUT = 0.24;
const WALL_UP = 0.05;
const MOTOR_UP = 0.24;

/** Socket to soundbox, along the arm. */
const ARM_AXIS = new THREE.Vector3(SOUNDBOX_BASE[0] - ARM_SOCKET[0], 0, SOUNDBOX_BASE[2] - ARM_SOCKET[2]).normalize();

// The first pattern that matches wins.

/** Horn parts, along the horn from the elbow to the mouth. */
const HORN: [RegExp, number][] = [
  [/^Elbow/, -0.22],
  [/^Coupling/, -0.15],
  [/^(ClampBand|Rivet)/, -0.08],
  [/^MouthBead/, 0.09],
];

/** Soundbox parts, along its axis from the back to the needle; the second figure is height. */
const SOUNDBOX: [RegExp, number, number][] = [
  [/^Back/, 0.08, 0],
  [/^Case/, 0.125, 0],
  [/^Gasket/, 0.17, 0],
  [/^Diaphragm/, 0.2, 0],
  [/^BossScrew/, 0.25, 0],
  [/^Boss/, 0.228, 0],
  [/^FrontRing/, 0.275, 0],
  [/^Screw/, 0.3, 0],
  [/^Lugs/, 0.325, 0],
  [/^PivotPin/, 0.34, 0],
  [/^StylusBar/, 0.36, 0],
  [/^NeedleHolder/, 0.36, -0.025],
  [/^SetScrew/, 0.39, -0.025],
  [/^Needle/, 0.36, -0.055],
];

/** Turntable parts, bottom to top. They turn, so they only ever move straight up. */
const TURNTABLE: [RegExp, number][] = [
  [/^Spindle/, -0.045],
  [/^Platter/, 0.04],
  [/^Felt/, 0.075],
  [/^Record/, 0.125],
  [/^Label/, 0.155],
];

const CABINET: [RegExp, Triple, Triple][] = [
  [/^Plinth/, [0, 0.02, 0], [0, 0, 0]],
  [/^Floor/, [0, 0.07, 0], [0, 0, 0]],
  [/^Wall_Front/, [0, WALL_UP, -WALL_OUT], [0, 0, 0]],
  [/^NamePlate/, [0, WALL_UP, -WALL_OUT], [0, 0, -0.045]],
  [/^PlateRivet/, [0, WALL_UP, -WALL_OUT], [0, 0, -0.075]],
  [/^Wall_Back/, [0, WALL_UP, WALL_OUT], [0, 0, 0]],
  [/^Wall_Left/, [-WALL_OUT, WALL_UP, 0], [0, 0, 0]],
  [/^Wall_Right/, [WALL_OUT, WALL_UP, 0], [0, 0, 0]],
  [/^ArborBush/, [WALL_OUT, WALL_UP, 0], [-0.05, 0, 0]],
  [/^TopMoulding/, BOARD, [0, -0.04, 0]],
  [/^SpindleBush/, BOARD, [0, -0.022, 0]],
  [/^Screw/, BOARD, [0, 0.04, 0]],
  [/^MotorBoard/, BOARD, [0, 0, 0]],
];

/** What stands on the motor board: how far each rises from it. */
const CONTROLS: [RegExp, number][] = [
  [/^ArmRest/, 0.06],
  [/^BrakePost/, 0.02],
  [/^BrakeArm/, 0.05],
  [/^BrakePad/, 0.075],
  [/^NeedleTinClosed_Body/, 0.025],
  [/^NeedleTinClosed_Lid/, 0.055],
  [/^NeedleTinOpen/, 0.025],
  [/^SpareNeedles/, 0.055],
  [/^SpeedLever/, 0.075],
  [/^SpeedScale/, 0.035],
  [/^SpeedSlot/, 0.015],
];

/** The fixed end of the tone arm, on the board. */
const ARM_STAND: [RegExp, number][] = [
  [/^FlangeScrew/, 0.05],
  [/^Flange/, 0.02],
  [/^Post/, 0.07],
  [/^CollarScrew/, 0.18],
  [/^Collar/, 0.13],
];

/** The swinging arm: along the arm, then along the soundbox axis. */
const ARM: [RegExp, number, number][] = [
  [/^Socket/, -0.08, 0],
  [/^ArmTube/, -0.04, 0],
  [/^SwivelBall/, 0, 0],
  [/^Gooseneck/, 0, 0.04],
];

/**
 * Motor parts: the sub-assembly's travel, the part's own, and how many times further from its
 * shaft (or from the middle of the bed, for the frame) it ends up.
 */
const BARREL: Triple = [0, MOTOR_UP + 0.04, 0.17];
const TRAIN: Triple = [0, MOTOR_UP + 0.04, 0];
const GOVERNOR: Triple = [0, MOTOR_UP, -0.14];
const FRAME: Triple = [0, MOTOR_UP, 0];
const REGULATOR: Triple = [-0.02, MOTOR_UP, -0.22];
const LINK: Triple = [0.14, MOTOR_UP, -0.22];
const MOTOR: [RegExp, Triple, Triple, number][] = [
  // the mainspring barrel, along the winding arbor
  [/^GreatWheel/, BARREL, [-0.07, 0, 0], 0],
  [/^GreatRivet/, BARREL, [-0.1, 0, 0], 0.5],
  [/^Grease/, BARREL, [-0.13, 0, 0], 0.6],
  [/^HookRivet/, BARREL, [0, 0, 0], 0.45],
  [/^BarrelCover/, BARREL, [0.13, 0, 0], 0],
  [/^Barrel/, BARREL, [0, 0, 0], 0],
  [/^Mainspring/, BARREL, [0.065, 0, 0], 0],
  [/^Arbor/, BARREL, [0.24, 0, 0], 0],
  [/^Ratchet/, BARREL, [0.33, 0, 0], 0],
  [/^ClickSpring/, BARREL, [0.36, 0.035, 0], 0],
  [/^ClickStud/, BARREL, [0.39, 0.01, 0], 0],
  [/^Click/, BARREL, [0.36, 0.005, 0], 0],
  // the gear train: one shaft lying down, then the spindle standing up
  [/^BevelScrew/, TRAIN, [-0.095, 0, 0], 1.5],
  [/^BevelWheel/, TRAIN, [-0.065, 0, 0], 0],
  [/^InterPinion/, TRAIN, [0.06, 0, 0], 0],
  [/^InterShaft/, TRAIN, [0.14, 0, 0], 0],
  [/^BevelPinion/, TRAIN, [0, 0.01, 0], 0],
  [/^SpindleFoot/, FRAME, [0, -0.025, 0], 0],
  [/^Spindle/, TRAIN, [0, 0.13, 0], 0],
  [/^WormWheelScrew/, TRAIN, [0, 0, 0], 1.5],
  [/^WormWheel/, TRAIN, [0, -0.03, 0], 0],
  [/^WormHub/, TRAIN, [0, -0.052, 0], 0],
  // the governor, along its shaft
  [/^GovWorm/, GOVERNOR, [-0.095, 0, 0], 0],
  [/^GovDisc/, GOVERNOR, [-0.065, 0, 0], 0],
  [/^GovSlideCollar/, GOVERNOR, [-0.035, 0, 0], 0],
  [/^GovLeaf/, GOVERNOR, [0, 0, 0], 1.2],
  [/^GovWeight/, GOVERNOR, [0, 0, 0], 2.4],
  [/^LeafRivet/, GOVERNOR, [0, 0, 0], 3.2],
  [/^GovFixedCollar/, GOVERNOR, [0.04, 0, 0], 0],
  [/^GovCollarPin/, GOVERNOR, [0.04, 0, 0], 4],
  [/^GovShaft/, GOVERNOR, [0.14, 0, 0], 0],
  // the speed regulator and its linkage up to the lever
  [/^GovPad/, REGULATOR, [0, 0.03, 0.03], 0],
  [/^RegScale/, REGULATOR, [0, -0.04, 0], 0],
  [/^ScaleScrewHead/, REGULATOR, [0, -0.02, 0], 0],
  [/^RegPivot/, REGULATOR, [0, -0.03, 0], 0],
  [/^RegKnob/, REGULATOR, [0, 0.035, 0], 0],
  [/^RegLever/, REGULATOR, [0, 0, 0], 0],
  [/^Link_Screw_Lower/, LINK, [0, 0.005, 0], 0.5],
  [/^Link_Screw_Upper/, LINK, [0, 0.085, 0], 0.5],
  [/^Link_LowerBracket/, LINK, [0, -0.025, 0], 0],
  [/^Link_UpperBracket/, LINK, [0, 0.05, 0], 0],
  [/^Link_LowerArm/, LINK, [-0.05, 0, 0], 0],
  [/^Link_UpperArm/, LINK, [0.02, 0.07, 0], 0],
  [/^Link/, LINK, [0, 0, 0], 0],
  // the frame that holds it all
  [/^Bolt_TopArm/, FRAME, [-0.14, 0.04, 0], 0],
  [/^Bolt_TopBracket/, FRAME, [-0.14, 0.055, 0], 0],
  [/^TopBracket/, FRAME, [-0.14, 0, 0], 0],
  // clear of the spindle
  [/^Bolt_Standard_Inter/, FRAME, [0, 0.045, -0.06], 0.7],
  [/^Standard_Inter/, FRAME, [0, 0, -0.06], 0.7],
  [/^Bolt/, FRAME, [0, 0.045, 0], 0.7],
  [/^Standard/, FRAME, [0, 0, 0], 0.7],
  [/^FootScrew/, FRAME, [0, 0.005, 0], 0],
  [/^Rib/, FRAME, [0, -0.025, 0], 0.15],
  [/^Bed/, FRAME, [0, -0.05, 0], 0],
  [/^Foot/, FRAME, [0, -0.085, 0], 0.15],
  [/^HoldDown/, FRAME, [0, -0.12, 0], 0.15],
  [/^MakerPlate/, FRAME, [0, -0.05, -0.05], 0],
  [/^MakerRivet/, FRAME, [0, -0.05, -0.075], 0],
];
const BED_CENTRE = new THREE.Vector3(0.014, 0.027, -0.017);

export interface PartInfo {
  name: string;
  /** Middle of the part on the assembled machine. */
  centre: THREE.Vector3;
  /** The shaft a motor part turns on, if any. */
  shaft?: { at: THREE.Vector3; axis: THREE.Vector3 };
  soundboxAxis: THREE.Vector3;
  clampCentre: THREE.Vector3;
}

/** Outward from a shaft (or any line): the part of `centre - at` square to `axis`. */
const outward = (centre: THREE.Vector3, at: THREE.Vector3, axis: THREE.Vector3, out: THREE.Vector3) => {
  out.subVectors(centre, at);
  return out.addScaledVector(axis, -out.dot(axis));
};

export function explosionOf({ name, centre, shaft, soundboxAxis, clampCentre }: PartInfo): Explosion {
  const x: Explosion = { group: new THREE.Vector3(), part: new THREE.Vector3(), radial: new THREE.Vector3() };
  const [, assembly, t] = /^GRM_([A-Za-z]+)_(.+)$/.exec(name) ?? [];
  if (!assembly) return x;
  const find = <T extends readonly [RegExp, ...unknown[]]>(table: T[]) => table.find(([re]) => re.test(t));

  switch (assembly) {
    case 'Cabinet': {
      const foot = /^Foot/.test(t);
      const row = find(CABINET);
      // the feet stand on the bar, so they slide out from under the plinth
      if (foot) x.part.set(Math.sign(centre.x) * 0.06, 0, Math.sign(centre.z) * 0.06);
      else if (row) {
        x.group.set(...row[1]);
        x.part.set(...row[2]);
      }
      break;
    }
    case 'Controls':
      // the lever and the brake are carried by their own groups
      if (!/^(SpeedLever|BrakeArm|BrakePad)/.test(t)) x.group.set(...BOARD);
      x.part.y = find(CONTROLS)?.[1] ?? 0;
      break;
    case 'Turntable':
      x.part.y = find(TURNTABLE)?.[1] ?? 0;
      break;
    case 'ToneArm': {
      const stand = find(ARM_STAND);
      const arm = find(ARM);
      if (stand) {
        x.group.set(...BOARD);
        x.part.y = stand[1];
      } else if (arm) x.part.copy(ARM_AXIS).multiplyScalar(arm[1]).addScaledVector(soundboxAxis, arm[2]);
      break;
    }
    case 'Soundbox': {
      const row = find(SOUNDBOX);
      if (row) x.part.copy(soundboxAxis).multiplyScalar(row[1]).setY(soundboxAxis.y * row[1] + row[2]);
      break;
    }
    case 'Horn':
      x.group.copy(HORN_AXIS).multiplyScalar(HORN_TRAVEL);
      x.part.copy(HORN_AXIS).multiplyScalar(find(HORN)?.[1] ?? 0);
      if (/^Rivet/.test(t)) outward(centre, clampCentre, HORN_AXIS, x.radial).multiplyScalar(0.5);
      break;
    case 'Crank':
      if (/^(Shaft|Arm|Grip)$/.test(t)) {
        x.part.x = t === 'Shaft' ? 0 : t === 'Arm' ? 0.04 : 0.08;
      } else {
        x.group.set(WALL_OUT, WALL_UP, 0);
        x.part.x = /^Screw/.test(t) ? 0.075 : 0.045;
      }
      break;
    case 'Motor':
    case 'MotorLink': {
      const row = find(MOTOR);
      x.group.set(...(row ? row[1] : FRAME));
      if (!row) break;
      x.part.set(...row[2]);
      if (!row[3]) break;
      if (shaft) outward(centre, shaft.at, shaft.axis, x.radial).multiplyScalar(row[3]);
      else if (row[1] === FRAME) outward(centre, BED_CENTRE, new THREE.Vector3(0, 1, 0), x.radial).multiplyScalar(row[3]);
      break;
    }
  }
  return x;
}
