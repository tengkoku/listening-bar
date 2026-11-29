// The gramophone as a small physical model: a spring that is wound and runs down, a platter
// that comes up to speed and is braked, an arm that swings and lowers, and a groove the needle
// travels along. The 3D scene and the controls only read from it and send it actions.

import type { RecordData } from '@/lib/records';
import {
  ARM_LIFT_REST,
  ARM_LIFT_UP,
  ARM_REST_ANGLE,
  BRAKE_ON_ANGLE,
  GROOVE,
  armAngleFor,
} from './geometry';
import { soundShape } from './anatomy';
import { SoundRig } from './sound';

export const NOMINAL_RPS = 78 / 60;
const WIND_TIME = 2.6; // seconds of holding the crank, empty to full
const CRANK_RPS = 1.6; // crank turns per second while winding
const CLICKS_PER_TURN = 12;
const LEAD_IN = 1.4; // seconds of lead-in groove before the music, at 78 rpm
const RESERVE = 24; // seconds of spring left after a full side, if fully wound
const SPRING_FLOOR = 0.01; // wind at which the motor stalls
const RUN_OUT = 12; // seconds the needle circles the run-out groove before the spring gives out
const ENDING_TIME = 6; // seconds for the camera to pull back once the side is over
const SLIT_TIME = 2.6; // seconds for the light to narrow to the slit
/** From here on, the end of the anatomy: the machine is whole and the side plays to its real end. */
export const ANATOMY_END = 0.95;
const DROP_TIME = [0.35, 1.25] as const;
export const ARRIVAL_CAMERA = [1.0, 3.7] as const;
const ARRIVAL_TOTAL = 3.8;

export type Stage = 'idle' | 'arriving' | 'ready' | 'leaving';
export type Step = 'wind' | 'brake' | 'needle' | null;
export type AudioState = 'idle' | 'loading' | 'ready' | 'error';
export type Message =
  | null
  | 'wind'
  | 'noWind'
  | 'brake'
  | 'needle'
  | 'loading'
  | 'error'
  | 'needleUp'
  | 'brakeHeld'
  | 'lowWind'
  | 'runDown'
  | 'sideOver'
  | 'sideDone';

export interface Snapshot {
  record: RecordData | null;
  stage: Stage;
  brakeOn: boolean;
  needleWanted: boolean;
  needleOn: boolean;
  winding: boolean;
  fullyWound: boolean;
  rpm: number;
  muted: boolean;
  audio: AudioState;
  started: boolean;
  sideOver: boolean;
  auto: boolean;
  /** Beat 7: after the side, the needle in the run-out groove; then everything still. */
  finale: 'none' | 'running' | 'still';
  /** The visitor has scrolled through the whole anatomy and the machine is whole again. */
  anatomyEnd: boolean;
  /** Free orbit of the machine. */
  explore: boolean;
  /** How far apart the visitor has asked for the machine to be while exploring, 0 to 100. */
  explode: number;
  step: Step;
  message: Message;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
/** Move toward a target, quickly at first and at most `max` per second. */
const approach = (v: number, target: number, dt: number, rate: number, max: number) => {
  const step = (target - v) * (1 - Math.exp(-rate * dt));
  return v + clamp(step, -max * dt, max * dt);
};
const parseLength = (s: string) => {
  const [m, sec] = s.split(':').map(Number);
  return m * 60 + sec;
};

export class MachineEngine {
  readonly sound = new SoundRig();

  /** Continuous state, read every frame by the scene and the controls. */
  readonly live = {
    wind: 0,
    winding: false,
    crank: 0, // radians
    platter: 0, // radians turned, clockwise from above
    speed: 0, // revolutions per second
    arm: ARM_REST_ANGLE,
    lift: ARM_LIFT_REST,
    brake: BRAKE_ON_ANGLE,
    lever: 78,
    drop: 1, // 1 = record held above the platter, 0 = on it
    arrivalT: 0,
    phase: 'lead' as 'lead' | 'music' | 'out',
    lead: LEAD_IN,
    out: 0,
    duration: 180,
    contact: false,
    sceneReady: false,
    reduced: false,
    handoverPx: 400,
    /** Room the controls leave for the machine, in CSS px, measured by the interface. */
    insets: { top: 80, bottom: 160, left: 0, right: 0 },
    /** The same while looking inside, measured by the anatomy's rail and notes. */
    anatomyInsets: { top: 80, bottom: 40, left: 0, right: 0 },
    /** How far into the anatomy the visitor has scrolled, 0 to 1 (PROMPT.md 5, beats 5 and 6). */
    anatomy: 0,
    /** Where the current note's part is on screen, for its leader line. */
    anchor: { x: 0, y: 0, on: false },
    /** 0 to 1: how far the machine is pulled apart while exploring. */
    explode: 0,
    /** 0 to 1: how far the camera has pulled back for the ending. */
    ending: 0,
    /** 0 to 1: how far the light has narrowed to the amber slit. */
    slit: 0,
  };

  private record: RecordData | null = null;
  private stage: Stage = 'idle';
  private brakeOn = true;
  private needleWanted = false;
  private rpm = 78;
  private muted = false;
  private audio: AudioState = 'idle';
  private started = false;
  private sideOver = false;
  private autoToken = 0;
  private auto = false;
  private explore = false;
  private explodeTo = 0; // percent

  private listeners = new Set<() => void>();
  private snap: Snapshot = this.compute();

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };

  getSnapshot = () => this.snap;

  /** The current playing position in the side, in seconds. */
  get position() {
    return this.live.phase === 'music' || this.live.phase === 'out' ? this.sound.currentTime : 0;
  }

  // ---------- lifecycle ----------

  /** Call inside the click that starts a record, so the browser allows sound. */
  unlock() {
    this.sound.unlock({
      onReady: () => {
        if (this.audio !== 'error') this.audio = 'ready';
        this.emit();
      },
      onWaiting: () => {
        if (this.live.phase === 'music') this.audio = 'loading';
        this.emit();
      },
      onError: () => {
        this.audio = 'error';
        this.emit();
      },
      onEnded: () => {
        const L = this.live;
        L.phase = 'out';
        L.out = 0;
        this.sideOver = true;
        // the needle circles the run-out groove for a few turns, then the spring gives out
        const capacityRevs = (L.duration + LEAD_IN + RESERVE) * NOMINAL_RPS;
        L.wind = Math.min(L.wind, SPRING_FLOOR + 0.012 + (RUN_OUT * NOMINAL_RPS) / capacityRevs);
        this.emit();
      },
      onDuration: (d) => {
        this.live.duration = d;
      },
    });
    this.sound.setMuted(this.muted);
  }

  /** Put a new record on the machine. The spring keeps whatever wind it had. */
  load(record: RecordData, handoverPx: number) {
    this.cancelAuto();
    const L = this.live;
    this.record = record;
    this.stage = 'arriving';
    L.handoverPx = handoverPx;
    L.arrivalT = 0;
    L.drop = 1;
    L.phase = 'lead';
    L.lead = LEAD_IN;
    L.out = 0;
    L.duration = parseLength(record.length);
    L.contact = false;
    L.speed = 0;
    L.platter = 0;
    L.arm = ARM_REST_ANGLE;
    L.lift = ARM_LIFT_REST;
    L.brake = BRAKE_ON_ANGLE;
    L.winding = false;
    this.brakeOn = true;
    this.needleWanted = false;
    this.started = false;
    this.sideOver = false;
    this.explore = false;
    this.explodeTo = 0;
    L.explode = 0;
    L.ending = 0;
    L.slit = 0;
    this.audio = 'loading';
    this.sound.load(record.audio);
    this.emit();
  }

  /** Lift the needle and brake the turntable before going back to the shelf. */
  leave() {
    this.cancelAuto();
    if (this.live.contact) this.sound.play('lift', 0.6);
    this.needleWanted = false;
    this.brakeOn = true;
    this.live.winding = false;
    this.stage = 'leaving';
    this.sound.hush();
    this.emit();
  }

  park() {
    this.stage = 'idle';
    this.emit();
  }

  // ---------- actions ----------

  startWinding() {
    if (this.stage !== 'ready') return;
    this.cancelAuto();
    this.live.winding = true;
    this.emit();
  }

  stopWinding() {
    if (!this.live.winding) return;
    this.live.winding = false;
    this.emit();
  }

  setBrake(on: boolean, fromAuto = false) {
    if (this.stage !== 'ready' || on === this.brakeOn) return;
    if (!fromAuto) this.cancelAuto();
    this.brakeOn = on;
    this.sound.play('brake', on ? 0.9 : 0.5);
    this.emit();
  }

  toggleBrake() {
    this.setBrake(!this.brakeOn);
  }

  setNeedle(down: boolean, fromAuto = false) {
    if (this.stage !== 'ready' || down === this.needleWanted) return;
    if (!fromAuto) this.cancelAuto();
    if (!down && this.live.contact) this.sound.play('lift', 0.7);
    this.needleWanted = down;
    this.emit();
  }

  toggleNeedle() {
    this.setNeedle(!this.needleWanted);
  }

  setRpm(rpm: number) {
    this.rpm = clamp(Math.round(rpm), 70, 90);
    this.emit();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.sound.setMuted(muted);
    this.emit();
  }

  /** Put the needle back at the start of the side: the ritual begins again. */
  playAgain() {
    if (this.stage !== 'ready') return;
    this.cancelAuto();
    const L = this.live;
    if (L.contact) this.sound.play('lift', 0.6);
    this.needleWanted = false;
    this.brakeOn = true;
    this.sound.play('brake', 0.7);
    this.started = false;
    this.sideOver = false;
    this.explore = false;
    this.explodeTo = 0;
    L.phase = 'lead';
    L.lead = LEAD_IN;
    L.out = 0;
    this.sound.music(false, 1);
    this.sound.currentTime = 0;
    this.emit();
  }

  setExplore(on: boolean) {
    if (this.stage !== 'ready' || on === this.explore) return;
    this.cancelAuto();
    this.explore = on;
    // every visit starts with the machine whole, and leaving puts it back together
    this.explodeTo = 0;
    this.emit();
  }

  /** Pull the whole machine apart while exploring: 0 assembled, 100 every part on its own. */
  setExplode(percent: number) {
    if (this.stage !== 'ready' || !this.explore) return;
    this.explodeTo = clamp(Math.round(percent), 0, 100);
    this.emit();
  }

  /** Wind, release the brake and lower the needle, for anyone who would rather watch. */
  async playForMe() {
    if (this.stage !== 'ready') return;
    const token = ++this.autoToken;
    this.auto = true;
    this.emit();
    const alive = () => token === this.autoToken && this.stage === 'ready';
    const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
    try {
      if (this.live.wind < 0.97) {
        this.live.winding = true;
        this.emit();
        while (alive() && this.live.wind < 0.995) await wait(50);
        this.live.winding = false;
        this.emit();
      }
      if (!alive()) return;
      if (this.brakeOn) {
        this.setBrake(false, true);
        await wait(this.live.reduced ? 200 : 1100);
      }
      if (!alive()) return;
      this.setNeedle(true, true);
    } finally {
      if (token === this.autoToken) {
        this.auto = false;
        this.emit();
      }
    }
  }

  private cancelAuto() {
    if (!this.auto) return;
    this.autoToken++;
    this.auto = false;
    this.live.winding = false;
  }

  // ---------- the model ----------

  private grooveRadius() {
    const L = this.live;
    if (L.phase === 'lead') return GROOVE.leadIn + (GROOVE.start - GROOVE.leadIn) * (1 - L.lead / LEAD_IN);
    if (L.phase === 'music') {
      const p = clamp(this.sound.currentTime / (this.sound.duration || L.duration), 0, 1);
      return GROOVE.start + (GROOVE.end - GROOVE.start) * p;
    }
    const sweep = GROOVE.end + (GROOVE.runOut - GROOVE.end) * smooth(L.out);
    // the locked groove is never quite centred, so the arm sways once a turn
    return sweep + Math.sin(L.platter) * 0.0005 * smooth(L.out);
  }

  /**
   * Advance the machine by `dt` seconds of real time. Long gaps between frames (a busy or slow
   * device) are taken in small steps, so the turntable keeps time with the music.
   */
  tick(dt: number) {
    let left = Math.min(dt, 0.5);
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 30);
      this.step(h);
      left -= h;
    }
    const L = this.live;
    const ratio = L.speed / NOMINAL_RPS;
    const playing = L.contact && L.phase === 'music' && ratio > 0.2 && this.audio !== 'error' && this.stage === 'ready';
    this.sound.setShape(soundShape(L.anatomy));
    // inside the anatomy the side goes round; once the machine is whole again it plays to its end
    this.sound.setLoop(L.anatomy > 0.01 && L.anatomy < ANATOMY_END && !this.sideOver);
    // the ending: the camera pulls back, and once the turntable is still the light narrows
    // (exploring brings the light back up)
    const still = this.sideOver && L.speed === 0 && this.stage === 'ready' && !this.explore;
    const apart = this.explodeTo / 100;
    L.explode = L.reduced || Math.abs(apart - L.explode) < 0.0005 ? apart : approach(L.explode, apart, dt, 9, 1.4);
    if (L.reduced) {
      L.ending = this.sideOver ? 1 : 0;
      L.slit = still ? 1 : 0;
    } else {
      L.ending = this.sideOver ? Math.min(1, L.ending + dt / ENDING_TIME) : Math.max(0, L.ending - dt / 1.2);
      L.slit = still ? Math.min(1, L.slit + dt / SLIT_TIME) : Math.max(0, L.slit - dt / 0.8);
    }
    this.sound.music(playing, ratio);
    this.sound.machine(L.contact, this.stage === 'leaving' ? 0 : ratio);
    this.emit();
  }

  private step(dt: number) {
    const L = this.live;

    // arrival: the record is placed and the camera settles
    if (this.stage === 'arriving' && L.sceneReady) {
      const before = L.arrivalT;
      L.arrivalT = L.reduced ? ARRIVAL_TOTAL : L.arrivalT + dt;
      const k = (L.arrivalT - DROP_TIME[0]) / (DROP_TIME[1] - DROP_TIME[0]);
      L.drop = 1 - smooth(k);
      if (before < DROP_TIME[1] && L.arrivalT >= DROP_TIME[1] && !L.reduced) this.sound.play('settle', 0.6);
      if (L.arrivalT >= ARRIVAL_TOTAL) {
        L.drop = 0;
        this.stage = 'ready';
      }
    }

    // winding: each turn of the crank ticks the click over the ratchet
    if (L.winding && L.wind < 1) {
      const before = L.crank;
      L.wind = Math.min(1, L.wind + dt / WIND_TIME);
      L.crank += dt * CRANK_RPS * Math.PI * 2;
      const ticks = Math.floor((L.crank * CLICKS_PER_TURN) / (Math.PI * 2)) - Math.floor((before * CLICKS_PER_TURN) / (Math.PI * 2));
      for (let i = 0; i < Math.min(ticks, 3); i++) this.sound.play('ratchet', 0.5 + Math.random() * 0.15, 0.92 + Math.random() * 0.16);
      if (L.wind >= 1) this.sound.play('ratchet', 0.9, 0.7);
    }

    // the platter: driven by the spring, held by the brake, slowed by friction
    // below the last turn or so the spring can no longer overcome the governor and the felt
    const motor = smooth((L.wind - SPRING_FLOOR) / 0.015);
    let target = this.brakeOn || this.stage !== 'ready' ? 0 : (this.rpm / 60) * motor;
    if (target < 0.06) target = 0;
    const tau = target > L.speed ? 0.85 : this.brakeOn ? 0.28 : 0.7;
    L.speed += (target - L.speed) * (1 - Math.exp(-dt / tau));
    if (target === 0 && L.speed < 0.003) L.speed = 0;
    const revBefore = Math.floor(L.platter / (Math.PI * 2));
    L.platter += L.speed * dt * Math.PI * 2;
    const turned = Math.floor(L.platter / (Math.PI * 2)) !== revBefore;
    const capacityRevs = (L.duration + LEAD_IN + RESERVE) * NOMINAL_RPS;
    // while the visitor looks inside, the spring holds: the side goes round rather than running out
    if (L.anatomy < 0.01 || this.sideOver) L.wind = Math.max(0, L.wind - (L.speed * dt) / capacityRevs);

    L.brake = approach(L.brake, this.brakeOn ? BRAKE_ON_ANGLE : 0, dt, 9, 2.5);
    L.lever = approach(L.lever, this.rpm, dt, 10, 40);

    // the arm: swing over raised, then lower; or raise, then swing back to the rest
    const wasContact = L.contact;
    const groove = armAngleFor(this.grooveRadius());
    if (this.needleWanted) {
      const far = Math.abs(L.arm - groove) > 0.006;
      if (far && !L.contact) {
        L.lift = approach(L.lift, ARM_LIFT_UP, dt, 8, 0.6);
        if (L.lift > ARM_LIFT_UP * 0.85) L.arm = approach(L.arm, groove, dt, 4, 0.9);
      } else {
        L.arm = L.contact ? groove : approach(L.arm, groove, dt, 8, 0.9);
        // the last few millimetres are slow, as a careful hand would make them
        L.lift = approach(L.lift, 0, dt, 5, L.lift < 0.03 ? 0.12 : 0.45);
      }
      L.contact = L.lift < 0.0015 && Math.abs(L.arm - groove) < 0.01;
    } else {
      L.contact = false;
      const nearRest = Math.abs(L.arm - ARM_REST_ANGLE) < 0.01;
      if (!nearRest) {
        L.lift = approach(L.lift, ARM_LIFT_UP, dt, 8, 0.7);
        if (L.lift > ARM_LIFT_UP * 0.85) L.arm = approach(L.arm, ARM_REST_ANGLE, dt, 4, 0.9);
      } else {
        L.arm = approach(L.arm, ARM_REST_ANGLE, dt, 8, 0.9);
        L.lift = approach(L.lift, ARM_LIFT_REST, dt, 6, 0.4);
      }
    }
    if (L.contact && !wasContact) this.sound.play('drop', 0.75);

    // the groove: lead-in, then the music, then the locked run-out groove
    const ratio = L.speed / NOMINAL_RPS;
    if (L.contact && ratio > 0) {
      if (L.phase === 'lead') {
        L.lead = Math.max(0, L.lead - dt * ratio);
        if (L.lead === 0 && this.audio === 'ready') {
          L.phase = 'music';
          this.started = true;
        }
      } else if (L.phase === 'out') {
        L.out = Math.min(1, L.out + (dt * ratio) / 2.5);
        if (turned) this.sound.play('runout', 0.55 * Math.min(1, ratio), 0.9 + ratio * 0.1);
      }
    }
  }

  // ---------- what the interface shows ----------

  private compute(): Snapshot {
    const L = this.live;
    const ready = this.stage === 'ready';
    let step: Step = null;
    if (ready && !this.started && !L.contact) {
      if (L.wind < 0.3 && !(L.speed > 0.2)) step = 'wind';
      else if (this.brakeOn) step = 'brake';
      else if (!this.needleWanted) step = 'needle';
    }
    let message: Message = null;
    if (ready) {
      if (this.audio === 'error') message = 'error';
      else if (this.sideOver) message = null; // the ending speaks for itself; the choices wait at the edge
      else if (!this.started) {
        if (step === 'wind') message = !this.brakeOn && L.wind < SPRING_FLOOR + 0.01 ? 'noWind' : 'wind';
        else if (step) message = step;
        else if (L.contact && L.phase === 'lead' && L.lead === 0) message = 'loading';
        else if (this.needleWanted && L.wind < SPRING_FLOOR + 0.004) message = 'runDown';
      } else if (!this.needleWanted) message = 'needleUp';
      else if (this.brakeOn) message = 'brakeHeld';
      else if (L.wind < SPRING_FLOOR + 0.004) message = 'runDown';
      else if (L.wind < 0.1) message = 'lowWind';
      else if (L.contact && this.audio === 'loading') message = 'loading';
    }
    return {
      record: this.record,
      stage: this.stage,
      brakeOn: this.brakeOn,
      needleWanted: this.needleWanted,
      needleOn: L.contact,
      winding: L.winding,
      fullyWound: L.wind >= 0.995,
      rpm: this.rpm,
      muted: this.muted,
      audio: this.audio,
      started: this.started,
      sideOver: this.sideOver,
      auto: this.auto,
      finale: !this.sideOver ? 'none' : L.speed === 0 && ready ? 'still' : 'running',
      anatomyEnd: L.anatomy >= ANATOMY_END,
      explore: this.explore,
      explode: this.explodeTo,
      step,
      message,
    };
  }

  private emit() {
    const next = this.compute();
    const prev = this.snap;
    let same = true;
    for (const k in next) {
      if (next[k as keyof Snapshot] !== prev[k as keyof Snapshot]) {
        same = false;
        break;
      }
    }
    if (same) return;
    this.snap = next;
    this.listeners.forEach((fn) => fn());
  }
}
