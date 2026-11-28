// Everything the visitor hears at the machine.
//
// Music: streamed from the Internet Archive (PROMPT.md section 4), through Web Audio so the
// turntable's speed bends its pitch the way a real spring motor does.
//
// Foley: TEMPORARY. Every machine sound (ratchet, rumble, governor, surface noise, needle,
// brake, run-out groove) is synthesised here from noise and tones. Replace with recorded foley
// before launch (PROMPT.md 10.1).

import type { SoundShape } from './anatomy';

export interface MusicEvents {
  onReady: () => void;
  onWaiting: () => void;
  onError: () => void;
  onEnded: () => void;
  onDuration: (seconds: number) => void;
}

const ARCHIVE = 'https://archive.org/download/';
export const archiveUrl = (item: string) => `${ARCHIVE}${item}/${item}`;

function noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const buf = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/** Shellac surface: a bed of hiss with sparse ticks and the odd pop. Loops seamlessly enough. */
function crackleBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.round(sr * seconds), sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.05;
  const impulse = (at: number, amp: number, decay: number) => {
    const len = Math.round(sr * decay * 6);
    const sign = Math.random() < 0.5 ? -1 : 1;
    for (let j = 0; j < len && at + j < d.length; j++) {
      d[at + j] += sign * amp * Math.exp(-j / (sr * decay)) * (j % 2 ? -0.6 : 1);
    }
  };
  const ticks = Math.round(seconds * 38);
  for (let n = 0; n < ticks; n++) {
    const a = Math.random();
    impulse(Math.floor(Math.random() * d.length), 0.08 + a * a * 0.5, 0.00025);
  }
  const pops = Math.round(seconds * 1.2);
  for (let n = 0; n < pops; n++) impulse(Math.floor(Math.random() * d.length), 0.7, 0.0011);
  return buf;
}

/** A short one-shot, built from a function of time. */
function shot(ctx: AudioContext, seconds: number, f: (t: number) => number): AudioBuffer {
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.round(sr * seconds), sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = f(i / sr);
  return buf;
}

export class SoundRig {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicGain!: GainNode;
  private foley!: GainNode;
  private crackleGain!: GainNode;
  private rumbleGain!: GainNode;
  private whirrGain!: GainNode;
  private tickGain!: GainNode;
  private roomGain!: GainNode;
  private highpass!: BiquadFilterNode;
  private lowpass!: BiquadFilterNode;
  private shapeGain!: GainNode;
  private shape: SoundShape = { music: 1, highpass: 30, lowpass: 18000, crackle: 1, rumble: 1, whirr: 1, ticks: 0 };
  private shots: Record<string, AudioBuffer> = {};
  private el: HTMLAudioElement | null = null;
  private events: MusicEvents | null = null;
  private rate = 1;
  private muted = false;
  private wantPlaying = false;

  get unlocked() {
    return this.ctx !== null;
  }

  /** Must be called inside a user gesture (a click or key press). */
  unlock(events: MusicEvents) {
    this.events = events;
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    this.ctx = ctx;
    void ctx.resume();

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(ctx.destination);

    // the music passes through the audible anatomy (PROMPT.md 10.3): filters and a level that
    // change as parts come away
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0;
    this.highpass = ctx.createBiquadFilter();
    this.highpass.type = 'highpass';
    this.highpass.frequency.value = 30;
    this.lowpass = ctx.createBiquadFilter();
    this.lowpass.type = 'lowpass';
    this.lowpass.frequency.value = 18000;
    this.shapeGain = ctx.createGain();
    this.musicGain.connect(this.highpass).connect(this.lowpass).connect(this.shapeGain).connect(this.master);

    this.foley = ctx.createGain();
    this.foley.gain.value = 0.85;
    this.foley.connect(this.master);

    // surface noise: only while the needle is in the groove and the record turns
    const crackle = ctx.createBufferSource();
    crackle.buffer = crackleBuffer(ctx, 5);
    crackle.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 700;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6500;
    this.crackleGain = ctx.createGain();
    this.crackleGain.gain.value = 0;
    crackle.connect(hp).connect(lp).connect(this.crackleGain).connect(this.foley);
    crackle.start();

    // the platter and motor: a low rumble, and the governor's faint friction whirr
    const noise = noiseBuffer(ctx, 3);
    const rumble = ctx.createBufferSource();
    rumble.buffer = noise;
    rumble.loop = true;
    const rlp = ctx.createBiquadFilter();
    rlp.type = 'lowpass';
    rlp.frequency.value = 85;
    this.rumbleGain = ctx.createGain();
    this.rumbleGain.gain.value = 0;
    rumble.connect(rlp).connect(this.rumbleGain).connect(this.foley);
    rumble.start();

    const whirr = ctx.createBufferSource();
    whirr.buffer = noise;
    whirr.loop = true;
    whirr.playbackRate.value = 0.73;
    const wbp = ctx.createBiquadFilter();
    wbp.type = 'bandpass';
    wbp.frequency.value = 1150;
    wbp.Q.value = 7;
    this.whirrGain = ctx.createGain();
    this.whirrGain.gain.value = 0;
    whirr.connect(wbp).connect(this.whirrGain).connect(this.foley);
    whirr.start();

    // the gear train, heard only when the motor is all that is left: a soft, uneven ticking
    const ticks = ctx.createBufferSource();
    ticks.buffer = shot(ctx, 1, (t) => {
      const beats = [0.02, 0.13, 0.25, 0.36, 0.48, 0.6, 0.71, 0.83, 0.94];
      let y = 0;
      for (const b of beats) if (t >= b) y += Math.exp(-(t - b) * 700) * Math.sin((t - b) * 2 * Math.PI * 2600) * 0.5;
      return y;
    });
    ticks.loop = true;
    this.tickGain = ctx.createGain();
    this.tickGain.gain.value = 0;
    ticks.connect(this.tickGain).connect(this.foley);
    ticks.start();

    // the room: a low, warm bed of air, barely there, with a slow drift (PROMPT.md 5, beats 0–1)
    const room = ctx.createBufferSource();
    room.buffer = (() => {
      const sr = ctx.sampleRate;
      const buf = ctx.createBuffer(1, sr * 6, sr);
      const d = buf.getChannelData(0);
      let b = 0;
      for (let i = 0; i < d.length; i++) {
        // brown noise: each sample a small step from the last
        b = (b + (Math.random() * 2 - 1) * 0.02) * 0.995;
        d[i] = b * 3;
      }
      return buf;
    })();
    room.loop = true;
    const roomLp = ctx.createBiquadFilter();
    roomLp.type = 'lowpass';
    roomLp.frequency.value = 420;
    this.roomGain = ctx.createGain();
    this.roomGain.gain.value = 0;
    room.connect(roomLp).connect(this.roomGain).connect(this.master);
    room.start();
    this.roomGain.gain.setTargetAtTime(0.16, ctx.currentTime + 0.3, 1.2);

    const rnd = () => Math.random() * 2 - 1;
    /** Noise through a one-pole low-pass, shaped by an envelope: softer than raw noise. */
    const soft = (k: number, env: (t: number) => number) => {
      let y = 0;
      return (t: number) => {
        y += (rnd() - y) * k;
        return y * env(t);
      };
    };
    this.shots = {
      // the click dropping into a ratchet tooth: a sharp tick with a little ring
      ratchet: shot(ctx, 0.045, (t) => Math.exp(-t * 260) * (rnd() * 0.6 + Math.sin(t * 2 * Math.PI * 3900) * 0.5)),
      // the needle meeting the record: a soft thump in the horn and a scratch
      drop: shot(ctx, 0.22, (t) => Math.exp(-t * 26) * Math.sin(2 * Math.PI * (95 - 260 * t) * t) * 0.9 + Math.exp(-t * 90) * rnd() * 0.35),
      // lifting off: a short skid
      lift: shot(ctx, 0.12, (t) => Math.exp(-t * 40) * rnd() * 0.25 * Math.min(1, t * 60)),
      // felt on the platter rim
      brake: shot(ctx, 0.2, (t) => Math.exp(-t * 18) * rnd() * 0.22 * Math.min(1, t * 40)),
      // the record settling onto the felt
      settle: shot(ctx, 0.25, (t) => Math.exp(-t * 22) * (Math.sin(2 * Math.PI * 70 * t) * 0.5 + rnd() * 0.08)),
      // one turn of the locked groove at the end of the side
      runout: shot(ctx, 0.16, (t) => Math.exp(-t * 300) * (0.9 + rnd() * 0.2) + Math.exp(-t * 25) * rnd() * 0.07),
      // a card sleeve brushing its neighbours on the shelf
      sleeve: shot(ctx, 0.14, soft(0.18, (t) => Math.sin(Math.PI * Math.min(1, t / 0.14)) * 0.22)),
      // a record drawn out of its paper
      paper: shot(ctx, 0.6, soft(0.3, (t) => Math.sin(Math.PI * Math.min(1, t / 0.6)) ** 2 * 0.3)),
    };

    const el = new Audio();
    el.crossOrigin = 'anonymous';
    el.preload = 'auto';
    // a spring motor that slows down drops the pitch, as a real one does
    el.preservesPitch = false;
    (el as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = false;
    el.addEventListener('canplay', () => this.events?.onReady());
    el.addEventListener('playing', () => this.events?.onReady());
    el.addEventListener('waiting', () => this.events?.onWaiting());
    el.addEventListener('error', () => {
      if (el.getAttribute('src')) this.events?.onError();
    });
    el.addEventListener('ended', () => this.events?.onEnded());
    el.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(el.duration)) this.events?.onDuration(el.duration);
    });
    ctx.createMediaElementSource(el).connect(this.musicGain);
    this.el = el;
  }

  /** Start fetching a side. */
  load(item: string) {
    const el = this.el;
    if (!el) return;
    this.wantPlaying = false;
    el.pause();
    el.src = archiveUrl(item);
    el.load();
  }

  get currentTime() {
    return this.el?.currentTime ?? 0;
  }

  set currentTime(t: number) {
    if (this.el) this.el.currentTime = t;
  }

  get duration() {
    const d = this.el?.duration;
    return d && Number.isFinite(d) ? d : 0;
  }

  /** Play or hold the music, at a rate following the turntable. */
  music(play: boolean, rate: number) {
    const el = this.el;
    const ctx = this.ctx;
    if (!el || !ctx) return;
    const r = Math.min(1.3, Math.max(0.2, rate));
    if (Math.abs(r - this.rate) > 0.003) {
      this.rate = r;
      el.playbackRate = r;
    }
    if (play === this.wantPlaying) return;
    this.wantPlaying = play;
    const now = ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    if (play) {
      this.musicGain.gain.setTargetAtTime(1, now, 0.03);
      void el.play().catch(() => {
        this.wantPlaying = false;
      });
    } else {
      this.musicGain.gain.setTargetAtTime(0, now, 0.02);
      window.setTimeout(() => {
        if (!this.wantPlaying) el.pause();
      }, 120);
    }
  }

  /** Continuous machine sounds, set every frame. */
  machine(contact: boolean, speedRatio: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const s = Math.max(0, speedRatio);
    const k = this.shape;
    this.crackleGain.gain.setTargetAtTime(contact ? Math.min(1.1, s) * 0.32 * k.crackle : 0, now, 0.04);
    this.rumbleGain.gain.setTargetAtTime(Math.min(1, s) * 0.5 * k.rumble, now, 0.15);
    this.whirrGain.gain.setTargetAtTime(Math.min(1, s) * 0.035 * k.whirr, now, 0.15);
    this.tickGain.gain.setTargetAtTime(Math.min(1, s) * 0.3 * k.ticks, now, 0.1);
  }

  play(
    name: 'ratchet' | 'drop' | 'lift' | 'brake' | 'settle' | 'runout' | 'sleeve' | 'paper',
    gain = 1,
    rate = 1,
  ) {
    const ctx = this.ctx;
    const buf = this.shots[name];
    if (!ctx || !buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(this.foley);
    src.start();
  }

  /** The audible anatomy: how the sound changes as parts come away. */
  setShape(shape: SoundShape) {
    const prev = this.shape;
    this.shape = shape;
    const ctx = this.ctx;
    if (!ctx) return;
    const moved =
      Math.abs(prev.music - shape.music) > 0.002 ||
      Math.abs(prev.highpass - shape.highpass) > 1 ||
      Math.abs(prev.lowpass - shape.lowpass) > 5;
    if (!moved) return;
    const now = ctx.currentTime;
    this.shapeGain.gain.setTargetAtTime(shape.music, now, 0.08);
    this.highpass.frequency.setTargetAtTime(shape.highpass, now, 0.08);
    this.lowpass.frequency.setTargetAtTime(shape.lowpass, now, 0.08);
  }

  /** While the visitor is looking inside, the side goes round again rather than running out. */
  setLoop(loop: boolean) {
    if (this.el && this.el.loop !== loop) this.el.loop = loop;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }

  /** Quieten everything, for leaving the machine. */
  hush() {
    this.music(false, this.rate);
    this.machine(false, 0);
  }
}
