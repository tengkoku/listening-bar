'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS, holdOf, stepped } from '@/lib/machine/anatomy';
import { MachineEngine } from '@/lib/machine/engine';
import type { RecordData } from '@/lib/records';
import AnatomyUI from './machine/AnatomyUI';
import MachineUI from './machine/MachineUI';
import Shelf from './Shelf';
import Threshold from './Threshold';
import css from './Experience.module.css';

// The 3D machine is loaded only on the client, and only once it may be needed.
const MachineStage = dynamic(() => import('./machine/MachineStage'), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

const FADE_MS = 700;

export default function Experience() {
  const [engine] = useState(() => new MachineEngine());
  const [mounted, setMounted] = useState(false); // the machine's canvas exists
  const [ready, setReady] = useState(false); // ...and its model is loaded and compiled
  const [mode, setMode] = useState<'shelf' | 'machine'>('shelf');
  const [running, setRunning] = useState(false); // the machine's render loop
  const [shelfAway, setShelfAway] = useState(false);
  // beat 0: the threshold stands in front until the visitor chooses how to enter
  const [threshold, setThreshold] = useState<'on' | 'leaving' | 'off'>('on');
  const timers = useRef<number[]>([]);
  const layerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const snap = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => {
    const t = timers.current;
    // warm the machine's code and model once the shelf is up (PROMPT.md 14)
    const warm = window.setTimeout(() => void import('./machine/MachineStage'), 1800);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => {
      engine.live.reduced = mq.matches;
    };
    read();
    mq.addEventListener('change', read);
    // a handle for inspecting the machine from the console during development
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __herumi?: MachineEngine }).__herumi = engine;
    return () => {
      window.clearTimeout(warm);
      t.forEach((id) => window.clearTimeout(id));
      mq.removeEventListener('change', read);
    };
  }, [engine]);

  // Inside the click on "Enter with sound" or "Enter quietly".
  const onEnter = useCallback(
    (withSound: boolean) => {
      engine.setMuted(!withSound);
      if (withSound) engine.unlock();
      setThreshold('leaving');
    },
    [engine],
  );
  const onThresholdGone = useCallback(() => setThreshold('off'), []);

  const onToggleSound = useCallback(() => {
    // the click itself lets the browser start sound, if it had not been allowed yet
    engine.unlock();
    engine.setMuted(!engine.getSnapshot().muted);
  }, [engine]);

  const onCentredChange = useCallback(() => engine.sound.play('sleeve', 0.9, 0.9 + Math.random() * 0.2), [engine]);

  // Opening a record is a strong hint that the machine is wanted: build it now, out of sight.
  const onSheetOpen = useCallback(() => {
    setMounted(true);
    engine.sound.play('paper', 0.8);
  }, [engine]);

  // Inside the click on "Play this side": unlock sound and start fetching the side.
  const onPlayStart = useCallback(
    (record: RecordData, handoverPx: number) => {
      setMounted(true);
      engine.unlock();
      engine.load(record, handoverPx);
    },
    [engine],
  );

  // The record has reached the middle of the screen: cut to the machine.
  const onHandover = useCallback(() => {
    setRunning(true);
    setMode('machine');
    later(() => setShelfAway(true), FADE_MS);
  }, []);

  const onLeave = useCallback(() => {
    engine.leave();
    setShelfAway(false);
    setMode('shelf');
    later(() => {
      engine.park();
      setRunning(false);
    }, FADE_MS);
  }, [engine]);

  const onReady = useCallback(() => setReady(true), []);

  const atMachine = mode === 'machine';
  // the needle unlocks the scroll (PROMPT.md 5): once the side has begun, scrolling looks inside
  const canScroll = atMachine && snap.started && !snap.explore;

  useEffect(() => {
    const layer = layerRef.current;
    const track = trackRef.current;
    if (!canScroll || !layer || !track) return;
    const proxy = { p: 0 };
    const reduced = engine.live.reduced;
    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: track, scroller: layer, start: 'top bottom', end: 'bottom bottom', scrub: reduced ? true : 0.8 },
      onUpdate: () => {
        engine.live.anatomy = reduced ? stepped(proxy.p) : proxy.p;
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      engine.live.anatomy = 0;
      layer.scrollTop = 0;
    };
  }, [canScroll, engine]);

  /** Scroll to a point in the anatomy, 0 (listening) to 1 (whole again). */
  const scrollTo = useCallback(
    (p: number) => {
      const layer = layerRef.current;
      if (!layer) return;
      const top = p * (layer.scrollHeight - layer.clientHeight);
      layer.scrollTo({ top, behavior: engine.live.reduced ? 'auto' : 'smooth' });
    },
    [engine],
  );
  const lookInside = useCallback(() => scrollTo(holdOf('horn')), [scrollTo]);
  const backToControls = useCallback(() => scrollTo(0), [scrollTo]);

  return (
    <>
      <Shelf
        away={shelfAway}
        asleep={threshold !== 'off'}
        muted={snap.muted}
        onToggleSound={onToggleSound}
        onCentredChange={onCentredChange}
        onSheetOpen={onSheetOpen}
        onPlayStart={onPlayStart}
        onHandover={onHandover}
      />
      {threshold !== 'off' && <Threshold onEnter={onEnter} onGone={onThresholdGone} />}
      {mounted && (
        <div
          className={css.machine}
          ref={layerRef}
          data-on={atMachine ? '' : undefined}
          data-scroll={canScroll ? '' : undefined}
          inert={!atMachine}
          aria-hidden={!atMachine}
        >
          <div className={css.view}>
            <MachineStage engine={engine} running={running} onReady={onReady} />
            <MachineUI engine={engine} onLeave={onLeave} onLookInside={lookInside} onBackToControls={backToControls} />
            {canScroll && <AnatomyUI engine={engine} scrollTo={scrollTo} />}
            {atMachine && !ready && (
              <p className={css.loading} role="status">
                Bringing out the gramophone&hellip;
              </p>
            )}
          </div>
          {canScroll && (
            // the scroll length of the anatomy, and its words in reading order for screen readers
            <div className={css.track} ref={trackRef}>
              <section className={css.sr}>
                <h2>Inside the gramophone</h2>
                <p>
                  As you scroll, the machine comes apart one assembly at a time while the record plays, then goes back
                  together. What you hear as the parts come away is an illustration, not a recording of the machine taken
                  apart.
                </p>
              </section>
              {CHAPTERS.map((c) => (
                <section key={c.id} className={css.sr}>
                  <h2>
                    {c.numeral}. {c.name}
                  </h2>
                  {c.notes.map((n) => (
                    <div key={n.title}>
                      {c.notes.length > 1 && <h3>{n.title}</h3>}
                      <p>{n.text}</p>
                      <p>{n.figure}</p>
                    </div>
                  ))}
                  <p>{c.hear}</p>
                </section>
              ))}
              <section className={css.sr}>
                <p>The parts go back in the order the energy flows: spring and gears, platter, needle, arm, and horn.</p>
              </section>
            </div>
          )}
        </div>
      )}
    </>
  );
}
