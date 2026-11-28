'use client';

import { useEffect, useRef, useState } from 'react';
import { CHAPTERS, RETURN, START, holdOf, showing, type Showing } from '@/lib/machine/anatomy';
import type { MachineEngine } from '@/lib/machine/engine';
import css from './AnatomyUI.module.css';

/**
 * What the visitor sees while scrolling through the machine: a rail of chapters, one note at a
 * time with a line to its part, and a way back up at the end. The same words are in the
 * scrolling track for screen readers (components/Experience.tsx); this layer is visual only.
 */
export default function AnatomyUI({ engine, scrollTo }: { engine: MachineEngine; scrollTo: (p: number) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const [note, setNote] = useState<Showing | null>(null);
  const [chapter, setChapter] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const read = () => setNarrow(mq.matches);
    read();
    mq.addEventListener('change', read);
    return () => mq.removeEventListener('change', read);
  }, []);

  // follow the scroll every frame without re-rendering, except when the note changes
  useEffect(() => {
    let raf = 0;
    let lastIndex = -2;
    let lastChapter: string | null = 'none';
    const frame = () => {
      const L = engine.live;
      const p = L.anatomy;
      const root = rootRef.current;
      const s = p > START ? showing(p) : null;
      const index = s ? s.index : -1;
      if (index !== lastIndex) {
        lastIndex = index;
        setNote(s);
      }
      const ch = p > START && p < RETURN[0] ? (CHAPTERS.find((c) => p >= c.range[0] && p < c.range[1])?.id ?? null) : null;
      if (ch !== lastChapter) {
        lastChapter = ch;
        setChapter(ch);
      }
      if (root) {
        root.style.setProperty('--rail', String(Math.min(1, Math.max(0, (p - 0.01) / 0.03))));
        root.toggleAttribute('data-deep', p > 0.012);
        // once the side is over, the rail gives way to the ending
        root.toggleAttribute('data-quiet', engine.getSnapshot().finale !== 'none');
      }
      const card = cardRef.current;
      const o = s ? s.opacity : 0;
      if (card) card.style.opacity = o.toFixed(3);

      // the leader line, from the edge of the note to its part
      const line = lineRef.current;
      const dot = dotRef.current;
      if (card && line && dot) {
        const r = card.getBoundingClientRect();
        const show = o > 0.01 && L.anchor.on;
        const fromX = narrow ? Math.min(Math.max(L.anchor.x, r.left + 24), r.right - 24) : r.left;
        const fromY = narrow ? r.top : r.top + 34;
        line.setAttribute('x1', fromX.toFixed(1));
        line.setAttribute('y1', fromY.toFixed(1));
        line.setAttribute('x2', L.anchor.x.toFixed(1));
        line.setAttribute('y2', L.anchor.y.toFixed(1));
        dot.setAttribute('cx', L.anchor.x.toFixed(1));
        dot.setAttribute('cy', L.anchor.y.toFixed(1));
        const lo = show ? o : 0;
        line.style.opacity = lo.toFixed(3);
        dot.style.opacity = lo.toFixed(3);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [engine, narrow]);

  // tell the camera how much of the screen the rail and the note take
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const W = root.clientWidth;
      const H = root.clientHeight;
      const rail = railRef.current?.getBoundingClientRect();
      const card = cardRef.current?.getBoundingClientRect();
      const header = 84;
      if (narrow) {
        engine.live.anatomyInsets = {
          top: Math.round(Math.max(header, rail ? rail.bottom : 0)),
          bottom: Math.round(card ? H - card.top + 8 : H * 0.4),
          left: 0,
          right: 0,
        };
      } else {
        engine.live.anatomyInsets = {
          top: header,
          bottom: 32,
          left: Math.round(rail ? rail.right + 8 : 0),
          right: Math.round(card ? W - card.left + 24 : 0),
        };
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    if (railRef.current) ro.observe(railRef.current);
    if (cardRef.current) ro.observe(cardRef.current);
    return () => ro.disconnect();
  }, [engine, narrow]);

  const n = note?.note;
  const c = note?.chapter;
  const first = note?.index === 0;

  return (
    <div className={css.anatomy} ref={rootRef}>
      <svg className={css.leader} aria-hidden="true">
        <line ref={lineRef} x1={0} y1={0} x2={0} y2={0} />
        <circle ref={dotRef} r={4} cx={0} cy={0} />
      </svg>

      <nav className={css.rail} ref={railRef} aria-label="Inside the gramophone">
        <ol>
          {CHAPTERS.map((ch) => (
            <li key={ch.id}>
              <button
                type="button"
                aria-current={chapter === ch.id ? 'step' : undefined}
                onClick={() => scrollTo(holdOf(ch.id))}
              >
                <span className={css.numeral}>{ch.numeral}</span>
                <span className={css.chapterName}>{ch.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className={css.card} ref={cardRef} aria-hidden="true">
        {n && c && (
          <>
            <p className={css.kicker}>
              {c.numeral} <span>&middot;</span> {c.name}
            </p>
            <p className={css.title}>{n.title}</p>
            <p className={css.text}>{n.text}</p>
            <p className={css.figure}>{n.figure}</p>
            <p className={css.hear}>{c.hear}</p>
            {first && (
              <p className={css.aside}>
                What you hear as the parts come away is an illustration, not a recording of the machine taken apart.
              </p>
            )}
          </>
        )}
      </div>

    </div>
  );
}
