'use client';

import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, useGLTF } from '@react-three/drei';
import { RETURN, START, holdOf, showing } from '@/lib/machine/anatomy';
import { ARRIVAL_CAMERA, type MachineEngine } from '@/lib/machine/engine';
import {
  ARRIVAL_TILT,
  CRANK_GRIP,
  DRACO_PATH,
  MODEL_URL,
  RECORD_CENTER,
  RECORD_RADIUS,
  RECORD_TOP_Y,
} from '@/lib/machine/geometry';
import { makeLabelTexture } from '@/lib/machine/label';
import { frameBox, frameMachine, type Framing } from './camera';
import { buildRig, type FocusKey, type Rig } from './rig';
import css from './MachineStage.module.css';

useGLTF.preload(MODEL_URL, DRACO_PATH);

const FOV = 30;
const DROP_H = 0.06; // how high the record is held above the platter as it arrives
const VIEW_DIR = new THREE.Vector3(1, 0.6, -1.05).normalize(); // the composed three-quarter view
const ROOM_TARGET = new THREE.Vector3(-0.075, 0.33, -0.02);
const VIEW_THETA = Math.atan2(VIEW_DIR.x, VIEW_DIR.z);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

function glowTexture(stops: [number, string][]) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, col] of stops) grad.addColorStop(at, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function useEngine(engine: MachineEngine) {
  return useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
}

/** The room: reflections, the key light, the amber wall behind, and the bar top. */
function Room({ engine }: { engine: MachineEngine }) {
  const { gl, scene } = useThree();
  const key = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const wall = useRef<THREE.Mesh>(null);
  const keyTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.04, 0.2, -0.02);
    return o;
  }, []);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    pmrem.dispose();
    return () => {
      env.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  const wallTex = useMemo(
    () => glowTexture([[0, 'rgba(240,160,62,0.7)'], [0.3, 'rgba(196,85,27,0.32)'], [0.75, 'rgba(18,13,10,0)']]),
    [],
  );
  // the bar top: a warm pool under the machine that fades out, so it has no edge to see
  const floorTex = useMemo(
    () =>
      glowTexture([
        [0, 'rgba(58,36,22,1)'],
        [0.22, 'rgba(36,22,14,1)'],
        [0.55, 'rgba(18,13,10,0.9)'],
        [1, 'rgba(18,13,10,0)'],
      ]),
    [],
  );
  // a soft shadow under the cabinet, painted once (cheaper and steadier than a rendered one)
  const shadowTex = useMemo(
    () => glowTexture([[0, 'rgba(4,2,1,0.85)'], [0.5, 'rgba(4,2,1,0.55)'], [1, 'rgba(4,2,1,0)']]),
    [],
  );
  // far behind, and centred high, so its glow has faded out before it meets the bar top
  const wallPos = useMemo(() => ROOM_TARGET.clone().addScaledVector(VIEW_DIR, -3.2).setY(0.95), []);

  useFrame(() => {
    // the room comes up as the camera leaves the record
    const t = engine.live.arrivalT;
    const arrived = engine.live.reduced ? 1 : 0.18 + 0.82 * ease((t - ARRIVAL_CAMERA[0] + 0.3) / 2.2);
    // at the very end the room goes dark around the machine, leaving the amber slit (MachineUI)
    const room = arrived * (1 - 0.92 * engine.live.slit);
    scene.environmentIntensity = 0.42 * room;
    if (rim.current) rim.current.intensity = 2.2 * room;
    if (ambient.current) ambient.current.intensity = 0.16 * room;
    if (wall.current) (wall.current.material as THREE.MeshBasicMaterial).opacity = room;
    if (key.current) {
      // at the cut only the record is lit; the pool of light opens out to the whole machine
      key.current.intensity = 18 + 6 * room;
      key.current.angle = 0.11 + 0.31 * room;
      key.current.penumbra = 0.55 + 0.3 * room;
    }
  });

  return (
    <>
      <ambientLight ref={ambient} color="#ffd9b0" intensity={0.16} />
      <primitive object={keyTarget} />
      <spotLight
        ref={key}
        position={[0.95, 1.55, -0.95]}
        target={keyTarget}
        angle={0.42}
        penumbra={0.85}
        color="#ffd2a1"
        intensity={24}
        decay={2}
      />
      <pointLight ref={rim} position={[-0.55, 0.75, 0.55]} color="#e8912d" intensity={2.2} decay={2} />
      <fog attach="fog" args={['#120d0a', 1.6, 3.6]} />
      <mesh ref={wall} position={wallPos} onUpdate={(m) => m.lookAt(ROOM_TARGET.clone().addScaledVector(VIEW_DIR, 3))}>
        <planeGeometry args={[6.4, 4]} />
        <meshBasicMaterial map={wallTex} transparent depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.0302, 0]} renderOrder={-2}>
        <circleGeometry args={[1.5, 96]} />
        <meshLambertMaterial map={floorTex} transparent depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-0.01, -0.0296, -0.005]} renderOrder={-1}>
        <planeGeometry args={[0.66, 0.66]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

/** A marker on the part to touch next. */
function Marker({
  label,
  hold,
  onPress,
  onRelease,
}: {
  label: string;
  hold?: boolean;
  onPress: () => void;
  onRelease?: () => void;
}) {
  return (
    <button
      type="button"
      className={css.marker}
      tabIndex={-1}
      aria-hidden="true"
      onPointerDown={(e) => {
        if (!hold) return;
        e.preventDefault();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // letting go anywhere still stops winding
        }
        onPress();
      }}
      onPointerUp={() => hold && onRelease?.()}
      onPointerCancel={() => hold && onRelease?.()}
      onLostPointerCapture={() => hold && onRelease?.()}
      onClick={() => !hold && onPress()}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className={css.ring} />
      <span className={css.markerText}>{label}</span>
    </button>
  );
}

function Gramophone({
  engine,
  onReady,
  rigRef,
}: {
  engine: MachineEngine;
  onReady: () => void;
  rigRef: React.RefObject<Rig | null>;
}) {
  const { scene: gltfScene } = useGLTF(MODEL_URL, DRACO_PATH);
  const rig = useMemo(() => buildRig(gltfScene.clone(true)), [gltfScene]);
  useEffect(() => {
    rigRef.current = rig;
  }, [rig, rigRef]);
  const snap = useEngine(engine);
  const { gl, scene, camera } = useThree();
  const needleMarker = useRef<THREE.Group>(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => () => rig.dispose(), [rig]);

  // turn the record so its label reads upright in the arrival shot: the top of the picture
  // there is the direction away from the camera
  const labelTurn = useMemo(() => Math.atan2(-Math.cos(VIEW_THETA), -Math.sin(VIEW_THETA)) - rig.labelUp, [rig]);

  useEffect(() => {
    setTouch(window.matchMedia('(hover: none), (pointer: coarse)').matches);
  }, []);

  // paint the label for the record on the platter
  useEffect(() => {
    if (!snap.record) return;
    const tex = makeLabelTexture(snap.record);
    rig.label.map = tex;
    rig.label.needsUpdate = true;
    return () => tex.dispose();
  }, [snap.record, rig]);

  // compile every shader before the visitor arrives
  useEffect(() => {
    gl.compile(scene, camera);
    engine.live.sceneReady = true;
    onReady();
  }, [gl, scene, camera, engine, onReady]);

  useFrame((_, delta) => {
    engine.tick(delta);
    const L = engine.live;
    rig.spin.rotation.y = -(L.platter + labelTurn);
    rig.record.position.y = DROP_H * L.drop;
    rig.arm.rotation.y = L.arm;
    rig.setLift(L.lift);
    rig.crank.rotation.x = -L.crank;
    rig.brake.rotation.y = L.brake;
    rig.setLever(L.lever);
    rig.applyPose(L.anatomy, L.explode);
    rig.turnMotor(L.platter);
    if (needleMarker.current) rig.soundboxTop.getWorldPosition(needleMarker.current.position);
  }, -1);

  const ready = snap.stage === 'ready' && !snap.explore;
  const setCursor = (c: string) => {
    gl.domElement.style.cursor = c;
  };

  return (
    <group>
      <primitive object={rig.base} />
      <primitive object={rig.spin} />
      <primitive object={rig.lever} />
      <primitive
        object={rig.crank}
        onPointerDown={(e: { stopPropagation: () => void }) => {
          if (!ready) return;
          e.stopPropagation();
          engine.startWinding();
        }}
        onPointerOver={() => ready && setCursor('grab')}
        onPointerOut={() => setCursor('')}
      />
      <primitive
        object={rig.brake}
        onClick={(e: { stopPropagation: () => void }) => {
          if (!ready) return;
          e.stopPropagation();
          engine.toggleBrake();
        }}
        onPointerOver={() => ready && setCursor('pointer')}
        onPointerOut={() => setCursor('')}
      />
      <primitive
        object={rig.arm}
        onClick={(e: { stopPropagation: () => void }) => {
          if (!ready) return;
          e.stopPropagation();
          engine.toggleNeedle();
        }}
        onPointerOver={() => ready && setCursor('pointer')}
        onPointerOut={() => setCursor('')}
      />

      {snap.step === 'wind' && !snap.auto && (
        <Html position={[CRANK_GRIP[0], CRANK_GRIP[1], CRANK_GRIP[2]]} zIndexRange={[4, 0]}>
          <Marker
            label={touch ? 'Press and hold' : 'Hold to wind'}
            hold
            onPress={() => engine.startWinding()}
            onRelease={() => engine.stopWinding()}
          />
        </Html>
      )}
      {snap.step === 'brake' && !snap.auto && (
        <Html position={[0.047, 0.19, -0.15]} zIndexRange={[4, 0]}>
          <Marker label="Release the brake" onPress={() => engine.setBrake(false)} />
        </Html>
      )}
      <group ref={needleMarker}>
        {snap.step === 'needle' && !snap.auto && (
          <Html zIndexRange={[4, 0]}>
            <Marker label="Lower the needle" onPress={() => engine.setNeedle(true)} />
          </Html>
        )}
      </group>
    </group>
  );
}

/** The camera's place for each part of the anatomy, in scroll order (PROMPT.md 9.2). */
const DIR_MOTOR = new THREE.Vector3(1, 0.42, -1.1).normalize();
const KEYS: { p: number; focus: FocusKey[]; dir: THREE.Vector3; pad: number }[] = [
  { p: START, focus: ['whole'], dir: VIEW_DIR, pad: 0 },
  { p: holdOf('horn'), focus: ['horn', 'body'], dir: VIEW_DIR, pad: 0 },
  { p: holdOf('arm'), focus: ['arm', 'turntable'], dir: VIEW_DIR, pad: 0.02 },
  { p: holdOf('soundbox'), focus: ['soundbox'], dir: VIEW_DIR, pad: 0.025 },
  { p: holdOf('groove'), focus: ['turntable', 'body'], dir: VIEW_DIR, pad: 0 },
  { p: 0.605, focus: ['barrel'], dir: DIR_MOTOR, pad: 0.04 },
  { p: 0.68, focus: ['train'], dir: DIR_MOTOR, pad: 0.05 },
  { p: 0.76, focus: ['governor'], dir: DIR_MOTOR, pad: 0.07 },
  { p: RETURN[0] + 0.04, focus: ['horn', 'arm', 'turntable', 'body'], dir: VIEW_DIR, pad: 0 },
  { p: 1, focus: ['whole'], dir: VIEW_DIR, pad: 0 },
];

interface Shot extends Framing {
  dir: THREE.Vector3;
}

const blendShot = (a: Shot, b: Shot, t: number, out: Shot) => {
  out.distance = Math.exp(Math.log(a.distance) + (Math.log(b.distance) - Math.log(a.distance)) * t);
  out.offsetX = a.offsetX + (b.offsetX - a.offsetX) * t;
  out.offsetY = a.offsetY + (b.offsetY - a.offsetY) * t;
  out.target.lerpVectors(a.target, b.target, t);
  out.dir.lerpVectors(a.dir, b.dir, t).normalize();
  return out;
};

/**
 * One continuous move: from above the record, up and back to the whole machine; then, once the
 * visitor scrolls, from part to part of the anatomy and back to the whole.
 */
function CameraRig({ engine, rigRef }: { engine: MachineEngine; rigRef: React.RefObject<Rig | null> }) {
  const { camera, size, pointer, scene } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const par = useRef({ x: 0, y: 0 });
  const cache = useRef<{ key: string; listen: Shot; keys: Shot[] } | null>(null);
  const shown = useRef<Shot | null>(null);
  const want = useMemo<Shot>(() => ({ target: new THREE.Vector3(), distance: 1, offsetX: 0, offsetY: 0, dir: VIEW_DIR.clone() }), []);
  const anchorBox = useMemo(() => new THREE.Box3(), []);
  const anchorPt = useMemo(() => new THREE.Vector3(), []);
  const fine = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches, []);
  // coming back from free orbit: glide from where the visitor left the camera
  const orbit = useRef<{ active: boolean; pos: THREE.Vector3; look: THREE.Vector3; t: number }>({
    active: false,
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
    t: 1,
  });

  useFrame((state, delta) => {
    const L = engine.live;
    const rig = rigRef.current;
    const cam = camera as THREE.PerspectiveCamera;
    const exploring = engine.getSnapshot().explore;
    if (exploring) {
      // the orbit controls own the camera; remember where it is for the way back
      if (!orbit.current.active) cam.clearViewOffset();
      orbit.current.active = true;
      orbit.current.pos.copy(cam.position);
      const controls = state.controls as unknown as { target?: THREE.Vector3 } | null;
      if (controls?.target) orbit.current.look.copy(controls.target);
      return;
    }
    if (orbit.current.active) {
      orbit.current.active = false;
      // (but a new record's arrival starts on the record, wherever the last visit left the camera)
      orbit.current.t = L.reduced || L.arrivalT < ARRIVAL_CAMERA[0] ? 1 : 0;
    }
    const { width: w, height: h } = size;
    const tanV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

    // framings for listening and for each part of the anatomy, worked out once per layout
    const ai = L.anatomyInsets;
    const key = `${w}x${h}:${L.insets.top},${L.insets.bottom}:${ai.top},${ai.bottom},${ai.left},${ai.right}:${rig ? 1 : 0}`;
    if (cache.current?.key !== key) {
      const listen = { ...frameMachine(VIEW_DIR, FOV, w, h, L.insets), dir: VIEW_DIR.clone() };
      const keys = KEYS.map((k) => {
        if (!rig) return { ...frameMachine(k.dir, FOV, w, h, ai), dir: k.dir.clone() };
        const box = new THREE.Box3();
        k.focus.forEach((f) => box.union(rig.boxAt(f, k.p)));
        box.expandByScalar(k.pad);
        return { ...frameBox(box, k.dir, FOV, w, h, ai), dir: k.dir.clone() };
      });
      cache.current = { key, listen, keys };
    }
    const { listen, keys } = cache.current;

    // where the scroll position puts the camera
    const p = L.anatomy;
    if (p <= START) {
      blendShot(listen, keys[0], ease(p / START), want);
    } else {
      let i = 0;
      while (i < KEYS.length - 2 && p >= KEYS[i + 1].p) i++;
      const t = ease((p - KEYS[i].p) / (KEYS[i + 1].p - KEYS[i].p));
      blendShot(keys[i], keys[i + 1], t, want);
    }
    if (!shown.current || L.reduced) {
      shown.current = { ...want, target: want.target.clone(), dir: want.dir.clone() };
    } else {
      // follows the scroll closely; glides more slowly when only the controls changed size
      const g = 1 - Math.exp(-(p > 0 ? 9 : 4) * delta);
      blendShot(shown.current, want, g, shown.current);
    }
    const end = shown.current;

    // the arrival shot: the record in the middle of the screen, the size it was in the sheet
    const hoverPx = Math.max(120, L.handoverPx);
    const distStart = (2 * RECORD_RADIUS * h) / (2 * tanV * hoverPx) + DROP_H;
    const targetStart = new THREE.Vector3(RECORD_CENTER[0], RECORD_TOP_Y + DROP_H * 0.5, RECORD_CENTER[1]);

    const k = L.reduced ? 1 : ease((L.arrivalT - ARRIVAL_CAMERA[0]) / (ARRIVAL_CAMERA[1] - ARRIVAL_CAMERA[0]));
    const phiEnd = Math.acos(end.dir.y);
    const thetaEnd = Math.atan2(end.dir.x, end.dir.z);

    // a little parallax with the hand, once settled and only while listening
    const settled = k >= 1 && fine && !L.reduced && p < 0.01;
    const a = 1 - Math.exp(-3 * delta);
    par.current.x += ((settled ? pointer.x : 0) - par.current.x) * a;
    par.current.y += ((settled ? pointer.y : 0) - par.current.y) * a;

    // the ending: the camera draws back and up a little as the side finishes
    const back = ease(L.ending);
    const dist = Math.exp(Math.log(distStart) + (Math.log(end.distance * (1 + 0.45 * back)) - Math.log(distStart)) * k);
    const phi = ARRIVAL_TILT + (phiEnd - 0.08 * back - ARRIVAL_TILT) * k - par.current.y * 0.025;
    const th = thetaEnd + par.current.x * 0.045;
    look.lerpVectors(targetStart, end.target, k);
    cam.position.setFromSphericalCoords(dist, phi, th).add(look);
    let offset = k;
    if (orbit.current.t < 1) {
      orbit.current.t = Math.min(1, orbit.current.t + delta / 0.9);
      const b = ease(orbit.current.t);
      cam.position.lerpVectors(orbit.current.pos, cam.position, b);
      look.lerpVectors(orbit.current.look, look, b);
      offset *= b;
    }
    cam.lookAt(look);
    cam.fov = FOV;
    cam.setViewOffset(w, h, end.offsetX * offset, end.offsetY * offset, w, h);
    cam.updateMatrixWorld();
    // the bar top fades into the dark just beyond what the camera looks at
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = dist + 0.45;
      scene.fog.far = dist + 2.2;
    }

    // where the current note's part is on screen, for its leader line
    const note = p > START ? showing(p) : null;
    const node = note && rig ? rig.node(note.note.anchor) : undefined;
    if (node) {
      anchorBox.setFromObject(node).getCenter(anchorPt).project(cam);
      L.anchor.x = (anchorPt.x * 0.5 + 0.5) * w;
      L.anchor.y = (0.5 - anchorPt.y * 0.5) * h;
      L.anchor.on = anchorPt.z < 1 && Math.abs(anchorPt.x) < 1.05 && Math.abs(anchorPt.y) < 1.05;
    } else L.anchor.on = false;
  });
  return null;
}

const ORBIT_TARGET: [number, number, number] = [-0.08, 0.3, -0.02];
const ORBIT_MAX = 3.2;
const NO_INSETS = { top: 84, bottom: 150, left: 0, right: 0 };

/**
 * Free orbit of the whole machine (the "Explore" choice at the end of a side). As the machine is
 * pulled apart the camera backs away in proportion, keeping the visitor's own angle and zoom.
 */
function Explore({ engine, rigRef }: { engine: MachineEngine; rigRef: React.RefObject<Rig | null> }) {
  const exploring = useEngine(engine).explore;
  const { gl, size, scene } = useThree();
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const at = useRef({ e: 0, scale: 1 });
  const step = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    // while exploring, every drag turns the machine; otherwise vertical swipes scroll
    gl.domElement.style.touchAction = exploring ? 'none' : '';
    gl.domElement.style.cursor = exploring ? 'grab' : '';
    if (!exploring) return;
    at.current = { e: 0, scale: 1 };
    controls.current?.target.set(...ORBIT_TARGET);
  }, [exploring, gl]);

  // how the middle of the machine and the distance that shows all of it change when it is apart
  const apart = useMemo(() => {
    const rig = exploring ? rigRef.current : null;
    if (!rig) return null;
    const fit = (b: THREE.Box3) => frameBox(b, VIEW_DIR, FOV, size.width, size.height, NO_INSETS).distance;
    const shift = rig.explodedBox.getCenter(new THREE.Vector3()).sub(rig.wholeBox.getCenter(new THREE.Vector3()));
    shift.y -= 0.05; // looking a little low keeps the plinth clear of the slider
    const whole = fit(rig.wholeBox);
    // (the parts leave the corners of that box empty, so the camera can come in a little)
    return { shift, whole, scale: (fit(rig.explodedBox) / whole) * 0.92 };
  }, [exploring, rigRef, size.width, size.height]);

  useFrame(() => {
    const c = controls.current;
    if (!exploring || !c || !apart) return;
    const cam = c.object as THREE.PerspectiveCamera;
    const e = engine.live.explode;
    const scale = Math.exp(Math.log(apart.scale) * e);
    if (e !== at.current.e || scale !== at.current.scale) {
      const k = scale / at.current.scale;
      step.subVectors(cam.position, c.target).multiplyScalar(k);
      c.target.addScaledVector(apart.shift, e - at.current.e);
      cam.position.copy(c.target).add(step);
      at.current.e = e;
      at.current.scale = scale;
      c.maxDistance = Math.max(ORBIT_MAX, apart.whole * 1.3) * scale;
      c.update();
    }
    // the bar top fades into the dark just beyond the machine, however far away it is seen from
    if (scene.fog instanceof THREE.Fog) {
      const d = cam.position.distanceTo(c.target);
      scene.fog.near = d + 0.45 + 0.6 * e;
      scene.fog.far = d + 2.2 + 0.6 * e;
    }
  });

  if (!exploring) return null;
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={0.35}
      maxDistance={ORBIT_MAX}
      maxPolarAngle={Math.PI * 0.49}
      rotateSpeed={0.7}
    />
  );
}

export default function MachineStage({
  engine,
  running,
  onReady,
}: {
  engine: MachineEngine;
  running: boolean;
  onReady: () => void;
}) {
  const rigRef = useRef<Rig | null>(null);
  return (
    <Canvas
      className={css.canvas}
      frameloop={running ? 'always' : 'demand'}
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, near: 0.01, far: 12, position: [1.4, 1, -1.4] }}
      onCreated={(state) => {
        state.gl.toneMappingExposure = 1.05;
        state.gl.setClearColor('#120d0a');
        // a handle for inspecting the scene from the console during development
        if (process.env.NODE_ENV !== 'production') (window as unknown as { __three?: unknown }).__three = state;
      }}
    >
      <Suspense fallback={null}>
        <Room engine={engine} />
        <Gramophone engine={engine} onReady={onReady} rigRef={rigRef} />
        <CameraRig engine={engine} rigRef={rigRef} />
        <Explore engine={engine} rigRef={rigRef} />
      </Suspense>
    </Canvas>
  );
}
