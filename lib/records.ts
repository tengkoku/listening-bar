// Tonight's six. Source of truth for the list and its rights notes: PROMPT.md, section 4.
// `listenFor` lines are DRAFT copy, written before anyone has listened to the transfers.

export type ShapeId = 'rails' | 'spiral' | 'rings' | 'steps' | 'fan' | 'river';

export interface RecordData {
  id: string;
  no: string;
  title: string;
  performer: string;
  /** Who else is on the side, or "Piano solo". */
  line: string;
  /** Record label and catalogue number. */
  issue: string;
  place: string;
  date: string;
  year: number;
  length: string;
  shape: ShapeId;
  /** Sleeve field colour. */
  field: string;
  /** Colour of the abstract shape and of the spine band. */
  ink: string;
  /** Text colour on the field. */
  text: string;
  listenFor: string;
  /** Internet Archive item holding the transfer (PROMPT.md 4). Streamed, not copied. */
  audio: string;
}

export const SLEEVE = {
  orange: '#B8471A',
  brown: '#2A140B',
  cream: '#EAD9BD',
  terracotta: '#8A3A1E',
  ochre: '#E3A23C',
  shellac: '#150B07',
} as const;

export const RECORDS: RecordData[] = [
  {
    id: 'dixie-flyer-blues',
    no: '01',
    title: 'Dixie Flyer Blues',
    performer: 'Bessie Smith',
    line: 'With Charlie Green, trombone, Buster Bailey, clarinet, and Fred Longshaw, piano',
    issue: 'Columbia 14079-D',
    place: 'New York',
    date: '15 May 1925',
    year: 1925,
    length: '3:11',
    shape: 'rails',
    field: SLEEVE.orange,
    ink: SLEEVE.cream,
    text: SLEEVE.cream,
    listenFor: 'A train song, with a whistle in the band.',
    audio: 'JV-1628-1925-QmThndipy3imoNMcPgWiipTCkNBTqmaKCmmRWtKAupjQ7j.mp3',
  },
  {
    id: 'jelly-roll-blues',
    no: '02',
    title: 'Jelly Roll Blues',
    performer: 'Jelly Roll Morton',
    line: 'Piano solo',
    issue: 'Gennett 5552',
    place: 'Richmond, Indiana',
    date: '1924',
    year: 1924,
    length: '3:06',
    shape: 'spiral',
    field: SLEEVE.cream,
    ink: SLEEVE.brown,
    text: SLEEVE.brown,
    listenFor: 'One piano and nobody else. Follow the left hand.',
    audio: 'JV-1120-1924-QmbbEettDREp6me2hsBYYZBMv3f1CbeHdJsQv3ZkAGdvGd.mp3',
  },
  {
    id: 'chimes-blues',
    no: '03',
    title: 'Chimes Blues',
    performer: 'King Oliver’s Creole Jazz Band',
    line: 'With King Oliver and Louis Armstrong, cornets',
    issue: 'Gennett 5135',
    place: 'Richmond, Indiana',
    date: '5 April 1923',
    year: 1923,
    length: '2:52',
    shape: 'rings',
    field: SLEEVE.brown,
    ink: SLEEVE.ochre,
    text: SLEEVE.cream,
    listenFor: 'The piano plays the chimes. Then a young Louis Armstrong takes a solo.',
    audio: 'JV-504-1923-QmVZQx9SMVqnMmPr8m6vJtvuGFbaPkg437ungU3DAhegCY.mp3',
  },
  {
    id: 'carolina-shout',
    no: '04',
    title: 'Carolina Shout',
    performer: 'James P. Johnson',
    line: 'Piano solo',
    issue: 'OKeh 4495',
    place: 'New York',
    date: '18 October 1921',
    year: 1921,
    length: '2:47',
    shape: 'steps',
    field: SLEEVE.terracotta,
    ink: SLEEVE.cream,
    text: SLEEVE.cream,
    listenFor: 'Stride piano. The left hand leaps from low note to chord and back.',
    audio: 'JV-230-1921-QmXkoUs7tLhNTWr8orLGymit2Ht6Y3Jf677hsrgvNEoEVM.mp3',
  },
  {
    id: 'mamamita',
    no: '05',
    title: 'Mamamita',
    performer: 'Jelly Roll Morton',
    line: 'Piano solo',
    issue: 'Gennett 5632',
    place: 'Richmond, Indiana',
    date: '9 June 1924',
    year: 1924,
    length: '4:11',
    shape: 'fan',
    field: SLEEVE.brown,
    ink: SLEEVE.orange,
    text: SLEEVE.cream,
    listenFor: 'A slow sway under the tune. Morton called it the Spanish tinge.',
    audio: 'JV-1119-1924-QmbuMrnHWjnNAoeufQaJA1E3jt8ZVVgNZcfpbBJryqnXi1.mp3',
  },
  {
    id: 'davenport-blues',
    no: '06',
    title: 'Davenport Blues',
    performer: 'Bix and His Rhythm Jugglers',
    line: 'With Bix Beiderbecke, cornet, and Tommy Dorsey, trombone',
    issue: 'Gennett 5654',
    place: 'Richmond, Indiana',
    date: '26 January 1925',
    year: 1925,
    length: '2:46',
    shape: 'river',
    field: SLEEVE.orange,
    ink: SLEEVE.brown,
    text: SLEEVE.cream,
    listenFor: 'Bix Beiderbecke’s cornet, in a tune named for his home town on the river.',
    audio: 'JV-1462-1925-Qmce3MdSteESEbj1xmAmzLJiAPRUW6VRgFAxbjr1sxvP2T.mp3',
  },
];

export const LAST = RECORDS.length - 1;
