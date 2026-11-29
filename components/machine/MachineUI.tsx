'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { RETURN, START, showing } from '@/lib/machine/anatomy';
import { NOMINAL_RPS, type MachineEngine, type Message } from '@/lib/machine/engine';
import css from './MachineUI.module.css';

const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

function messageText(m: Message, touch: boolean): string {
  switch (m) {
    case 'wind':
      return touch ? 'Press and hold the crank to wind the spring.' : 'Hold the crank to wind the spring.';
    case 'noWind':
      return 'The spring is not wound, so the turntable cannot turn. Wind it first.';
    case 'brake':
      return 'Release the brake. The turntable comes up to speed.';
    case 'needle':
      return 'Lower the needle onto the record.';
    case 'loading':
      return 'Fetching the side from the Internet Archive…';
    case 'error':
      return 'This side could not be fetched. Check the connection, then lift and lower the needle.';
    case 'needleUp':
      return 'Lower the needle to carry on.';
    case 'brakeHeld':
      return 'The brake is on. Release it to carry on.';
    case 'lowWind':
      return 'The spring is running down. Wind it to keep the record turning.';
    case 'runDown':
      return 'The spring has run down. Wind it to carry on.';
    case 'sideOver':
      return 'That is the end of the side. Lift the needle.';
    case 'sideDone':
      return 'That was the whole side. Choose another record from the shelf.';
    default:
      return '';
  }
}

/** What the visitor would hear now, in words: shown while the sound is off (PROMPT.md 7.1). */
function caption(engine: MachineEngine): string {
  const L = engine.live;
  const snap = engine.getSnapshot();
  const ratio = L.speed / NOMINAL_RPS;
  const p = L.anatomy;
  const parts: string[] = [];
  if (L.winding && L.wind < 1) parts.push('Ratchet clicking as the spring winds');
  if (L.contact && ratio > 0.05) {
    if (L.phase === 'lead') parts.push('Needle crackling in the lead-in groove');
    else if (L.phase === 'out') parts.push('Needle clicking in the run-out groove, once a turn');
    else if (p > START && p < RETURN[0]) {
      const s = showing(p);
      if (s) parts.push(s.chapter.hear);
    } else if (p >= RETURN[0] && p < RETURN[1]) parts.push('The sound returning, layer by layer');
    else if (snap.record) parts.push(`Music: ${snap.record.title}, ${snap.record.performer}${ratio < 0.9 ? ', slowing, the pitch falling' : ''}`);
  } else if (ratio > 0.05) parts.push('The turntable turning');
  return parts.join(' \u00b7 ');
}

export default function MachineUI({
  engine,
  onLeave,
  onLookInside,
  onBackToControls,
}: {
  engine: MachineEngine;
  onLeave: () => void;
  /** Scroll to the first chapter of the anatomy. */
  onLookInside?: () => void;
  /** Scroll back up to the controls from the end of the anatomy. */
  onBackToControls?: () => void;
}) {
  const snap = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
  const timeRef = useRef<HTMLSpanElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLDivElement>(null);
  const [touch, setTouch] = useState(false);
  const windRef = useRef<HTMLButtonElement>(null);
  const brakeRef = useRef<HTMLButtonElement>(null);
  const needleRef = useRef<HTMLButtonElement>(null);
  const explodeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTouch(window.matchMedia('(hover: none), (pointer: coarse)').matches);
  }, []);

  // continuous readouts, without re-rendering
  useEffect(() => {
    let raf = 0;
    let lastPct = -1;
    const frame = () => {
      const L = engine.live;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${L.wind.toFixed(3)})`;
      const pct = Math.round(L.wind * 20) * 5;
      if (pct !== lastPct && meterRef.current) {
        meterRef.current.setAttribute('aria-valuenow', String(pct));
        meterRef.current.setAttribute('aria-valuetext', `${pct}% wound`);
        lastPct = pct;
      }
      if (timeRef.current) timeRef.current.textContent = fmt(engine.position);
      const ui = uiRef.current;
      // captions while the sound is off
      const cap = captionRef.current;
      if (cap) {
        const text = engine.getSnapshot().muted && engine.getSnapshot().stage === 'ready' ? caption(engine) : '';
        if (cap.textContent !== text) {
          cap.textContent = text;
          cap.toggleAttribute('data-on', text !== '');
        }
      }
      // the light narrowing to the slit at the very end
      ui?.style.setProperty('--slit', L.slit.toFixed(3));
      // while the visitor is looking inside, the controls step aside
      const deep = L.anatomy > 0.02;
      if (ui && ui.hasAttribute('data-deep') !== deep) {
        ui.toggleAttribute('data-deep', deep);
        bottomRef.current?.toggleAttribute('inert', deep || engine.getSnapshot().stage !== 'ready');
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [engine]);

  // tell the camera how much of the screen the controls take, so the machine is framed clear of them
  useEffect(() => {
    const ui = uiRef.current;
    if (!ui) return;
    const measure = () => {
      const H = ui.clientHeight;
      const top = topRef.current?.getBoundingClientRect();
      const bottom = bottomRef.current?.getBoundingClientRect();
      const now = nowRef.current?.getBoundingClientRect();
      let insetTop = top ? top.bottom : 0;
      let insetBottom = bottom ? H - bottom.top : 0;
      if (now && now.height) {
        if (now.top < H / 2) insetTop = Math.max(insetTop, now.bottom);
        else insetBottom = Math.max(insetBottom, H - now.top);
      }
      engine.live.insets = { top: Math.round(insetTop), bottom: Math.round(insetBottom), left: 0, right: 0 };
    };
    measure();
    const ro = new ResizeObserver(measure);
    [ui, topRef.current, bottomRef.current, nowRef.current].forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, [engine, snap.record, snap.started]);

  // after a few seconds of listening, an invitation to look inside (PROMPT.md 7.5)
  const [cue, setCue] = useState(false);
  const listening = snap.started && snap.needleOn && !snap.sideOver;
  useEffect(() => {
    if (!listening || !onLookInside) return;
    const id = window.setTimeout(() => setCue(true), 8000);
    return () => window.clearTimeout(id);
  }, [listening, onLookInside]);
  useEffect(() => {
    if (!snap.started) setCue(false);
  }, [snap.started]);

  // when a record has arrived, put keyboard focus on the control for the first step
  const arrived = snap.stage === 'ready';
  useEffect(() => {
    if (!arrived) return;
    const step = engine.getSnapshot().step;
    const el = step === 'brake' ? brakeRef.current : step === 'needle' ? needleRef.current : windRef.current;
    el?.focus({ preventScroll: true });
  }, [arrived, snap.record, engine]);

  // after "Play it again" the ritual starts over: focus goes back to its first control
  const wasStarted = useRef(false);
  useEffect(() => {
    if (wasStarted.current && !snap.started && snap.stage === 'ready') {
      const step = engine.getSnapshot().step;
      const el = step === 'brake' ? brakeRef.current : step === 'needle' ? needleRef.current : windRef.current;
      el?.focus({ preventScroll: true });
    }
    wasStarted.current = snap.started;
  }, [snap.started, snap.stage, engine]);

  // the button that starts exploring goes away with the choices: focus moves to what replaces it
  useEffect(() => {
    if (snap.explore) explodeRef.current?.focus({ preventScroll: true });
  }, [snap.explore]);

  // letting go anywhere stops the winding
  useEffect(() => {
    const stop = () => engine.stopWinding();
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('blur', stop);
    };
  }, [engine]);

  const r = snap.record;
  const ready = snap.stage === 'ready';
  // beat 7: the side is over, or the visitor has come through the whole anatomy
  const ending = snap.finale !== 'none';
  const showChoices = ready && !snap.explore && (ending || snap.anatomyEnd);
  const text = messageText(snap.message, touch);
  const apart = snap.explode === 0 ? 'Assembled' : snap.explode === 100 ? 'Exploded' : `${snap.explode}%`;
  const next = (s: 'wind' | 'brake' | 'needle') => (snap.step === s && !snap.auto ? '' : undefined);

  return (
    <div
      className={css.ui}
      ref={uiRef}
      data-ready={ready ? '' : undefined}
      data-finale={ending || snap.explore ? '' : undefined}
    >
      <div className={css.dusk} aria-hidden="true" />
      <p className={css.caption} ref={captionRef} />
      <div className={css.slit} aria-hidden="true" />
      <header className={css.top} ref={topRef}>
        <div className={css.home}>
          <button type="button" className={css.wordmark} onClick={onLeave} aria-label="herumi. Back to the shelf">
            herumi
          </button>
          <button type="button" className={css.back} onClick={onLeave}>
            <span aria-hidden="true">&larr;</span> The shelf
          </button>
        </div>
        <div className={css.right}>
          <p className={css.readout}>
            Side A <span aria-hidden="true">&middot;</span> <span ref={timeRef}>00:00</span>
            <span className={css.of}> / {r?.length ?? ''}</span>
          </p>
          <button
            type="button"
            className={css.sound}
            aria-pressed={!snap.muted}
            onClick={() => engine.setMuted(!snap.muted)}
          >
            {snap.muted ? 'Sound off' : 'Sound on'}
          </button>
        </div>
      </header>

      <div className={css.bottom} ref={bottomRef} inert={!ready}>
        <p className={css.message} aria-live="polite">
          {text}
        </p>

        <div className={css.row}>
          <div className={css.strip} role="group" aria-label="The gramophone">
            <button
              type="button"
              ref={windRef}
              className={css.control}
              data-next={next('wind')}
              aria-pressed={snap.winding}
              aria-describedby="spring-meter"
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.preventDefault();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // not every pointer can be captured; letting go anywhere still stops winding
                }
                engine.startWinding();
              }}
              onPointerUp={() => engine.stopWinding()}
              onLostPointerCapture={() => engine.stopWinding()}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  engine.startWinding();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') engine.stopWinding();
              }}
              onContextMenu={(e) => e.preventDefault()}
            >
              <span className={css.name}>Wind</span>
              <span className={css.state}>{snap.fullyWound ? 'Full' : 'Hold'}</span>
              <span
                className={css.meter}
                id="spring-meter"
                ref={meterRef}
                role="meter"
                aria-label="Spring"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
              >
                <span className={css.fill} ref={fillRef} />
              </span>
            </button>

            <button
              type="button"
              ref={brakeRef}
              className={css.control}
              data-next={next('brake')}
              aria-pressed={snap.brakeOn}
              onClick={() => engine.toggleBrake()}
            >
              <span className={css.name}>Brake</span>
              <span className={css.state}>{snap.brakeOn ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              ref={needleRef}
              className={css.control}
              data-next={next('needle')}
              aria-pressed={snap.needleWanted}
              onClick={() => engine.toggleNeedle()}
            >
              <span className={css.name}>Needle</span>
              <span className={css.state}>{snap.needleWanted ? 'Down' : 'Up'}</span>
            </button>

            <label className={css.speed}>
              <span className={css.name}>Speed</span>
              <input
                type="range"
                min={70}
                max={90}
                step={1}
                value={snap.rpm}
                onChange={(e) => engine.setRpm(Number(e.target.value))}
                aria-valuetext={`${snap.rpm} revolutions per minute`}
              />
              <output className={css.state}>{snap.rpm} rpm</output>
            </label>
          </div>

          {!snap.started && ready && (
            <button type="button" className={css.auto} onClick={() => void engine.playForMe()} disabled={snap.auto}>
              {snap.auto ? 'Playing it for you…' : 'Play it for me'}
            </button>
          )}
          {snap.started && cue && onLookInside && (
            <button type="button" className={css.inside} onClick={onLookInside}>
              Scroll to look inside <span aria-hidden="true">&darr;</span>
            </button>
          )}
        </div>
      </div>

      {showChoices && (
        <nav className={css.choices} aria-label="After the side">
          {ending ? (
            <button type="button" onClick={() => engine.playAgain()}>
              Play it again
            </button>
          ) : (
            onBackToControls && (
              <button type="button" onClick={onBackToControls}>
                <span aria-hidden="true">&uarr;</span> Back to the controls
              </button>
            )
          )}
          <button type="button" onClick={onLeave}>
            Another record
          </button>
          <button type="button" onClick={() => engine.setExplore(true)}>
            Explore the machine
          </button>
        </nav>
      )}

      {snap.explore && (
        <div className={css.explore}>
          <p className={css.exploreHint}>{touch ? 'Drag to turn it · pinch to come closer' : 'Drag to turn it · scroll to come closer'}</p>
          <label className={`${css.speed} ${css.explode}`}>
            <span className={css.name}>Explode</span>
            <input
              type="range"
              ref={explodeRef}
              min={0}
              max={100}
              step={1}
              value={snap.explode}
              onChange={(e) => engine.setExplode(Number(e.target.value))}
              aria-valuetext={snap.explode % 100 === 0 ? apart : `${snap.explode}% apart`}
            />
            <output className={css.state}>{apart}</output>
          </label>
          <button type="button" className={css.done} onClick={() => engine.setExplore(false)}>
            Done
          </button>
        </div>
      )}

      {r && (
        <div className={css.now} ref={nowRef}>
          <p className={css.kicker}>
            No. {r.no} <span aria-hidden="true">&middot;</span> {r.issue}
          </p>
          <p className={css.title}>{r.title}</p>
          <p className={css.performer}>{r.performer}</p>
        </div>
      )}
    </div>
  );
}
