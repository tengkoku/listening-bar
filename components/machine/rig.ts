import * as THREE from 'three';
import { coverOff, separation } from '@/lib/machine/anatomy';
import {
  ARM_LIFT_AXIS,
  ARM_POST,
  ARM_SOCKET,
  BRAKE_POST,
  CRANK_AXIS,
  RECORD_CENTER,
  SOUNDBOX_BASE,
  SPEED_Z_PER_RPM,
} from '@/lib/machine/geometry';
import { CARRIED, explosionOf, groupAt, partAt, type Explosion } from './explode';
import partsData from '@/lib/machine/parts.json';

// One flat physically based finish per Blender material (the .blend shades them procedurally).
// Values from gramophone/atlas/catalog.js.
const FINISHES: Record<string, { color: string; metalness: number; roughness: number; opacity?: number }> = {
  MAT_AgedBrass: { color: '#b98a35', metalness: 1, roughness: 0.34 },
  MAT_GearBrass: { color: '#cba653', metalness: 1, roughness: 0.3 },
  MAT_EngravedBrass: { color: '#b58f42', metalness: 1, roughness: 0.4 },
  MAT_EngravingFill: { color: '#1b1511', metalness: 0, roughness: 0.8 },
  MAT_NickelPlate: { color: '#dcd9d2', metalness: 1, roughness: 0.2 },
  MAT_PolishedSteel: { color: '#d2d5d9', metalness: 1, roughness: 0.16 },
  MAT_BrightSteel: { color: '#b4b8bd', metalness: 1, roughness: 0.32 },
  MAT_BluedSpring: { color: '#2c3d63', metalness: 1, roughness: 0.36 },
  MAT_JapannedIron: { color: '#16181b', metalness: 0.35, roughness: 0.36 },
  MAT_FumedOak: { color: '#6f4c30', metalness: 0, roughness: 0.56 },
  MAT_OakInner: { color: '#a17d56', metalness: 0, roughness: 0.78 },
  MAT_EbonisedWood: { color: '#191411', metalness: 0, roughness: 0.4 },
  MAT_GreenBaize: { color: '#2f5c43', metalness: 0, roughness: 1 },
  MAT_Shellac: { color: '#0e0d0c', metalness: 0, roughness: 0.28 },
  MAT_RecordLabel: { color: '#ffffff', metalness: 0, roughness: 0.7 },
  MAT_TinplatePrint: { color: '#a63d2e', metalness: 0.55, roughness: 0.42 },
  MAT_TinplateLid: { color: '#b0473a', metalness: 0.55, roughness: 0.42 },
  MAT_Cork: { color: '#a07f58', metalness: 0, roughness: 0.95 },
  MAT_Leather: { color: '#5c3b26', metalness: 0, roughness: 0.85 },
  MAT_Grease: { color: '#6a5a2c', metalness: 0, roughness: 0.45 },
  MAT_Mica: { color: '#dccdaa', metalness: 0, roughness: 0.18, opacity: 0.6 },
  MAT_AgedRubber: { color: '#2b2624', metalness: 0, roughness: 0.9 },
};

/** Turning motor parts: pivot, axis and turns per turn of the record (gramophone/atlas/data/parts.json). */
const SPINS = new Map(
  (partsData.parts as { id: string; spin?: { pivot: number[]; axis: number[]; ratio: number } }[])
    .filter((p) => p.spin && p.id.startsWith('GRM_Motor'))
    .map((p) => [p.id, p.spin!]),
);

// ---------- which part belongs where ----------

const SWINGS = /^GRM_(Soundbox_|ToneArm_(Socket|ArmTube|SwivelBall|Gooseneck)$)/;
const CRANK = /^GRM_Crank_(Shaft|Arm|Grip)$/;
const BRAKE = /^GRM_Controls_Brake(Arm|Pad)$/;
const tail = (name: string) => name.replace(/^GRM_[A-Za-z]+_/, '');

const isHorn = (n: string) => n.startsWith('GRM_Horn_');
const isCollar = (n: string) => /^GRM_ToneArm_Collar/.test(n);
const isSoundbox = (n: string) => n.startsWith('GRM_Soundbox_');
const isPlatter = (n: string) => /^GRM_Turntable_(Platter|Felt|Hub)$/.test(n);
const isRecord = (n: string) => n === 'GRM_Turntable_Record' || n === 'GRM_Turntable_Label';
const isMotor = (n: string) => n.startsWith('GRM_Motor');
const isFrontWall = (n: string) => /^GRM_Cabinet_(Wall_Front|NamePlate|PlateRivet)/.test(n);
const isRightWall = (n: string) => /^GRM_(Cabinet_(Wall_Right|ArborBush)|Crank_(Escutcheon|Screw))/.test(n);
const isLeftWall = (n: string) => n === 'GRM_Cabinet_Wall_Left';
/** Everything on the motor board, which lifts away as one to show the motor. */
const isOnBoard = (n: string) =>
  /^GRM_(Cabinet_(MotorBoard|TopMoulding|Screw|SpindleBush)|Controls_|ToneArm_(Flange|Post))/.test(n) && !BRAKE.test(n);

const isBarrel = (n: string) =>
  isMotor(n) && /^(Arbor|Barrel|BarrelCover|Mainspring|GreatWheel|GreatRivet|HookRivet|Ratchet|Click)/.test(tail(n));
const isTrain = (n: string) =>
  isMotor(n) && /^(InterShaft|InterPinion|BevelWheel|BevelScrew|BevelPinion|Spindle$|WormWheel|WormHub)/.test(tail(n));
const isGovernor = (n: string) => isMotor(n) && /^(Gov|LeafRivet)/.test(tail(n));

/** Inside the soundbox, front to back: how far each part spreads along its axis when opened out. */
function soundboxSpread(n: string): number {
  const t = tail(n);
  if (/^(StylusBar|Needle|NeedleHolder|SetScrew|PivotPin|Lugs)/.test(t)) return 0.05;
  if (/^(FrontRing|Screw)/.test(t)) return 0.036;
  if (/^Gasket/.test(t)) return 0.027;
  if (/^(Diaphragm|Boss)/.test(t)) return 0.018;
  if (/^Back/.test(t)) return -0.012;
  return 0;
}

// how far each assembly travels when it comes away, metres
const HORN_DIR = new THREE.Vector3(-0.56, 0.68, -0.47).normalize();
const HORN_TRAVEL = 0.2;
const ARM_RISE = 0.11;
const SOUNDBOX_OUT = 0.07;
const RECORD_RISE = 0.13;
const PLATTER_RISE = 0.065;
const BOARD_RISE = 0.24;
const WALL_REACH = 0.16;
const COVER_OUT = 0.06;

export type FocusKey =
  | 'whole'
  | 'body'
  | 'horn'
  | 'arm'
  | 'soundbox'
  | 'turntable'
  | 'motor'
  | 'barrel'
  | 'train'
  | 'governor';

export interface Rig {
  /** The parts that never move, and the motor. */
  base: THREE.Group;
  /** Turntable: rotate .rotation.y. */
  spin: THREE.Group;
  /** Record and label, inside the turntable: lowered onto it with .position.y. */
  record: THREE.Group;
  /** Tone arm: swing with .rotation.y. */
  arm: THREE.Group;
  /** Inside the arm: raise with setLift(). */
  lift: THREE.Group;
  crank: THREE.Group;
  brake: THREE.Group;
  lever: THREE.Group;
  /** The spring motor, shown only while the cabinet is open. */
  motor: THREE.Group;
  /** Follows the top of the soundbox, for placing a marker. */
  soundboxTop: THREE.Object3D;
  label: THREE.MeshStandardMaterial;
  /** Which way the top of the printed label faces at rest, as atan2(z, x) in the world. */
  labelUp: number;
  setLift: (angle: number) => void;
  setLever: (rpm: number) => void;
  /** Separate the parts for this anatomy scroll position, and pull everything apart by `e` (0 to 1). */
  applyPose: (p: number, e: number) => void;
  /** Turn the motor's wheels in step with the record. */
  turnMotor: (platterRadians: number) => void;
  /** Part nodes by name, for leader lines. */
  node: (name: string) => THREE.Object3D | undefined;
  /** Bounds of an assembly where it will be at scroll position `p`. */
  boxAt: (key: FocusKey, p: number) => THREE.Box3;
  /** Bounds of the whole machine, together and all the way apart. */
  wholeBox: THREE.Box3;
  explodedBox: THREE.Box3;
  dispose: () => void;
}

/** A group turning about `at`: parts added to the returned inner group keep their place. */
function pivot(at: readonly [number, number, number]): [THREE.Group, THREE.Group] {
  const outer = new THREE.Group();
  outer.position.set(at[0], at[1], at[2]);
  const inner = new THREE.Group();
  inner.position.set(-at[0], -at[1], -at[2]);
  outer.add(inner);
  return [outer, inner];
}

/** An invisible, larger target so small parts are easy to press. */
function hitArea(radius: number, at: readonly [number, number, number]) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 8),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  m.position.set(at[0], at[1], at[2]);
  m.renderOrder = -1;
  return m;
}

export function buildRig(model: THREE.Object3D): Rig {
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  for (const [name, f] of Object.entries(FINISHES)) {
    const m = new THREE.MeshStandardMaterial({ name, color: f.color, metalness: f.metalness, roughness: f.roughness });
    if (f.opacity) {
      m.transparent = true;
      m.opacity = f.opacity;
      m.depthWrite = false;
    }
    materials.set(name, m);
  }
  const label = materials.get('MAT_RecordLabel')!;

  model.updateMatrixWorld(true);

  // bounds of every assembly, measured before anything moves
  const keys: FocusKey[] = ['whole', 'body', 'horn', 'arm', 'soundbox', 'turntable', 'motor', 'barrel', 'train', 'governor'];
  const wallBox = { front: new THREE.Box3(), right: new THREE.Box3(), left: new THREE.Box3() };
  const boxes = Object.fromEntries(keys.map((k) => [k, new THREE.Box3()])) as Record<FocusKey, THREE.Box3>;
  const nodes = new Map<string, THREE.Object3D>();
  const tmp = new THREE.Box3();
  const boxOf = new Map<string, THREE.Box3>();
  const centreOf = new Map<string, THREE.Vector3>();
  for (const node of model.children) {
    const n = node.name;
    nodes.set(n, node);
    tmp.setFromObject(node);
    boxOf.set(n, tmp.clone());
    centreOf.set(n, tmp.getCenter(new THREE.Vector3()));
    if (!isMotor(n)) boxes.whole.union(tmp);
    if (/^GRM_Cabinet_/.test(n)) boxes.body.union(tmp);
    if (isHorn(n)) boxes.horn.union(tmp);
    if (SWINGS.test(n) || isCollar(n)) boxes.arm.union(tmp);
    if (isSoundbox(n)) boxes.soundbox.union(tmp);
    if (isPlatter(n) || isRecord(n)) boxes.turntable.union(tmp);
    if (isMotor(n)) boxes.motor.union(tmp);
    if (isBarrel(n)) boxes.barrel.union(tmp);
    if (isTrain(n)) boxes.train.union(tmp);
    if (isGovernor(n)) boxes.governor.union(tmp);
    if (n === 'GRM_Cabinet_Wall_Front') wallBox.front.copy(tmp);
    if (n === 'GRM_Cabinet_Wall_Right') wallBox.right.copy(tmp);
    if (n === 'GRM_Cabinet_Wall_Left') wallBox.left.copy(tmp);
  }
  // the three walls facing the room fold down outward on their bottom edges, as a box opens
  const hinges = {
    front: { at: new THREE.Vector3(0, wallBox.front.min.y, wallBox.front.min.z), axis: new THREE.Vector3(1, 0, 0), sign: -1 },
    right: { at: new THREE.Vector3(wallBox.right.max.x, wallBox.right.min.y, 0), axis: new THREE.Vector3(0, 0, 1), sign: -1 },
    left: { at: new THREE.Vector3(wallBox.left.min.x, wallBox.left.min.y, 0), axis: new THREE.Vector3(0, 0, 1), sign: 1 },
  };
  const fold = (wrap: THREE.Group, h: (typeof hinges)['front'], t: number) => {
    wrap.quaternion.setFromAxisAngle(h.axis, h.sign * (Math.PI / 2) * t);
    // keep the hinge where it is: position = hinge - R * hinge
    wrap.position.copy(h.at).applyQuaternion(wrap.quaternion).negate().add(h.at);
  };
  const zero = new THREE.Vector3();
  // the soundbox opens out along its own axis, back to front
  const soundboxAxis = (centreOf.get('GRM_Soundbox_FrontRing') ?? zero)
    .clone()
    .sub(centreOf.get('GRM_Soundbox_Back') ?? zero)
    .normalize();
  // the barrel cover comes straight off the barrel, along the barrel's axis
  const coverSide = (centreOf.get('GRM_Motor_BarrelCover')?.x ?? 0) - (centreOf.get('GRM_Motor_Barrel')?.x ?? 0);
  const coverDir = new THREE.Vector3(Math.sign(coverSide) || -1, 0, 0);

  // which way the top of the label artwork (v = 0) points on the model
  let labelUp = 0;
  nodes.get('GRM_Turntable_Label')?.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const uv = mesh.isMesh ? mesh.geometry.getAttribute('uv') : null;
    if (!uv) return;
    const pos = mesh.geometry.getAttribute('position');
    let top = 0;
    let bottom = 0;
    let bestTop = Infinity;
    let bestBottom = Infinity;
    for (let i = 0; i < uv.count; i++) {
      const du = uv.getX(i) - 0.5;
      const t = du * du + uv.getY(i) ** 2;
      const b = du * du + (uv.getY(i) - 1) ** 2;
      if (t < bestTop) [bestTop, top] = [t, i];
      if (b < bestBottom) [bestBottom, bottom] = [b, i];
    }
    const pt = new THREE.Vector3().fromBufferAttribute(pos, top).applyMatrix4(mesh.matrixWorld);
    const pb = new THREE.Vector3().fromBufferAttribute(pos, bottom).applyMatrix4(mesh.matrixWorld);
    labelUp = Math.atan2(pt.z - pb.z, pt.x - pb.x);
  });

  const base = new THREE.Group();
  const [spin, spinInner] = pivot([RECORD_CENTER[0], 0, RECORD_CENTER[1]]);
  const record = new THREE.Group();
  spinInner.add(record);
  const [arm, armInner] = pivot([ARM_POST[0], 0, ARM_POST[1]]);
  const [lift, liftInner] = pivot(ARM_SOCKET);
  armInner.add(lift);
  const [crank, crankInner] = pivot(CRANK_AXIS);
  const [brake, brakeInner] = pivot([BRAKE_POST[0], 0, BRAKE_POST[1]]);
  const lever = new THREE.Group();
  const motor = new THREE.Group();
  motor.visible = false;
  base.add(motor);

  // every part sits in a wrapper of its own, so it can be moved without disturbing its pose
  type Kind = 'horn' | 'collar' | 'soundbox' | 'swing' | 'record' | 'platter' | 'board' | 'front' | 'right' | 'left' | 'cover' | 'still';
  const kindOf = (n: string): Kind =>
    isHorn(n)
      ? 'horn'
      : isCollar(n)
        ? 'collar'
        : isSoundbox(n)
          ? 'soundbox'
          : SWINGS.test(n)
            ? 'swing'
            : isRecord(n)
              ? 'record'
              : isPlatter(n)
                ? 'platter'
                : isOnBoard(n)
                  ? 'board'
                  : isFrontWall(n)
                    ? 'front'
                    : isRightWall(n)
                      ? 'right'
                      : isLeftWall(n)
                        ? 'left'
                        : n === 'GRM_Motor_BarrelCover'
                          ? 'cover'
                          : 'still';
  const wraps: { wrap: THREE.Group; kind: Kind; spread: number; out: Explosion; turning?: { inner: THREE.Group; home: THREE.Vector3 } }[] = [];
  const clampCentre = centreOf.get('GRM_Horn_ClampBand') ?? zero;
  const explodedBox = new THREE.Box3();
  const spins: { pivot: THREE.Group; axis: THREE.Vector3; ratio: number }[] = [];

  for (const node of [...model.children]) {
    const name = node.name;
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = materials.get((mesh.material as THREE.Material).name);
      if (mat) mesh.material = mat;
    });
    const wrap = new THREE.Group();
    const kind = kindOf(name);
    const turns = isMotor(name) ? SPINS.get(name) : undefined;
    const out = explosionOf({
      name,
      centre: centreOf.get(name)!,
      shaft: turns && {
        at: new THREE.Vector3(...(turns.pivot as [number, number, number])),
        axis: new THREE.Vector3(...(turns.axis as [number, number, number])).normalize(),
      },
      soundboxAxis,
      clampCentre,
    });
    const entry: (typeof wraps)[number] = { wrap, kind, spread: kind === 'soundbox' ? soundboxSpread(name) : 0, out };
    wraps.push(entry);
    const carried = name.startsWith('GRM_Turntable_')
      ? CARRIED.spin
      : SWINGS.test(name)
        ? CARRIED.arm
        : CRANK.test(name)
          ? CARRIED.crank
          : BRAKE.test(name)
            ? CARRIED.brake
            : name === 'GRM_Controls_SpeedLever'
              ? CARRIED.lever
              : null;
    tmp.copy(boxOf.get(name)!).translate(out.group).translate(out.part).translate(out.radial);
    if (carried) tmp.translate(new THREE.Vector3(...carried));
    explodedBox.union(tmp);

    if (isMotor(name)) {
      const s = turns;
      if (s) {
        const [p, inner] = pivot(s.pivot as [number, number, number]);
        inner.add(node);
        wrap.add(p);
        entry.turning = { inner, home: inner.position.clone() };
        spins.push({ pivot: p, axis: new THREE.Vector3(...(s.axis as [number, number, number])).normalize(), ratio: s.ratio });
      } else {
        wrap.add(node);
      }
      motor.add(wrap);
      continue;
    }
    wrap.add(node);
    if (isRecord(name)) record.add(wrap);
    else if (name.startsWith('GRM_Turntable_')) spinInner.add(wrap);
    else if (SWINGS.test(name)) liftInner.add(wrap);
    else if (CRANK.test(name)) crankInner.add(wrap);
    else if (BRAKE.test(name)) brakeInner.add(wrap);
    else if (name === 'GRM_Controls_SpeedLever') lever.add(wrap);
    else base.add(wrap);
  }

  crankInner.add(hitArea(0.03, [0.2, 0.06, 0.03]));
  brakeInner.add(hitArea(0.022, [0.045, 0.178, -0.148]));
  liftInner.add(hitArea(0.03, [SOUNDBOX_BASE[0], SOUNDBOX_BASE[1], SOUNDBOX_BASE[2]]));

  const soundboxTop = new THREE.Object3D();
  soundboxTop.position.set(SOUNDBOX_BASE[0], SOUNDBOX_BASE[1] + 0.04, SOUNDBOX_BASE[2]);
  liftInner.add(soundboxTop);

  const axis = new THREE.Vector3(...ARM_LIFT_AXIS);
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const hornOffset = (H: number, out: THREE.Vector3) =>
    out.copy(HORN_DIR).multiplyScalar(HORN_TRAVEL * H).setY(HORN_DIR.y * HORN_TRAVEL * H + 0.04 * H);

  // the groups that turn or slide as one, and where they are on the assembled machine
  const carriers = (
    [
      [spin, CARRIED.spin],
      [arm, CARRIED.arm],
      [crank, CARRIED.crank],
      [brake, CARRIED.brake],
      [lever, CARRIED.lever],
    ] as const
  ).map(([group, travel]) => ({ group, travel, x: group.position.x, y: group.position.y }));

  function applyPose(p: number, e: number) {
    const H = separation('horn', p);
    const A = separation('arm', p);
    const S = separation('soundbox', p);
    const G = separation('groove', p);
    const M = separation('motor', p);
    const C = coverOff(p);
    const up = BOARD_RISE * M;

    // everything on the board rides up with it
    const g = groupAt(e);
    const f = partAt(e);
    for (const c of carriers) {
      c.group.position.x = c.x + c.travel[0] * g;
      c.group.position.y = c.y + c.travel[1] * g + (c.group === crank ? 0 : up);
    }
    motor.visible = M > 0.001 || e > 0.001;

    for (const { wrap, kind, spread, out, turning } of wraps) {
      const w = wrap.position;
      switch (kind) {
        case 'horn':
          hornOffset(H, w);
          w.y += up;
          break;
        case 'collar':
          w.set(0, ARM_RISE * A + up, 0);
          break;
        case 'soundbox':
          w.copy(soundboxAxis).multiplyScalar((SOUNDBOX_OUT + spread) * S);
          w.y += ARM_RISE * A + 0.015 * S;
          break;
        case 'swing':
          w.set(0, ARM_RISE * A, 0);
          break;
        case 'record':
          w.set(0, RECORD_RISE * G, 0);
          break;
        case 'platter':
          w.set(0, PLATTER_RISE * G, 0);
          break;
        case 'board':
          w.set(0, up, 0);
          break;
        case 'front':
          fold(wrap, hinges.front, M);
          break;
        case 'right':
          fold(wrap, hinges.right, M);
          break;
        case 'left':
          fold(wrap, hinges.left, M);
          break;
        case 'cover':
          w.copy(coverDir).multiplyScalar(COVER_OUT * C);
          break;
        case 'still':
          w.set(0, 0, 0);
          break;
      }
      // the exploded view, on top of whatever the anatomy has done
      w.addScaledVector(out.group, g).addScaledVector(out.part, f);
      // outward from its shaft: a turning part carries this round with it
      if (turning) turning.inner.position.copy(turning.home).addScaledVector(out.radial, f);
      else w.addScaledVector(out.radial, f);
    }
  }

  function turnMotor(platter: number) {
    if (!motor.visible) return;
    for (const s of spins) s.pivot.quaternion.copy(q.setFromAxisAngle(s.axis, platter * s.ratio));
  }

  function boxAt(key: FocusKey, p: number): THREE.Box3 {
    const b = boxes[key].clone();
    const H = separation('horn', p);
    const A = separation('arm', p);
    const S = separation('soundbox', p);
    const G = separation('groove', p);
    const M = separation('motor', p);
    const up = BOARD_RISE * M;
    switch (key) {
      case 'horn': {
        hornOffset(H, v);
        v.y += up;
        return b.translate(v);
      }
      case 'arm':
        return b.translate(v.set(0, ARM_RISE * A + up, 0));
      case 'soundbox': {
        b.translate(v.set(0, ARM_RISE * A + up + 0.015 * S, 0));
        // opened out along its axis; the arm's small swing about its post is ignored here
        const far = b.clone().translate(v.copy(soundboxAxis).multiplyScalar((SOUNDBOX_OUT + 0.05) * S));
        return b.translate(v.copy(soundboxAxis).multiplyScalar(SOUNDBOX_OUT * S * 0.5)).union(far);
      }
      case 'turntable':
        return b.translate(v.set(0, up, 0)).union(boxes.turntable.clone().translate(v.set(0, up + RECORD_RISE * G, 0)));
      case 'body':
        // the walls fold out flat, about as far as they are tall
        return b
          .expandByVector(v.set(WALL_REACH * M, 0, WALL_REACH * M))
          .union(boxes.body.clone().translate(v.set(0, up, 0)));
      default:
        return b;
    }
  }

  return {
    base,
    spin,
    record,
    arm,
    lift,
    crank,
    brake,
    lever,
    motor,
    soundboxTop,
    label,
    labelUp,
    setLift: (angle) => lift.quaternion.setFromAxisAngle(axis, angle),
    setLever: (rpm) => {
      lever.position.z = (rpm - 78) * SPEED_Z_PER_RPM;
    },
    applyPose,
    turnMotor,
    node: (name) => nodes.get(name),
    boxAt,
    wholeBox: boxes.whole,
    explodedBox,
    dispose: () => materials.forEach((m) => m.dispose()),
  };
}
