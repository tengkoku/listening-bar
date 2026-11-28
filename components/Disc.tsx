import { SLEEVE } from '@/lib/records';

// A 78: black shellac with the one herumi house label. Fills its box.
// The label's proportions match the model's record (88 mm label on a 254 mm disc) and the
// painted 3D label in lib/machine/label.ts, so the hand-over to the machine lines up.
export const DISC_RATIO = 0.9; // disc diameter / sleeve side
const LABEL_RATIO = 0.346; // label diameter / disc diameter

export default function Disc({ no, title }: { no: string; title: string }) {
  const r = 50 * LABEL_RATIO;
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" style={{ display: 'block' }}>
      <circle cx={50} cy={50} r={50} fill={SLEEVE.shellac} />
      <g fill="none" stroke="rgba(255,235,205,0.055)" strokeWidth={0.25}>
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={50} cy={50} r={r + 2.2 + i * 1.95} />
        ))}
      </g>
      {/* two soft bands of light across the grooves */}
      <path d="M50 50 L96 30 A50 50 0 0 1 99 44 Z" fill="rgba(255,225,185,0.06)" />
      <path d="M50 50 L4 70 A50 50 0 0 1 1 56 Z" fill="rgba(255,225,185,0.045)" />
      <circle cx={50} cy={50} r={r} fill={SLEEVE.ochre} />
      <circle cx={50} cy={50} r={r * 0.76} fill="none" stroke={SLEEVE.brown} strokeWidth={0.3} />
      <g fill={SLEEVE.brown} textAnchor="middle" style={{ fontFamily: 'var(--font-sleeve), serif' }}>
        <text x={50} y={50 - r * 0.3} fontSize={r * 0.36}>
          herumi
        </text>
        <text x={50} y={50 + r * 0.3} fontSize={r * 0.105} fontStyle="italic">
          {title}
        </text>
        <text x={50} y={50 + r * 0.58} fontSize={r * 0.19} letterSpacing={r * 0.03}>
          {`SIDE A · ${no}`}
        </text>
      </g>
      <circle cx={50} cy={50} r={r * 0.05} fill={SLEEVE.shellac} />
    </svg>
  );
}
