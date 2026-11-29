# listening-bar

**herumi — One Side** is a listening room in the browser. Choose one of tonight's six records, wind the gramophone, play one side, and look inside the machine while it plays.

This is a prototype. See [Status](#status) for what is still provisional.

## The visit

1. **Threshold.** Choose "Enter with sound" or "Enter quietly". With the sound off, captions describe what you would hear at the machine.
2. **Shelf.** Browse six records. Open one to read about it, then press "Play this side".
3. **Machine.** Wind the spring, release the brake and lower the needle, or press "Play it for me". The speed lever runs from 70 to 90 rpm, and the pitch follows it. As the spring runs down, the music slows.
4. **Inside.** Once the music starts, scroll to take the machine apart: horn, tone arm, soundbox, groove, then motor. The sound changes as each part comes away (an illustration, not a simulation), and the parts go back together at the end.
5. **Last groove.** When the side is over, play it again, choose another record, or explore the machine: turn it around, and use the slider to pull it apart down to every part.

### Controls on the shelf

| Input | Action |
|---|---|
| Drag, swipe or scroll | Browse |
| Arrow keys, Home, End | Move between records |
| Click or tap, Enter, Space | Open the centred record |
| Escape | Close the open record |

## Getting started

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

There are no environment variables. Playing a record needs a network connection, because the audio streams from the Internet Archive.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Make a production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Check types with `tsc --noEmit` |
| `npm run sync-model` | Copy the model and part list from the sibling `gramophone` project |

There are no automated tests or linter yet.

## Built with

- Next.js 16 (App Router), React 19 and TypeScript 5
- three.js with React Three Fiber and drei
- GSAP with ScrollTrigger and `@gsap/react`
- Web Audio API
- CSS Modules

## Project layout

```
app/                    Page, layout, fonts and global styles
components/
  Experience.tsx        Moves between threshold, shelf and machine
  Threshold.tsx         The entrance and the sound choice
  Shelf.tsx             The row of records (CSS 3D)
  RecordSheet.tsx       One record, opened
  machine/              3D scene, camera, rig, controls and anatomy notes
lib/
  records.ts            The six records and their audio items
  shelfMath.ts          Shelf geometry
  machine/
    engine.ts           Spring, platter, brake, arm and groove
    sound.ts            Music playback and synthesised machine sounds
    anatomy.ts          Scroll chapters, notes and sound shaping
    geometry.ts         Positions of the moving parts in the model
public/
  models/               The gramophone model (GLB, Draco compressed)
  draco/                Draco decoder
```

`MachineEngine` holds the state of the machine. The 3D scene and the controls read from it and send it actions. Values that change every frame live in `engine.live`, outside React state.

In development, the engine is available in the browser console as `window.__herumi`, and the three.js state as `window.__three`.

## The model

`public/models/gramophone.glb` and `lib/machine/parts.json` are copies of files from a separate `gramophone` project, expected beside this folder. You only need that project to change the model. After exporting from Blender, run:

```bash
npm run sync-model
```

The positions in `lib/machine/geometry.ts` were read from the Blender file, so check them if moving parts change.

## Records

| No. | Title | Performer | Recorded |
|---|---|---|---|
| 01 | Dixie Flyer Blues | Bessie Smith | 1925 |
| 02 | Jelly Roll Blues | Jelly Roll Morton | 1924 |
| 03 | Chimes Blues | King Oliver's Creole Jazz Band | 1923 |
| 04 | Carolina Shout | James P. Johnson | 1921 |
| 05 | Mamamita | Jelly Roll Morton | 1924 |
| 06 | Davenport Blues | Bix and His Rhythm Jugglers | 1925 |

The audio is not stored in this repository.

## Status

To resolve before launch:

- **Audio rights and provenance.** The Internet Archive transfers have no documented source, and the rights to each side still need to be confirmed, including outside the US. Use them for prototyping only.
- **Machine sounds.** The ratchet, motor, surface noise and other effects are synthesised placeholders, to be replaced with recordings.
- **Design and copy.** Typefaces, sleeve artwork and text, including the "Listen for" lines, are drafts.
- **Testing.** Still to be checked: the sound by ear, real phones and tablets, Safari and Firefox, reduced motion, screen readers, and performance on slow devices and connections.
