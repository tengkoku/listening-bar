import { useId } from 'react';
import type { RecordData, ShapeId } from '@/lib/records';

// The "Window" sleeve system (PROMPT.md 3.5). Drawn on a 200 x 200 field.
// The window is a real hole, at the same place on every sleeve, so the record shows through.
export const WINDOW = { cx: 100, cy: 92, r: 45 } as const;

function Shape({ shape, ink, field }: { shape: ShapeId; ink: string; field: string }) {
  const { cx, cy } = WINDOW;
  switch (shape) {
    case 'rails':
      return (
        <g>
          {[
            [61, 200],
            [75, 176],
            [89, 200],
            [103, 160],
            [117, 188],
          ].map(([y, w]) => (
            <rect key={y} x={0} y={y} width={w} height={6} fill={ink} />
          ))}
          <circle cx={cx} cy={cy} r={51} fill={field} />
        </g>
      );
    case 'spiral':
      return (
        <path
          d="M44 92 A56 56 0 0 1 156 92 A62 62 0 0 1 32 92 A68 68 0 0 1 168 92 A74 74 0 0 1 20 92 A80 80 0 0 1 180 92"
          fill="none"
          stroke={ink}
          strokeWidth={3.5}
        />
      );
    case 'rings':
      return (
        <g fill="none" stroke={ink} strokeWidth={3}>
          <circle cx={cx} cy={cy} r={56} />
          <circle cx={cx} cy={cy} r={68} />
          <circle cx={cx} cy={cy} r={80} />
        </g>
      );
    case 'steps':
      return (
        <g fill={ink}>
          {[
            [64, 14],
            [112, 14],
            [160, 14],
            [40, 30],
            [88, 30],
            [136, 30],
            [40, 145],
            [88, 145],
            [136, 145],
            [16, 161],
            [64, 161],
            [112, 161],
            [160, 161],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={24} height={9} />
          ))}
        </g>
      );
    case 'fan':
      return (
        <g stroke={ink} strokeWidth={5} fill="none">
          {[-160, -140, -120, -100, -80, -60, -40, -20].map((deg) => {
            const a = (deg * Math.PI) / 180;
            const p = (r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
            const [x1, y1] = p(54);
            const [x2, y2] = p(84);
            return (
              <line
                key={deg}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
              />
            );
          })}
        </g>
      );
    case 'river':
      return (
        <g fill="none" stroke={ink} strokeWidth={4}>
          {[148, 159, 170].map((y) => (
            <path key={y} d={`M0 ${y} q12.5 -8 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0`} />
          ))}
        </g>
      );
  }
}

export default function SleeveArt({ record }: { record: RecordData }) {
  const id = useId();
  const { cx, cy, r } = WINDOW;
  return (
    <svg
      viewBox="0 0 200 200"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block' }}
    >
      <defs>
        <mask id={id}>
          <rect width={200} height={200} fill="#fff" />
          <circle cx={cx} cy={cy} r={r} fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <rect width={200} height={200} fill={record.field} />
        <Shape shape={record.shape} ink={record.ink} field={record.field} />
        <g fill={record.text} style={{ fontFamily: 'var(--font-sleeve), serif' }}>
          <text x={12} y={22} fontSize={13}>
            {record.no}
          </text>
          <text x={12} y={190} fontSize={15} fontWeight={500}>
            {record.title}
          </text>
          <text x={188} y={190} fontSize={11} textAnchor="end">
            {record.year}
          </text>
        </g>
      </g>
      {/* the cut edge of the card */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={1.2} />
      <circle cx={cx} cy={cy} r={r + 0.9} fill="none" stroke="rgba(255,240,215,0.12)" strokeWidth={0.6} />
    </svg>
  );
}
