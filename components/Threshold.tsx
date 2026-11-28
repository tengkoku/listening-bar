'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import css from './Threshold.module.css';

gsap.registerPlugin(useGSAP);

/**
 * Beat 0 (PROMPT.md 7.1): a dark doorway with a slit of amber light. Choosing how to enter is
 * the gesture that lets the browser play sound; then the slit widens into the shelf's backlight.
 */
export default function Threshold({
  onEnter,
  onGone,
}: {
  /** Called inside the click, so sound can be unlocked. */
  onEnter: (withSound: boolean) => void;
  /** Called once the room is open and the threshold can go. */
  onGone: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const soundRef = useRef<HTMLButtonElement>(null);
  const done = useRef(false);

  // the slit opens out of the dark, then the words arrive
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap
        .timeline()
        .fromTo('[data-slit]', { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 1.8, ease: 'power2.out' }, 0.3)
        .fromTo('[data-words]', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out', stagger: 0.12 }, 1.1);
    },
    { scope: rootRef },
  );

  useEffect(() => {
    soundRef.current?.focus({ preventScroll: true });
  }, []);

  const { contextSafe } = useGSAP({ scope: rootRef });
  const enter = contextSafe((withSound: boolean) => {
    if (done.current) return;
    done.current = true;
    onEnter(withSound);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(rootRef.current, { opacity: 0, duration: 0.3, ease: 'none', onComplete: onGone });
      return;
    }
    // the slit widens into the light behind the shelf, and the dark lifts
    gsap
      .timeline({ onComplete: onGone })
      .to('[data-words]', { opacity: 0, y: -6, duration: 0.35, ease: 'power2.in', stagger: 0.04 }, 0)
      // it softens as it widens, so it blooms into the light rather than reading as a panel
      .to('[data-slit]', { width: '70vw', marginLeft: '-35vw', filter: 'blur(48px)', duration: 1.4, ease: 'power2.in' }, 0.15)
      .to('[data-slit]', { opacity: 0, duration: 0.9, ease: 'power1.in' }, 0.7)
      .to('[data-dark]', { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, 0.55);
  });

  return (
    <div className={css.threshold} ref={rootRef} role="dialog" aria-modal="true" aria-labelledby="threshold-title">
      <div className={css.dark} data-dark />
      <div className={css.slit} data-slit aria-hidden="true" />
      <div className={css.words}>
        <p className={css.wordmark} id="threshold-title" data-words>
          herumi
        </p>
        <p className={css.line} data-words>
          A listening room. Six records tonight, one side at a time.
        </p>
        <div className={css.choices} data-words>
          <button type="button" className={css.primary} ref={soundRef} onClick={() => enter(true)}>
            Enter with sound
          </button>
          <button type="button" className={css.secondary} onClick={() => enter(false)}>
            Enter quietly
          </button>
        </div>
        <p className={css.note} data-words>
          Best heard with headphones. Quietly, the sounds are described in words.
        </p>
      </div>
    </div>
  );
}
