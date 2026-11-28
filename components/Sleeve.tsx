import type { RecordData } from '@/lib/records';
import Disc, { DISC_RATIO } from './Disc';
import SleeveArt, { WINDOW } from './SleeveArt';
import css from './Sleeve.module.css';

// A sleeve with its record inside. The record sits behind the card and shows through the window.
// `data-disc` is the handle the record sheet uses to slide the record out.
export default function Sleeve({ record }: { record: RecordData }) {
  const left = (WINDOW.cx / 200 - DISC_RATIO / 2) * 100;
  const top = (WINDOW.cy / 200 - DISC_RATIO / 2) * 100;
  return (
    <div className={css.sleeve}>
      <div className={css.inside} data-sleeve-part />
      <div
        className={css.disc}
        data-disc
        style={{ left: `${left}%`, top: `${top}%`, width: `${DISC_RATIO * 100}%` }}
      >
        <Disc no={record.no} title={record.title} />
      </div>
      <div className={css.card} data-sleeve-part>
        <SleeveArt record={record} />
      </div>
    </div>
  );
}
