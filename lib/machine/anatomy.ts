// The anatomy (beats 5 and 6, PROMPT.md 5 and 9): one scroll position, 0 to 1, drives which
// parts have come away, where the camera looks, which note shows, and what the visitor hears.
//
// Reveal order follows the sound backwards (horn first, motor last); the return follows the
// energy forwards (spring and gears first, horn last) and carries no labels.

export type ChapterId = 'horn' | 'arm' | 'soundbox' | 'groove' | 'motor';
export type StepId = 'barrel' | 'train' | 'governor';

export interface Note {
  /** What the leader line points at: a part of the model. */
  anchor: string;
  title: string;
  text: string;
  /** One line of figures. The numbers are the model's own (gramophone/blender/PROMPT.md). */
  figure: string;
  range: readonly [number, number];
}

export interface Chapter {
  id: ChapterId;
  numeral: string;
  name: string;
  range: readonly [number, number];
  /** What changes in the sound as this part comes away. */
  hear: string;
  notes: Note[];
}

export const START = 0.04;
export const RETURN = [0.8, 0.95] as const;

export const CHAPTERS: Chapter[] = [
  {
    id: 'horn',
    numeral: 'I',
    name: 'Horn',
    range: [0.04, 0.17],
    hear: 'Without the horn, the same sound has nothing to fill the room with.',
    notes: [
      {
        anchor: 'GRM_Horn_ClampBand',
        title: 'The horn',
        text: 'The only amplifier the machine has. It lets the small, quick movements of air in the arm push on the much larger air of the room.',
        figure: 'Brass · 380 mm long · 26 mm throat to 340 mm mouth',
        range: [0.04, 0.17],
      },
    ],
  },
  {
    id: 'arm',
    numeral: 'II',
    name: 'Tone arm',
    range: [0.17, 0.3],
    hear: 'Without the arm, thinner still.',
    notes: [
      {
        anchor: 'GRM_ToneArm_ArmTube',
        title: 'The tone arm',
        text: 'A pipe, not a wire. The sound travels through it as moving air, widening on its way to the horn, while the arm swings to follow the groove inward.',
        figure: 'Tapered nickel tube · swings on a post at the back of the board',
        range: [0.17, 0.3],
      },
    ],
  },
  {
    id: 'soundbox',
    numeral: 'III',
    name: 'Soundbox',
    range: [0.3, 0.43],
    hear: 'The soundbox on its own: mostly needle and surface noise.',
    notes: [
      {
        anchor: 'GRM_Soundbox_Diaphragm',
        title: 'The soundbox',
        text: 'The needle rides the groove. A pivoted bar carries its wiggle to the centre of a mica diaphragm, and the diaphragm pushes the air in the arm.',
        figure: 'Mica diaphragm · about 41 mm across, 0.2 mm thick',
        range: [0.3, 0.43],
      },
    ],
  },
  {
    id: 'groove',
    numeral: 'IV',
    name: 'Groove',
    range: [0.43, 0.56],
    hear: 'Surface noise, and a ghost of the tune.',
    notes: [
      {
        anchor: 'GRM_Turntable_Record',
        title: 'The groove',
        text: 'One spiral groove runs from the rim to the label. Its side-to-side wiggle is the recording itself. The heavy platter beneath is a flywheel that keeps the speed even.',
        figure: 'Shellac · 254 mm · 78 turns a minute',
        range: [0.43, 0.56],
      },
    ],
  },
  {
    id: 'motor',
    numeral: 'V',
    name: 'Motor',
    range: [0.56, 0.8],
    hear: 'Only the motor is left: the governor’s whirr and the gears.',
    notes: [
      {
        anchor: 'GRM_Motor_Barrel',
        title: 'The mainspring',
        text: 'About three metres of spring steel coiled inside a brass barrel. Winding the crank stores the energy for one side.',
        figure: 'Spring steel 0.71 × 25 mm · about 17 turns fully wound',
        range: [0.56, 0.64],
      },
      {
        anchor: 'GRM_Motor_BevelWheel',
        title: 'The gear train',
        text: 'Two pairs of gears step the slow, strong barrel up to the turntable. The spindle turns 24 times for each turn of the barrel.',
        figure: '96 to 16, then 64 to 16',
        range: [0.64, 0.72],
      },
      {
        anchor: 'GRM_Motor_GovDisc',
        title: 'The governor',
        text: 'Three weights on leaf springs fly outward as they spin and press a disc against a pad. That friction holds the speed steady.',
        figure: '30 turns for every turn of the record · 2,340 rpm at 78',
        range: [0.72, 0.8],
      },
    ],
  },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

// the return: motor first, horn last, each in its own slice of RETURN
const RETURN_ORDER: ChapterId[] = ['motor', 'groove', 'soundbox', 'arm', 'horn'];

/** How far a chapter's parts have come away: 0 in place, 1 fully separated. */
export function separation(id: ChapterId, p: number): number {
  const ch = CHAPTERS.find((c) => c.id === id)!;
  const [a, b] = ch.range;
  const out = id === 'motor' ? smooth((p - a) / 0.05) : smooth((p - a) / (0.5 * (b - a)));
  const slice = (RETURN[1] - RETURN[0]) / RETURN_ORDER.length;
  const r0 = RETURN[0] + RETURN_ORDER.indexOf(id) * slice;
  return out * (1 - smooth((p - r0) / slice));
}

/** The barrel cover comes off during the mainspring step and goes back with the motor. */
export function coverOff(p: number): number {
  return smooth((p - 0.585) / 0.03) * separation('motor', p);
}

export interface Showing {
  chapter: Chapter;
  note: Note;
  index: number; // position of the note across the whole anatomy
  opacity: number;
}

const ALL_NOTES = CHAPTERS.flatMap((c) => c.notes.map((n) => ({ chapter: c, note: n })));

/** The note for this scroll position, and how visible it is. None in the return. */
export function showing(p: number): Showing | null {
  const i = ALL_NOTES.findIndex(({ note }) => p >= note.range[0] && p < note.range[1]);
  if (i < 0) return null;
  const { chapter, note } = ALL_NOTES[i];
  const [a, b] = note.range;
  const opacity = smooth((p - (a + 0.012)) / 0.02) * smooth((b - p) / 0.012);
  return { chapter, note, index: i, opacity };
}

export const NOTE_COUNT = ALL_NOTES.length;

/** The scroll position where each chapter is fully open, for the rail and for reduced motion. */
export function holdOf(id: ChapterId): number {
  const [a, b] = CHAPTERS.find((c) => c.id === id)!.range;
  return id === 'motor' ? a + 0.045 : a + 0.6 * (b - a);
}

/** With reduced motion the machine jumps between posed states instead of moving. */
export function stepped(p: number): number {
  if (p < START) return 0;
  if (p >= RETURN[0]) return p >= RETURN[1] - 0.02 ? 1 : RETURN[0];
  for (const n of ALL_NOTES) if (p >= n.note.range[0] && p < n.note.range[1]) return (n.note.range[0] + n.note.range[1]) / 2;
  return p;
}

export interface SoundShape {
  /** Gain on the music. */
  music: number;
  /** High-pass and low-pass corners on the music, Hz. */
  highpass: number;
  lowpass: number;
  /** Multipliers on the machine's own sounds. */
  crackle: number;
  rumble: number;
  whirr: number;
  /** The gears, heard only once the motor is all that is left. */
  ticks: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const glerp = (a: number, b: number, t: number) => Math.exp(lerp(Math.log(a), Math.log(b), t));

/**
 * Audible anatomy: as each part comes away, its contribution leaves the sound.
 * A stylised illustration, not a simulation (PROMPT.md 10.3).
 */
export function soundShape(p: number): SoundShape {
  const H = separation('horn', p);
  const A = separation('arm', p);
  const S = separation('soundbox', p);
  const G = separation('groove', p);
  const M = separation('motor', p);
  return {
    music: lerp(1, 0.35, H) * lerp(1, 0.55, A) * lerp(1, 0.3, S) * lerp(1, 0.45, G) * (1 - M),
    highpass: 30 + 870 * H + 700 * A,
    lowpass: glerp(18000, 3200, H) * lerp(1, 0.75, A) * lerp(1, 0.55, G),
    crackle: (1 + 0.9 * S) * (1 - 0.3 * G) * (1 - M),
    rumble: 1 - 0.4 * M,
    whirr: 1 + 5 * M,
    ticks: M,
  };
}
