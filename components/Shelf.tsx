'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FILLER_H, FILLER_LEFT, FILLER_RIGHT, FILLER_W, type FillerSpine } from '@/lib/filler';
import { LAST, RECORDS, type RecordData } from '@/lib/records';
import { clamp, computeDims, placeX, turn, type Dims } from '@/lib/shelfMath';
import RecordSheet, { type SheetOrigin } from './RecordSheet';
import Sleeve from './Sleeve';
import css from './Shelf.module.css';

/** Everything that changes every frame lives here, outside React state. */
interface Live {
  s: number;
  target: number;
  d: Dims;
  active: number;
  down: boolean;
  dragging: boolean;
  startX: number;
  startTarget: number;
  dragEndedAt: number;
  lastX: number;
  lastTime: number;
  vx: number;
  mx: number;
  my: number;
  hover: number;
  overCover: boolean;
  tiltX: number;
  tiltY: number;
  lifts: number[];
  cursor: number;
  open: boolean;
  away: boolean;
  fine: boolean;
  reduced: boolean;
  wheelTimer: number;
}

const TILT_Y = 8;
const TILT_X = 5;
const LEAN = -2.5;
/**
 * The record's container sits at 45 degrees to both its spine and its cover (the faces are
 * counter-rotated in Shelf.module.css). A container turned exactly edge-on to the screen is not
 * hit-tested by the browser, which made the centred sleeve untappable on touch devices.
 */
const SKEW = 45;

function Filler({ spines, id, mirror }: { spines: FillerSpine[]; id: string; mirror: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${FILLER_W} ${FILLER_H}`}
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', transform: mirror ? 'scaleX(-1)' : undefined }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#060302" stopOpacity="0.2" />
          <stop offset="0.1" stopColor="#060302" stopOpacity="0.5" />
          <stop offset="0.38" stopColor="#060302" stopOpacity="0.86" />
          <stop offset="1" stopColor="#060302" stopOpacity="0.97" />
        </linearGradient>
      </defs>
      {spines.map((sp, i) => (
        <g key={i}>
          <rect x={sp.x} y={FILLER_H - sp.h} width={sp.w} height={sp.h} fill={sp.fill} />
          {sp.band !== null && (
            <rect
              x={sp.x}
              y={FILLER_H - sp.h + sp.band}
              width={sp.w}
              height={9}
              fill="rgba(233,220,196,0.07)"
            />
          )}
        </g>
      ))}
      <rect width={FILLER_W} height={FILLER_H} fill={`url(#${id})`} />
    </svg>
  );
}

export default function Shelf({
  away = false,
  asleep = false,
  muted,
  onToggleSound,
  onCentredChange,
  onSheetOpen,
  onPlayStart,
  onHandover,
}: {
  /** The machine is showing: close any open record and stop moving. */
  away?: boolean;
  /** The threshold is in front: the shelf shows through but cannot be used yet. */
  asleep?: boolean;
  muted?: boolean;
  onToggleSound?: () => void;
  /** A different record has come to the centre. */
  onCentredChange?: () => void;
  onSheetOpen?: () => void;
  onPlayStart?: (record: RecordData, handoverPx: number) => void;
  onHandover?: () => void;
}) {
  const stageRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const recRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const live = useRef<Live>({
    s: 0,
    target: 0,
    d: computeDims(1280, 800),
    active: 0,
    down: false,
    dragging: false,
    startX: 0,
    startTarget: 0,
    dragEndedAt: -1e9,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    mx: 0,
    my: 0,
    hover: -1,
    overCover: false,
    tiltX: 0,
    tiltY: 0,
    lifts: RECORDS.map(() => 0),
    cursor: 0,
    open: false,
    away: false,
    fine: false,
    reduced: false,
    wheelTimer: 0,
  }).current;

  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState<{ index: number; origin: SheetOrigin } | null>(null);
  const [ready, setReady] = useState(false);

  const goTo = useCallback(
    (i: number) => {
      live.target = clamp(Math.round(i), 0, LAST);
    },
    [live],
  );

  /** Step from where the shelf is heading, so quick repeated presses each count. */
  const step = useCallback(
    (by: number) => {
      live.target = clamp(Math.round(live.target) + by, 0, LAST);
    },
    [live],
  );

  const openRecord = useCallback(
    (i: number) => {
      if (live.open) return;
      const cover = coverRefs.current[i];
      if (!cover) return;
      const b = cover.getBoundingClientRect();
      // the cover leans a little, so its bounding box is slightly larger than the card
      const lean = (Math.abs(LEAN) * Math.PI) / 180;
      const size = b.width / (Math.cos(lean) + Math.sin(lean));
      live.open = true;
      live.hover = -1;
      live.overCover = false;
      setSheet({ index: i, origin: { cx: b.left + b.width / 2, cy: b.top + b.height / 2, size } });
      onSheetOpen?.();
    },
    [live, onSheetOpen],
  );

  const closeSheet = useCallback(() => {
    live.open = false;
    setSheet(null);
    sceneRef.current?.focus({ preventScroll: true });
  }, [live]);

  const centredChange = useRef(onCentredChange);
  useEffect(() => {
    centredChange.current = onCentredChange;
  }, [onCentredChange]);

  // When the threshold lifts, the shelf takes keyboard focus.
  const wasAsleep = useRef(asleep);
  useEffect(() => {
    if (wasAsleep.current && !asleep) sceneRef.current?.focus({ preventScroll: true });
    wasAsleep.current = asleep;
  }, [asleep]);

  // While the machine is showing, the open record is put away and the shelf rests.
  const wasAway = useRef(false);
  useEffect(() => {
    live.away = away;
    if (away) {
      live.open = false;
      setSheet(null);
    } else if (wasAway.current) {
      sceneRef.current?.focus({ preventScroll: true });
    }
    wasAway.current = away;
  }, [away, live]);

  // Measure, then run the one loop that places everything.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const readPrefs = () => {
      live.fine = finePointer.matches;
      live.reduced = reducedMotion.matches;
      stage.toggleAttribute('data-fine', live.fine);
    };
    readPrefs();
    finePointer.addEventListener('change', readPrefs);
    reducedMotion.addEventListener('change', readPrefs);

    const measure = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      live.d = computeDims(w, h);
      stage.style.setProperty('--S', `${live.d.S}px`);
      stage.style.setProperty('--t', `${live.d.t}px`);
      stage.style.setProperty('--base', `${live.d.base}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    setReady(true);

    const onMove = (e: PointerEvent) => {
      live.mx = e.clientX;
      live.my = e.clientY;
      const el = e.target instanceof Element ? e.target : null;
      const rec = el?.closest<HTMLElement>('[data-u]');
      live.hover = rec ? Number(rec.dataset.u) : -1;
      live.overCover = !!el?.closest('[data-cover]');

      if (!live.down || live.open) return;
      const dx = e.clientX - live.startX;
      if (!live.dragging && Math.abs(dx) > 6) {
        live.dragging = true;
        stage.setAttribute('data-drag', '');
      }
      if (live.dragging) {
        const now = performance.now();
        const dt = now - live.lastTime;
        if (dt > 0) live.vx = 0.7 * ((e.clientX - live.lastX) / dt) + 0.3 * live.vx;
        live.lastX = e.clientX;
        live.lastTime = now;
        live.target = clamp(live.startTarget - dx / live.d.dragStep, -0.35, LAST + 0.35);
      }
    };

    const onUp = () => {
      if (!live.down) return;
      live.down = false;
      if (live.dragging) {
        live.dragging = false;
        stage.removeAttribute('data-drag');
        const stale = performance.now() - live.lastTime > 90;
        const glide = stale ? 0 : clamp((-live.vx * 170) / live.d.dragStep, -1.2, 1.2);
        live.target = clamp(Math.round(live.target + glide), 0, LAST);
        // the click that follows a drag is not a choice
        live.dragEndedAt = performance.now();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      if (live.away) {
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = live.d;

      const stiffness = live.dragging ? 22 : 6.5;
      const a = live.reduced ? 1 : 1 - Math.exp(-stiffness * dt);
      live.s += (live.target - live.s) * a;
      if (Math.abs(live.target - live.s) < 0.0004) live.s = live.target;

      const centred = clamp(Math.round(live.s), 0, LAST);
      if (centred !== live.active) {
        live.active = centred;
        setActive(centred);
        centredChange.current?.();
      }

      // the centred sleeve leans toward the hand
      let ty = 0;
      let tx = 0;
      const calm = !live.open && !live.dragging;
      if (live.fine && calm && !live.reduced) {
        const cx = stage.clientWidth / 2;
        const cy = d.base - d.S / 2;
        ty = clamp((live.mx - cx) / (d.S * 0.9), -1, 1) * TILT_Y;
        tx = -clamp((live.my - cy) / (d.S * 0.9), -1, 1) * TILT_X;
      }
      const ta = live.reduced ? 1 : 1 - Math.exp(-7 * dt);
      live.tiltY += (ty - live.tiltY) * ta;
      live.tiltX += (tx - live.tiltX) * ta;

      const la = live.reduced ? 1 : 1 - Math.exp(-12 * dt);
      for (let i = 0; i <= LAST; i++) {
        const el = recRefs.current[i];
        if (!el) continue;
        const o = turn(i - live.s);
        const want = calm && live.fine && live.hover === i && o < 0.4 ? 1 : 0;
        live.lifts[i] += (want - live.lifts[i]) * la;
        const lift = live.lifts[i];
        const x = placeX(i, live.s, d);
        const y = -o * d.S * 0.03 - lift * d.S * 0.04;
        const z = (-d.S / 2) * (1 - o) + o * d.pop + lift * d.S * 0.05;
        el.style.transform =
          `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) ` +
          `rotateZ(${(LEAN * o).toFixed(3)}deg) rotateX(${(live.tiltX * o).toFixed(3)}deg) ` +
          `rotateY(${(-90 * o + live.tiltY * o + SKEW).toFixed(3)}deg)`;
        el.style.setProperty('--o', o.toFixed(3));
      }

      // the unlit wall either side follows the row and parts with it
      const xl = placeX(-1, live.s, d) + d.t / 2;
      const xr = placeX(LAST + 1, live.s, d) - d.t / 2;
      if (leftRef.current) leftRef.current.style.transform = `translate3d(${xl.toFixed(2)}px,0,0)`;
      if (rightRef.current) rightRef.current.style.transform = `translate3d(${xr.toFixed(2)}px,0,0)`;
      if (glowRef.current) {
        const gx = placeX(LAST / 2, live.s, d);
        glowRef.current.style.transform = `translate3d(${gx.toFixed(2)}px,0,${-(d.S + 60)}px)`;
      }

      const cur = cursorRef.current;
      if (cur) {
        const show = live.fine && calm && live.overCover && live.hover === live.active ? 1 : 0;
        live.cursor += (show - live.cursor) * (live.reduced ? 1 : 1 - Math.exp(-14 * dt));
        cur.style.transform = `translate3d(${live.mx}px,${live.my}px,0) translate(-50%,-50%) scale(${live.cursor.toFixed(3)})`;
        cur.style.opacity = live.cursor.toFixed(3);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(live.wheelTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      finePointer.removeEventListener('change', readPrefs);
      reducedMotion.removeEventListener('change', readPrefs);
    };
  }, [live, openRecord]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || live.open) return;
    live.down = true;
    live.dragging = false;
    live.startX = e.clientX;
    live.lastX = e.clientX;
    live.lastTime = performance.now();
    live.vx = 0;
    live.startTarget = live.target;
  };

  // A click or tap chooses: a spine comes to the centre, the centred sleeve opens.
  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (live.open || performance.now() - live.dragEndedAt < 350) return;
    const rec = (e.target as Element).closest<HTMLElement>('[data-u]');
    if (!rec) return;
    const u = Number(rec.dataset.u);
    const centred = clamp(Math.round(live.target), 0, LAST);
    if (u === centred && Math.abs(live.s - centred) < 0.25) openRecord(centred);
    else live.target = u;
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (live.open) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    live.target = clamp(live.target + delta / 240, -0.3, LAST + 0.3);
    window.clearTimeout(live.wheelTimer);
    live.wheelTimer = window.setTimeout(() => goTo(live.target), 140);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (live.open) return;
    const centred = clamp(Math.round(live.target), 0, LAST);
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        step(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        step(-1);
        break;
      case 'Home':
        goTo(0);
        break;
      case 'End':
        goTo(LAST);
        break;
      case 'Enter':
      case ' ':
        openRecord(centred);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const rec = RECORDS[active];

  return (
    <main
      className={css.stage}
      ref={stageRef}
      data-ready={ready ? '' : undefined}
      data-away={away ? '' : undefined}
      inert={away || asleep}
    >
      <div className={css.room} inert={sheet !== null}>
        <header className={css.top}>
          <h1 className={css.wordmark}>herumi</h1>
          <div className={css.topRight}>
            <p className={css.tonight}>Tonight&rsquo;s six</p>
            {onToggleSound && (
              <button type="button" className={css.sound} aria-pressed={!muted} onClick={onToggleSound}>
                {muted ? 'Sound off' : 'Sound on'}
              </button>
            )}
          </div>
        </header>

        <div
          className={css.scene}
          ref={sceneRef}
          role="listbox"
          tabIndex={0}
          aria-label="Tonight&rsquo;s records. Use the arrow keys to browse and Enter to open."
          aria-orientation="horizontal"
          aria-activedescendant={`record-${active}`}
          onPointerDown={onPointerDown}
          onClick={onClick}
          onWheel={onWheel}
          onKeyDown={onKeyDown}
        >
          <div className={css.row} role="presentation">
            <div className={css.glow} ref={glowRef} aria-hidden="true" />
            <div className={css.ledgeTop} aria-hidden="true" />
            <div className={css.ledgeLip} aria-hidden="true" />

            <div className={`${css.block} ${css.blockLeft}`} ref={leftRef} aria-hidden="true">
              <Filler spines={FILLER_LEFT} id="filler-left" mirror />
              <div className={css.blockEnd} />
            </div>
            <div className={`${css.block} ${css.blockRight}`} ref={rightRef} aria-hidden="true">
              <Filler spines={FILLER_RIGHT} id="filler-right" mirror={false} />
              <div className={css.blockEnd} />
            </div>

            {RECORDS.map((r, i) => (
              <div
                key={r.id}
                id={`record-${i}`}
                role="option"
                aria-selected={i === active}
                aria-label={`${r.no}. ${r.title}, ${r.performer}, ${r.year}`}
                data-u={i}
                className={css.rec}
                ref={(el) => {
                  recRefs.current[i] = el;
                }}
              >
                <div className={`${css.face} ${css.spine}`} style={{ background: r.field, color: r.text }}>
                  <span className={css.spineNo}>{r.no}</span>
                  <span className={css.spineBand} style={{ background: r.ink }} />
                  <span className={css.spineLight} />
                  <span className={css.shade} />
                </div>
                <div
                  className={`${css.face} ${css.cover}`}
                  data-cover
                  ref={(el) => {
                    coverRefs.current[i] = el;
                  }}
                >
                  <Sleeve record={r} />
                  <span className={css.shade} />
                  <span className={css.ring} />
                </div>
                <div className={`${css.face} ${css.back}`} style={{ background: r.field }} />
                <div className={`${css.face} ${css.mouth}`} />
              </div>
            ))}
          </div>
        </div>

        <div className={css.vignette} aria-hidden="true" />

        <div className={css.caption} aria-live="polite" aria-atomic="true">
          <div key={rec.id} className={css.captionInner}>
            <p className={css.title}>{rec.title}</p>
            <p className={css.meta}>
              {rec.performer} <span aria-hidden="true">&middot;</span> {rec.year}
            </p>
          </div>
        </div>

        <button
          type="button"
          className={`${css.arrow} ${css.prev}`}
          onClick={() => step(-1)}
          disabled={active === 0}
          aria-label="Previous record"
        >
          <span aria-hidden="true">&larr;</span>
        </button>
        <button
          type="button"
          className={`${css.arrow} ${css.next}`}
          onClick={() => step(1)}
          disabled={active === LAST}
          aria-label="Next record"
        >
          <span aria-hidden="true">&rarr;</span>
        </button>

        <p className={css.hint}>
          <span className={css.hintFine}>Drag, scroll or use the arrow keys</span>
          <span className={css.hintTouch}>Swipe to browse, tap to open</span>
        </p>
        <p className={css.count} aria-hidden="true">
          {rec.no} / {RECORDS[LAST].no}
        </p>
      </div>

      <div className={css.cursor} ref={cursorRef} aria-hidden="true">
        Open
      </div>
      <div className={css.veil} aria-hidden="true" />

      {sheet && (
        <RecordSheet
          record={RECORDS[sheet.index]}
          origin={sheet.origin}
          onClosed={closeSheet}
          onPlayStart={onPlayStart}
          onHandover={onHandover}
        />
      )}
    </main>
  );
}
