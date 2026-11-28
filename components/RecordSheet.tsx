'use client';

import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { RecordData } from '@/lib/records';
import { ARRIVAL_TILT } from '@/lib/machine/geometry';
import { DISC_RATIO } from './Disc';
import Sleeve from './Sleeve';
import css from './RecordSheet.module.css';

gsap.registerPlugin(useGSAP);

/** Where the sleeve was on the shelf when it was opened: centre and side, in viewport px. */
export interface SheetOrigin {
  cx: number;
  cy: number;
  size: number;
}

/** The record slides half out: its centre ends on the sleeve's open edge. */
const SLIDE_PERCENT = (0.5 / DISC_RATIO) * 100;

export default function RecordSheet({
  record,
  origin,
  onClosed,
  onPlayStart,
  onHandover,
}: {
  record: RecordData;
  origin: SheetOrigin;
  onClosed: () => void;
  /** Called inside the click on "Play this side", so sound can be unlocked. */
  onPlayStart?: (record: RecordData, handoverPx: number) => void;
  /** Called when the record has reached the middle of the screen. */
  onHandover?: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      const hand = handRef.current;
      if (!root || !hand) return;
      const disc = hand.querySelector('[data-disc]');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onReverseComplete: onClosed });
      gsap.set(root, { visibility: 'visible' });

      if (reduced) {
        gsap.set(disc, { xPercent: SLIDE_PERCENT, rotation: 38 });
        tl.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' });
      } else {
        // The sheet opens out of the sleeve's own rectangle, and the sleeve travels to its place.
        const to = hand.getBoundingClientRect();
        const half = origin.size / 2;
        const from =
          `inset(${origin.cy - half}px ${window.innerWidth - (origin.cx + half)}px ` +
          `${window.innerHeight - (origin.cy + half)}px ${origin.cx - half}px)`;
        tl.fromTo(root, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1 }, 0)
          .fromTo(
            hand,
            {
              x: origin.cx - (to.left + to.width / 2),
              y: origin.cy - (to.top + to.height / 2),
              scale: origin.size / to.width,
              rotation: -2.5,
            },
            { x: 0, y: 0, scale: 1, rotation: 0, duration: 1 },
            0,
          )
          .fromTo(
            '[data-line]',
            { yPercent: 118 },
            { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.055 },
            0.42,
          )
          .fromTo(
            disc,
            { xPercent: 0, rotation: 0 },
            { xPercent: SLIDE_PERCENT, rotation: 38, duration: 1.15, ease: 'power2.out' },
            0.5,
          )
          // opacity only: these stay focusable from the first frame, so focus can move straight in
          .fromTo('[data-fade]', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 0.95);
      }

      tlRef.current = tl;
    },
    { scope: rootRef },
  );

  const close = useCallback(() => {
    const tl = tlRef.current;
    if (closing.current || !tl) return;
    closing.current = true;
    tl.timeScale(1.4).reverse();
  }, []);

  // "Play this side": everything else falls away and the record moves to the middle of the
  // screen, flat and upright, where the machine picks it up from straight above.
  const { contextSafe } = useGSAP({ scope: rootRef });
  const play = contextSafe(() => {
    const hand = handRef.current;
    const disc = hand?.querySelector<HTMLElement>('[data-disc]');
    if (closing.current || !hand || !disc || !onPlayStart) return;
    closing.current = true;
    const px = Math.round(Math.min(window.innerWidth * 0.62, window.innerHeight * 0.56));
    onPlayStart(record, px);
    tlRef.current?.progress(1);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onHandover?.();
      return;
    }
    const b = disc.getBoundingClientRect();
    const dx = window.innerWidth / 2 - (b.left + b.width / 2);
    const dy = window.innerHeight / 2 - (b.top + b.height / 2);
    gsap
      .timeline({ onComplete: () => onHandover?.() })
      .to('[data-line]', { yPercent: -118, duration: 0.45, ease: 'power2.in', stagger: 0.03 }, 0)
      .to(['[data-fade]', '[data-chrome]'], { opacity: 0, duration: 0.35, ease: 'none' }, 0)
      .to(hand.querySelectorAll('[data-sleeve-part]'), { opacity: 0, duration: 0.45, ease: 'none' }, 0.1)
      .to(hand, { filter: 'drop-shadow(0px 0px 0px rgba(0,0,0,0))', duration: 0.5 }, 0.1)
      .to(
        disc,
        {
          x: `+=${dx}`,
          y: `+=${dy}`,
          scaleX: px / disc.offsetWidth,
          // the machine first sees the record from a little off vertical
          scaleY: (px / disc.offsetWidth) * Math.cos(ARRIVAL_TILT),
          rotation: 0,
          duration: 1.05,
          ease: 'power3.inOut',
        },
        0.15,
      );
  });

  useEffect(() => {
    playRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  const titleId = `sheet-title-${record.id}`;

  return (
    <div className={css.sheet} ref={rootRef} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className={css.light} aria-hidden="true" data-chrome />

      <button
        type="button"
        className={css.wordmark}
        onClick={close}
        aria-label="herumi. Back to the shelf"
        data-chrome
      >
        herumi
      </button>

      <div className={css.inner}>
        <div className={css.text}>
          <p className={css.kicker}>
            <span className={css.mask}>
              <span data-line>
                No. {record.no} <span aria-hidden="true">&middot;</span> Side A
              </span>
            </span>
          </p>

          <h2 className={css.title} id={titleId}>
            <span className={css.mask}>
              <span data-line>{record.title}</span>
            </span>
          </h2>

          <p className={css.performer}>
            <span className={css.mask}>
              <span data-line>{record.performer}</span>
            </span>
          </p>
          <p className={css.line}>
            <span className={css.mask}>
              <span data-line>{record.line}</span>
            </span>
          </p>

          <dl className={css.facts} data-fade>
            <div>
              <dt>Record</dt>
              <dd>{record.issue}</dd>
            </div>
            <div>
              <dt>Recorded</dt>
              <dd>
                {record.place}, {record.date}
              </dd>
            </div>
            <div>
              <dt>Runs</dt>
              <dd>{record.length}</dd>
            </div>
          </dl>

          <div className={css.listen} data-fade>
            <p className={css.listenLabel}>Listen for</p>
            <p className={css.listenLine}>{record.listenFor}</p>
          </div>

          <div className={css.actions} data-fade>
            <button type="button" className={css.play} ref={playRef} onClick={play}>
              Play this side
            </button>
            <button type="button" className={css.back} onClick={close}>
              <span aria-hidden="true">&larr;</span> Back to shelf
            </button>
          </div>
        </div>

        <div className={css.stand} aria-hidden="true">
          <div className={css.hand} ref={handRef}>
            <Sleeve record={record} />
          </div>
        </div>
      </div>
    </div>
  );
}
