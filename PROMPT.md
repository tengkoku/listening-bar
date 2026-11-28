# herumi — ONE SIDE

An immersive record-listening experience. This document is the project's source of truth.

Activate the Digital Experience Architect persona in `PERSONA.md`.

**Last updated:** 15 November 2026 (threshold added; all beats built) · **Status:** concept, journey, visual voice, wireframes and motion agreed at headline level. Built as a working prototype: all eight beats, from the threshold (0) to the last groove (7); see section 18.

## How to read this document

Every item carries one of three marks. Do not treat a Proposed item as decided.

| Mark | Meaning |
|---|---|
| **[C]** Confirmed | Afiqah chose or stated this. Build to it. |
| **[P]** Proposed | The studio's suggestion. Shown to Afiqah but not explicitly approved. May be built as a default, and must be easy to change. |
| **[U]** Unresolved | An open question. Ask before building anything that depends on it. |

File paths are relative to the repository root (`Gramophone/`).

---

## 1. Project overview

- **[C]** A digital listening room for **herumi**, a listening bar. Visitors choose a record, play it on a gramophone, and while it plays, scroll through the machine's anatomy.
- **[C]** It combines music discovery, an interactive listening ritual, and an educational look at how an acoustic gramophone makes sound.
- **[C]** It should feel like an interactive digital exhibition. It is not an e-commerce site, not a music streaming site and not a generic music player.
- **[C]** Audience: music enthusiasts, vintage collectors, retro enthusiasts, mechanical students.
- **[C]** Atmosphere: solemn, atmospheric, intimate, nostalgic, sophisticated, warm, timeless, slightly mysterious. Not playful, futuristic, commercial or visually noisy.
- **[C]** herumi is the listening bar itself: the room and the host.

## 2. Creative direction

### 2.1 Concept: "One Side"

- **[C]** The site lasts the length of one record side and follows the ritual of playing it: choose, wind, lower the needle, listen, look inside, last groove.
- **[C]** One hero gramophone in a warm black void, plus a backlit shelf for browsing. There is no modelled room.
- **[C]** **Audible anatomy.** As each part leaves in the exploded view, its contribution leaves the sound. Reassembly restores each layer until the sound is whole. This is a stylised effect, not a physical simulation, and the site must not claim otherwise.
- **[C]** **The records are real.** Early recordings this machine could actually play, in original sleeves designed for herumi. The copy says "records", never "vinyl": a c. 1905 acoustic gramophone plays shellac 78s, not vinyl LPs.

### 2.2 Voice

- **[C]** herumi speaks as a quiet host who chose these records. The wordmark sits on the threshold and is the house label on every sleeve.
- **[P]** Short sentences, no exclamation marks, no sales language. One line per anatomy note.

### 2.3 References and what was taken from each

| Reference | Taken | Not taken |
|---|---|---|
| Pinterest board "Listening bar" (13 pins) | Light as the material: amber backlit record shelves, an orange disc of ceiling light, warm black falloff, walnut and perforated wood | Literal interiors, furniture |
| AI Studio "Leon Vasari — VHS Filmography" (local copy in `~/Downloads/leon-vasari-—-vhs-filmography/`, read only) | The turn from edge to face; one spring for every input; pointer tilt; "Open" cursor; detail growing out of the cover | Light paper palette, blue accent, bilingual labels, decade filter tabs |
| Oryzo (oryzo.ai) | One object held centre-stage for the whole scroll; environment dissolving to a dark void around it; copy flanking the object | Humour, product-page sections |
| Shopify Editions Winter '26 | A fixed chapter index that doubles as progress; chapter title moments; serif and grotesk used together | Collage, density, commerce framing |

## 3. Visual design system

### 3.1 Visual voice

- **[C]** **Kissa room, Sleeve records.** The room and interface are warm black, walnut and cream, with amber used only where light would fall. The six sleeves are the only saturated objects in the room.
- **[C]** Interface type: a quiet italic serif for display, with engraved, letterspaced labels in the manner of hi-fi faceplates.
- **[C]** Sleeves: burnt orange, deep brown and cream, flat graphics, a softer 1970s serif, each carrying the herumi house label.

### 3.2 Palette

**[P]** Starting values from the specimen. Tune in the browser against the 3D lighting.

| Role | Value | Use |
|---|---|---|
| Warm black | `#120D0A` | Page and void |
| Walnut | `#3A2418` | Shelf, dividers, cabinet tone in UI |
| Smoke | `#5A4636` | Hairlines, inactive labels |
| Amber | `#E8912D` | Light only: backlight, the threshold slit, the active chapter, focus |
| Cream | `#E9DCC4` | Text |
| Burnt orange | `#B8471A` | Sleeves only |
| Deep brown | `#2A140B` | Sleeves only |
| Sleeve cream | `#EAD9BD` | Sleeves only |
| Brass | from the model | Machine metal, never a UI colour |

### 3.3 Typography

- **[P]** Stand-ins used in the specimen: Cormorant Garamond (display, italic), IBM Plex Mono (labels, letterspaced capitals), Fraunces (sleeves).
- **[U]** Final typefaces.

### 3.4 Light

- **[C]** Amber is light, not decoration. Anything amber should read as lit from behind or below.
- **[P]** One key light on the machine, warm; everything else falls to warm black. No coloured rim lights.

### 3.5 Sleeves

- **[C]** Six original sleeves designed for herumi, each with a thick card spine carrying a colour band and a number. The thick spine is a deliberate liberty: real 78 sleeves have almost none.
- **[C]** **System: "Window".** Every sleeve has a round die-cut window showing the black shellac and the record's label, as real 78 sleeves did. The window is the same size and in the same place on all six, so the turn on the shelf lines up.
- **[C]** **One house label.** The same ochre herumi label on every record. It is also the label that spins on the platter.
- **[C]** **Fixed layout.** Number top left, title bottom left, year bottom right, nothing else. Performer and notes live in the record-in-hand sheet, not on the sleeve.
- **[C]** **One abstract shape per record**, taken from the music rather than drawn as a picture, in one colour on one flat field.
- **[C]** **Spine.** The sleeve's field colour, a band in the shape's colour, and the number.
- **[C]** Only one cream sleeve in the set; no ochre fields, so the ochre label always contrasts.

| # | Side | Shape | Why |
|---|---|---|---|
| 01 | Dixie Flyer Blues | Horizontal rails passing the window, ends staggered | A train song |
| 02 | Jelly Roll Blues | A spiral unwinding from the window | A roll; one hand, one line |
| 03 | Chimes Blues | Concentric rings | A struck bell |
| 04 | Carolina Shout | Two alternating rows of short blocks, above and below | Stride piano: the left hand leaping low to high |
| 05 | Mamamita | Rays fanning out above the window | Morton's "Spanish tinge" |
| 06 | Davenport Blues | Three wave lines beneath the window | The river at Davenport, Iowa, Bix Beiderbecke's home town |

The six shapes are **[C]**. The rationales come from what is known of the pieces, not from listening; revisit any that feel wrong once heard.

**[P]** Colour distribution, shown as a revised sketch after the fixes were agreed:

| # | Field | Shape colour |
|---|---|---|
| 01 | Burnt orange `#B8471A` | Cream |
| 02 | Cream `#EAD9BD` | Deep brown |
| 03 | Deep brown `#2A140B` | Ochre |
| 04 | Terracotta `#8A3A1E` | Cream |
| 05 | Deep brown `#2A140B` | Burnt orange |
| 06 | Burnt orange `#B8471A` | Deep brown |

- **[P]** Sleeve-only colours added to the palette: ochre `#E3A23C` (label and shapes), terracotta `#8A3A1E`, shellac `#150B07`.
- **[U]** Final sleeve artwork. The six sleeves now exist as drawn code in `components/SleeveArt.tsx`, built from the agreed sketches. They are prototype artwork, not finished design.

## 4. The collection

- **[C]** Jazz, royalty-free: early jazz 78s recorded 1921–1925.
- **[C]** The site is a public portfolio piece, open to anyone anywhere, so every side must be clear under the strictest common term (composer's life plus 70 years), not only in the US.
- **[C]** These six sides. Sides 1 and 5 replaced "The St. Louis Blues" and "Wild Cat Blues" on 13 Nov 2026 for that reason.

| # | Side | Performer | Record | Recorded | Length | Internet Archive item |
|---|---|---|---|---|---|---|
| 1 | Dixie Flyer Blues | Bessie Smith, with Charlie Green (trombone), Buster Bailey (clarinet), Fred Longshaw (piano) | Columbia 14079-D | New York, 15 May 1925 | 3:11 | `JV-1628-1925-QmThndipy3imoNMcPgWiipTCkNBTqmaKCmmRWtKAupjQ7j.mp3` |
| 2 | Jelly Roll Blues | Jelly Roll Morton, piano solo | Gennett 5552 | Richmond, Indiana, 1924 (day to confirm) | 3:06 | `JV-1120-1924-QmbbEettDREp6me2hsBYYZBMv3f1CbeHdJsQv3ZkAGdvGd.mp3` |
| 3 | Chimes Blues | King Oliver's Creole Jazz Band | Gennett 5135 | Richmond, Indiana, 5 Apr 1923 | 2:52 | `JV-504-1923-QmVZQx9SMVqnMmPr8m6vJtvuGFbaPkg437ungU3DAhegCY.mp3` |
| 4 | Carolina Shout | James P. Johnson, piano solo | OKeh 4495 | New York, 18 Oct 1921 | 2:47 | `JV-230-1921-QmXkoUs7tLhNTWr8orLGymit2Ht6Y3Jf677hsrgvNEoEVM.mp3` |
| 5 | Mamamita | Jelly Roll Morton, piano solo | Gennett 5632 | Richmond, Indiana, 9 Jun 1924 | 4:11 | `JV-1119-1924-QmbuMrnHWjnNAoeufQaJA1E3jt8ZVVgNZcfpbBJryqnXi1.mp3` |
| 6 | Davenport Blues | Bix and His Rhythm Jugglers | Gennett 5654 | Richmond, Indiana, 26 Jan 1925 | 2:46 | `JV-1462-1925-Qmce3MdSteESEbj1xmAmzLJiAPRUW6VRgFAxbjr1sxvP2T.mp3` |

Each item is at `https://archive.org/details/<item>`. Discographic details are as given in the archive listings; sides 1 and 5 were cross-checked against the UCSB Discography of American Historical Recordings. The archive listing dates side 5 to 9 July 1924; UCSB gives 9 June, used here.

### 4.1 Rights

- **US basis, checked 13 Nov 2026.** Under the US Music Modernization Act, sound recordings published in 1925 or earlier have been public domain in the US since 1 January 2026, and compositions published in 1930 or earlier likewise. Sources: Duke Center for the Study of the Public Domain (Public Domain Day 2026); Internet Archive (Public Domain Day 2026).
- **Outside the US** the recordings are about a century old; the test that matters is the composition, which follows the composer's lifetime. Composers of the six, with the status of each date:

| Side | Composer | Died | Checked |
|---|---|---|---|
| Dixie Flyer Blues | Bessie Smith (credit per UCSB discography) | 1937 | Credit checked; death year from the studio's knowledge |
| Jelly Roll Blues | Jelly Roll Morton | 1941 | From the studio's knowledge |
| Chimes Blues | King Oliver (credit per discographies found) | 1938 | Credit checked; death year from the studio's knowledge |
| Carolina Shout | James P. Johnson | 17 Nov 1955 | Checked. Free in life-plus-70 countries since 1 Jan 2026 |
| Mamamita | Jelly Roll Morton. One collector listing credits "Rodermich" instead, probably Gene Rodemich (d. 1934, from the studio's knowledge) | 1941 | Credit contested; clear on either reading; confirm from the label |
| Davenport Blues | Bix Beiderbecke | 1931 | From the studio's knowledge |

- **Why two sides were replaced.** "St. Louis Blues" (W. C. Handy, d. March 1958) stays protected in life-plus-70 countries until the end of 2028, and "Wild Cat Blues" (Clarence Williams, d. 6 Nov 1965) until the end of 2035. Both dates were checked. Both remain free in the US and could return if the site were ever limited to the US.
- This is a careful reading, not legal advice. Confirm the unchecked dates before launch.
- **[U]** Provenance of the transfers. The Internet Archive items are one uploader's MP3s, tagged CC0 by that uploader, with no stated source. Use them for prototyping; confirm them or replace them with a documented transfer before launch.
- **Not yet done:** nobody has listened to the files for this project. Mood descriptions are from general knowledge of the recordings. Afiqah should hear each side before the sleeves are designed.

### 4.2 Alternates

- **[P]** Likely clear worldwide, composer to confirm: Fletcher Henderson, "Chimes Blues", piano solo (Black Swan 2116, 1923, 3:33, `JV-462-1923-…`). Its title duplicates side 3.
- **[P]** Free in the US only, or not yet checked: Bessie Smith, "The St. Louis Blues" (Columbia 14064-D, 1925, 3:12, `JV-1426-1925-…`); Clarence Williams' Blue Five with Sidney Bechet, "Wild Cat Blues" (OKeh 4925, 1923, 3:02, `JV-653-1923-…`); New Orleans Rhythm Kings, "Tin Roof Blues" (Gennett 5105, 1923, 2:54); The Washingtonians, "Choo Choo" (1924, 3:16); Bessie Smith, "Reckless Blues" (Columbia 14056-D, 1925, 3:08; credited to Jack Gee and Fred Longshaw, death dates not found); Louis Armstrong and His Hot Five, "Gut Bucket Blues" (OKeh 8261, recorded 12 Nov 1925, 2:51; its 1925 release date is not verified).

### 4.3 Known trade-offs of this set

- The shelf has no Sidney Bechet, two Morton sides, and three solo-piano sides out of six.
- "Mamamita" runs 4:11, about a minute longer than the others.
- "Dixie Flyer Blues" has train-whistle effects and may be livelier than the rest.

### 4.4 A fact the copy may use

- **[P]** Sides 2–6 appear to have been recorded acoustically, with the musicians playing into a horn: recorded through a horn, played through a horn. Side 1 appears to be an electrical recording (its matrix carries Columbia's "W" prefix in the UCSB discography), so the line must not be used for it. Confirm per side before stating it on the site.

## 5. User journey

**[P]** The eight beats below were presented and built on, but not individually approved. Items marked **[C]** inside them were decided separately.

| # | Beat | The visitor does | They hear |
|---|---|---|---|
| 0 | Threshold | Chooses "Enter with sound" or "Enter quietly" | Silence, then room tone |
| 1 | The shelf | Drags, scrolls the wheel or uses arrow keys along the row of records | Room tone, sleeves shifting |
| 2 | Record in hand | Opens the centred sleeve: the disc slides half out, with label, performer, year and one "listen for" line | The same |
| 3 | The ritual | One camera move to the machine; holds the crank to wind, releases the brake, lowers the needle | Ratchet clicks, platter, surface crackle, then music |
| 4 | Listening | Nothing required; the scroll cue appears after about 8 seconds | Full sound |
| 5 | The reveal | Scrolls through five chapters | Sound thins part by part |
| 6 | The return | Keeps scrolling as the machine reassembles | Sound regains each layer |
| 7 | The last groove | Stays, turns the record over, chooses another or explores freely | Run-out groove, spring running down |

- **[C]** The needle unlocks the scroll. Beats 0–4 are a fixed stage with no page scroll. Scrolling starts only once the record is playing. Scrolling back to the top returns to plain listening.
- **[C]** A "skip to the machine" link gives the anatomy without sound.
- **[C]** Beat 5 has five chapters: I Horn, II Tone arm, III Soundbox, IV Groove, V Motor. The motor chapter pauses on mainspring, gear train and governor in turn, one line each.
- **[C]** Beat 7, "let the side finish". After reassembly, scrolling stops mattering. The camera pulls back, the record plays to its real end, the needle reaches the run-out groove, the spring runs down and the light narrows back to the amber slit. Turn over, new record and explore wait quietly at the edge throughout.
- **[P]** Six records, one side each.
- **[U]** Whether records have a Side B. "Turn over" implies one; no second sides have been chosen.
- **[P]** A "play for me" button in the ritual performs the three gestures for keyboard users and anyone in a hurry.
- **[P]** The side loops quietly during the anatomy so the music never runs out mid-scroll. From the return onward it plays through to its real end.

## 6. Page architecture and navigation

- **[P]** One page, one persistent 3D canvas, two modes: the stage (beats 0–4) and the scroll (beats 5–7).
- **[P]** No menu bar. Persistent elements:
  - Wordmark, top left. Always returns to the shelf.
  - Sound toggle and side readout ("Side A · 00:12"), top right.
  - Chapter rail, left. Appears only once scrolling starts. Clickable. Roman numerals.
  - Control strip, bottom left, while a record is playing.
- **[C]** No filter tabs on the shelf.

## 7. Wireframe specifications

Low-fidelity wireframes were shown for all eight screens. Screen 1 changed afterwards (decision in 7.2). Layouts are **[P]** unless marked.

### 7.1 Threshold (beat 0)
- **Purpose:** set the mood, get the gesture that unlocks audio.
- **Content:** wordmark; a vertical slit of amber light; "Enter with sound"; "Enter quietly".
- **Layout:** near-black screen, slit centred, the two choices beneath.
- **Interaction:** either choice opens the room. "Enter quietly" swaps sound for captions of what would be heard.

### 7.2 The shelf (beat 1)
- **[C]** **Edge-on row, centre turns.** Records stand edge-on under amber backlight. The centred one swings 90° to face the visitor. Tonight's six are lit; the rest of the wall is unlit filler fading into shadow, so nothing repeats.
- **Purpose:** tactile, curated browsing.
- **Content:** the row; under the centred sleeve a caption with title, performer and year; previous and next arrows.
- **Interaction [P]:** one spring-driven position for drag, wheel, arrow keys and arrow buttons, so every input snaps the same way. The centred sleeve tilts toward the pointer. Hovered neighbours lift. Over the centred sleeve the cursor becomes an "Open" disc.
- **States:** rest, hover (lift), centred (turned to face), open.

### 7.3 Record in hand (beat 2)
- **Purpose:** introduce one record and invite playing it.
- **Content:** title, performer, year, one "listen for" line, "Play this side", "Back to shelf".
- **Layout [P]:** the sheet grows out of the sleeve's own rectangle; text on the left, sleeve on the right with the disc slid half out.
- **Interaction:** "Play this side" starts the ritual. Escape or "Back to shelf" closes.

### 7.4 The ritual (beat 3)
- **Purpose:** the signature interaction; makes playing the record an act.
- **Content:** the machine; three steps (Wind, Brake, Needle); "Play for me".
- **Interaction:** hold the crank to wind, click the brake to release, click the tone arm to lower the needle.
- **States (machine):** unwound, wound, playing, paused, run down.

### 7.5 Listening (beat 4)
- **Purpose:** a held pause where nothing is asked.
- **Content:** the machine playing; side readout; control strip; after about 8 seconds, "Scroll to look inside".
- **Interaction [P]:** the machine's own controls work as playback controls (brake pauses, speed lever changes speed and pitch, lifting the needle stops). The plain control strip does the same for keyboard and screen-reader users.

### 7.6 The reveal (beat 5)
- **Purpose:** the anatomy lesson, by eye and by ear.
- **Layout:** chapter rail left, machine centre, one note right with a leader line to the part, scroll progress on the right edge.
- **Content per chapter:** part name, one sentence, one figure or detail.
- **[C]** Chapters and motor steps as in section 5.

### 7.7 The return (beat 6)
- **Purpose:** resolution. Much shorter than the reveal.
- **Content:** no labels, no notes.
- **Layout:** machine centre; a small indication that the sound is returning.

### 7.8 The last groove (beat 7)
- **Purpose:** the ending.
- **Content:** the whole machine in a wide shot; "Turn over", "New record", "Explore".
- **[C]** Behaviour as in section 5.
- **[P]** "Explore" opens free orbit of the machine, reusing the behaviour of the existing atlas.

## 8. Interaction requirements

- **[C]** Audio never starts without a user gesture. Choosing "Enter with sound" is that gesture.
- **[C]** The needle unlocks the scroll (section 5).
- **[P]** Every pointer interaction has a keyboard equivalent: arrow keys on the shelf, Enter to open, Escape to close, "Play for me" for the ritual, the control strip for playback, the chapter rail for the anatomy.
- **[P]** No scroll hijacking beyond the pinned anatomy. Native scroll speed, scrubbed with a short lag.
- **[P]** Never leave a visible control that does nothing.

## 9. Motion storyboard

### 9.1 Rules

- **[P]** Parts leave along the axis they would really be removed on: the horn lifts off its elbow, the platter lifts off the spindle.
- **[P]** Nothing bounces. Camera moves are slow and weighted, about one second.
- **[P]** Anything that turns keeps turning at the model's true gear ratios, even in mid-air.
- **[P]** Reduced motion: no camera travel; each chapter cross-fades between pre-posed states. The sound changes still apply.

### 9.2 Beat by beat

| Beat | Trigger | What moves | Sound |
|---|---|---|---|
| 0 Threshold | Click "Enter" | The amber slit widens into the shelf's backlight | Room tone fades in |
| 1 Shelf | Drag, wheel, arrow keys | The row slides on a spring; the centred record swings 90° to face, lifts and leans slightly; neighbours part | Soft card-on-wood |
| 2 Record in hand | Click the centred sleeve | The sheet grows from the sleeve's rectangle; the disc slides half out; text sets line by line | Paper slide |
| 3 Ritual | "Play this side", then hold, click, click | One unbroken camera move to the machine; crank turns while held; brake releases; arm lowers | Ratchet clicks, platter rumble, crackle, music |
| 4 Listening | None | Platter and governor turn; slow camera drift | Full sound |
| 5 Reveal | Scroll | One part group per chapter leaves; camera reframes on it; its note fades in | See 10.3 |
| 6 Return | Continued scroll | Spring → gears → platter → needle → tone arm → horn, one continuous move | Each layer returns in turn |
| 7 Last groove | End of scroll | Camera pulls back to the wide shot; at the end of the side the light narrows to the slit | Music to its real end, run-out groove, spring running down |

- **[C]** Reveal order follows the sound backwards from the room into the machine (horn first, motor last). Return order follows the energy forwards (spring first, horn last). The return carries no labels.

## 10. Audio requirements

### 10.1 Sources
- **[C]** The six sides in section 4.
- **[P]** Foley to record or source: room tone, sleeve on wood, paper slide, crank ratchet, platter rumble, surface crackle, needle drop, governor whirr, gear tick, spring run-down, run-out groove.
- **[U]** Audio file format and hosting.

### 10.2 Playback rules
- **[C]** No sound before a user gesture.
- **[P]** "Enter quietly" runs the whole experience silently with short captions of what would be heard.
- **[P]** Winding matters: the machine cannot play until wound.
- **[P]** The side loops during the anatomy and plays through from the return onward.
- **[P]** A visible sound toggle at all times.

### 10.3 Audible anatomy map

**[C]** the principle. **[P]** the specific treatment per chapter, to be tuned by ear.

| Chapter | Part removed | What the visitor hears |
|---|---|---|
| I Horn | Horn | The music turns thin and small |
| II Tone arm | Tone arm | Thinner still |
| III Soundbox | Soundbox isolated | Mostly needle and scratch, the music very faint |
| IV Groove | Record and platter | Surface noise with a ghost of the tune |
| V Motor | Motor exposed | Governor whirr and gear tick only |

- **[P]** Implemented with the Web Audio API (filters and gain per layer). The site states once, plainly, that this is an illustration.

## 11. 3D asset requirements

### 11.1 What exists (reuse, do not rebuild)

| Asset | Path | Notes |
|---|---|---|
| Blender model | `gramophone/blender/gramophone.blend` | Acoustic horn gramophone, c. 1905–1910, wind-up spring motor, 231 parts |
| Web export script | `gramophone/blender/scripts/export_web.py` | Headless; never saves the .blend |
| Exported model | `gramophone/atlas/assets/gramophone.glb` | 3.7 MB, Draco, flat nodes |
| Part manifest | `gramophone/atlas/data/parts.json` | Collection, material, spin pivot, axis and ratio per part |
| Part names, notes, finishes | `gramophone/atlas/catalog.js` | Blender materials are procedural and do not export; finishes are a PBR table here |
| Explode logic, gear ratios | `gramophone/atlas/app.js` | Working reference for both |
| Groove and motor models | `gramophone/sound-model.mjs`, `gramophone/motor-model.mjs` | Physics behind the existing figures |
| Hero renders | `gramophone/blender/renders/` | Eight stills; not tracked in git |
| Record label texture | `gramophone/atlas/assets/label.jpg` | Needs `flipY = false` |

### 11.2 Actual anatomy of the model

| Collection | Parts |
|---|---|
| `GRM_Motor` | 122 |
| `GRM_Soundbox` | 19 |
| `GRM_ToneArm` | 17 |
| `GRM_Horn` | 15 |
| `GRM_Cabinet` (+ `_CutFront` 4, `_CutRight` 2, `_CutLeft` 1) | 14 + 7 |
| `GRM_Controls` | 11 |
| `GRM_Crank` | 10 |
| `GRM_MotorLink` | 9 |
| `GRM_Turntable` | 6 |
| `GRM_Motor_Cover` | 1 |

### 11.3 Chapter mapping

**[P]** To verify against the model before building.

| Chapter | Collections |
|---|---|
| I Horn | `GRM_Horn` |
| II Tone arm | `GRM_ToneArm` |
| III Soundbox | `GRM_Soundbox` |
| IV Groove | `GRM_Turntable`, which already includes the record (`GRM_Turntable_Record`, shellac) and its label (`GRM_Turntable_Label`) |
| V Motor | `GRM_Motor`, `GRM_MotorLink`, `GRM_Motor_Cover`; the cabinet's cut panels open to show it |
| Context throughout | `GRM_Cabinet`, `GRM_Controls`, `GRM_Crank` |

### 11.4 Still needed
- **[P]** Six sleeve textures and six record labels.
- **[P]** The model's existing record made detachable, so it can travel from the sleeve to the platter and take a different label per side.
- **[P]** A lighter mobile variant of the model (section 13).

## 12. Technical architecture

**[C]** Preferred stack, from the brief: React, Next.js, TypeScript, GSAP, ScrollTrigger, Three.js, React Three Fiber, Drei.

Everything below is **[P]**. The brief asked that no implementation be committed to prematurely, and none has been discussed in detail.

- One persistent React Three Fiber canvas for the machine across all beats.
- The shelf built in CSS 3D layered over the canvas, as the reference is. The disc is handed to the 3D scene when "Play this side" is pressed.
- GSAP timelines for choreography; ScrollTrigger for the pinned anatomy. React holds state only. No second animation system on the same elements.
- Web Audio API for playback, the audible anatomy and foley.
- The model comes from the existing export. Re-run `export_web.py` after any change to the .blend.
- Verify current stable APIs for each library before implementation.

## 13. Responsive behaviour

All **[P]**.

- Mobile is the same journey in the same order.
- The shelf becomes a swipe.
- The machine takes the upper 60% of the screen; notes move to a bottom sheet.
- The chapter rail becomes numerals along the top.
- **[U]** The 3D budget on phones. The model is 3.7 MB with 231 separate parts. To decide: whether to merge meshes by assembly, and what the fallback is on weak devices.

## 14. Accessibility and performance

- **[C]** Responsive, accessible and performant (from the brief).
- **[P]** Reduced motion honoured (9.1).
- **[P]** Full keyboard path (section 8). Visible focus in amber.
- **[P]** Text alternative for sound: "Enter quietly" captions, and the anatomy notes carry the lesson without audio.
- **[P]** Text contrast: cream on warm black for all reading text. Amber is never the only carrier of meaning.
- **[P]** The model loads after the threshold is drawn. The shelf is usable before the 3D scene is ready.
- **[P]** Target a steady frame rate on a mid-range laptop and a recent phone; measure before adding effects.

## 15. Working rules

**[C]** From Afiqah's brief.

- Think like an award-winning digital creative studio. Propose ideas beyond the brief and challenge weak decisions constructively.
- Prioritise storytelling and user experience over visual effects.
- Do not start coding before the concept, journey and wireframe are sufficiently established.
- Discuss one important creative decision at a time. Take initiative on the rest.
- Keep this document updated as decisions are finalised.
- If an asset is missing, continue with a clearly labelled temporary asset.

## 16. Completion criteria

**[C]** From the brief. The project is complete only when:

- All planned sections are implemented.
- Interactions work correctly.
- Animations are polished.
- The gramophone's presentation is compelling.
- Desktop and mobile layouts are tested.
- Performance has been considered.
- Accessibility has been addressed.
- No known critical functional issues remain.

## 17. Decision log

### Confirmed (13 Nov 2026)

1. The records are real early recordings in original herumi sleeves; "records", not "vinyl".
2. Approach: "One Side".
3. Audible anatomy.
4. The needle unlocks the scroll; "skip to the machine" exists.
5. herumi is the listening bar.
6. Visual voice: Kissa room, Sleeve records.
7. Reveal: five chapters; the motor pauses on mainspring, gear train and governor.
8. Ending: let the side finish.
9. The shelf: edge-on row, centre turns; tonight's six lit, the rest in shadow.
10. No filter tabs on the shelf.
11. The collection is jazz, royalty-free, 1921–1925.
12. The six sides in section 4 (as revised by decision 14).
13. Launch: a public portfolio piece, open worldwide.
14. "The St. Louis Blues" and "Wild Cat Blues" swapped for "Dixie Flyer Blues" and "Mamamita", so every composer on the shelf died in 1955 or earlier.
15. Sleeve system: "Window", with one ochre house label, a fixed layout and one abstract shape per record.
16. The six shapes (rails, spiral, rings, stride steps, fan, river), with three fixes: the same ochre label on all, the window in the same place on all, and only one cream sleeve.

### Proposed, awaiting a yes or a change

- The eight beats as a whole, and the wireframe layouts.
- Six records, one side each.
- "Enter with sound" / "Enter quietly"; "Play for me".
- The side looping during the anatomy.
- Machine controls as playback controls.
- Shelf behaviours borrowed from the reference.
- Motion rules and the per-chapter sound treatment.
- Palette values and stand-in typefaces.
- Chapter-to-collection mapping.
- Technical architecture beyond the preferred stack.
- Mobile layout.

### Unresolved

- Provenance of the audio transfers.
- Composer death years not yet checked (section 4.1).
- Whether records have a Side B.
- Final typefaces.
- Final sleeve artwork (system and shapes are agreed; prototype artwork exists in code).
- All site copy, including the six "listen for" lines.
- 3D budget on phones and the fallback.
- Audio file format and hosting.

## 18. Build status

The site lives in this folder (`listening-bar/`), which is the project root. Paths in this section are relative to it.

### 18.1 Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` makes a production build and `npm run typecheck` checks types. In Claude Code the preview entry is `listening-bar` in the repository's `.claude/launch.json` (port 3210).

Stack in use: Next.js 16 (App Router), React 19, TypeScript 5, GSAP 3 with `@gsap/react`, three.js 0.187, React Three Fiber 9, drei 10. Web Audio API for sound.

The model in `public/models/gramophone.glb` is a **copy** of `../gramophone/atlas/assets/gramophone.glb`. After re-exporting from Blender (`../gramophone/blender/scripts/export_web.py`), copy it again with `npm run sync-model`. The Draco decoder in `public/draco/` is copied from `node_modules/three/examples/jsm/libs/draco/gltf/`.

### 18.2 What is built

| Beat | State | Where |
|---|---|---|
| 0 Threshold | Built | `components/Threshold.tsx` |
| 1 The shelf | Built | `components/Shelf.tsx`, `lib/shelfMath.ts`, `lib/filler.ts` |
| 2 Record in hand | Built, with "Play this side" | `components/RecordSheet.tsx` |
| 3 The ritual | Built | `components/machine/`, `lib/machine/` |
| 4 Listening | Built, with the scroll cue | same |
| 5 The reveal | Built | `lib/machine/anatomy.ts`, `components/machine/AnatomyUI.tsx`, `components/machine/rig.ts` |
| 6 The return | Built | same |
| 7 The last groove | Built, with "Play it again" in place of "Turn over" | `lib/machine/engine.ts` (finale), `components/machine/MachineUI.tsx`, `components/machine/MachineStage.tsx` |

`components/Experience.tsx` joins the shelf and the machine. Shared pieces: the records, their draft copy and their Internet Archive items in `lib/records.ts`; the sleeve artwork in `components/SleeveArt.tsx`; the record and house label in `components/Disc.tsx` (2D) and `lib/machine/label.ts` (painted onto the 3D record).

**The machine** (`lib/machine/engine.ts`) is a small physical model that the 3D scene and the controls only read from:

- A spring that is wound by holding the crank (about three seconds, empty to full) and runs down as the platter turns. Fully wound, it lasts the side plus about 24 seconds.
- A platter that comes up to speed when the brake is released, slows when the brake is applied, and slows and stops when the spring runs down.
- An arm that rises, swings over and lowers its needle, then follows the groove inward as the side plays: lead-in, music, then a locked run-out groove.
- The music's speed and pitch follow the platter, so braking or a run-down spring bends the pitch down, as on a real spring motor. The speed control (70–90 rpm) does the same.
- Parts sit where the Blender model has them: positions in `lib/machine/geometry.ts`, read from the .blend on 15 Nov 2026.

**The hand-over.** "Play this side" sends the 2D record to the middle of the screen, flat and upright. The 3D view cuts in on the same record at the same size, lit alone in a pool of light. It settles onto the platter, the camera rises and pulls back to the whole machine, and the room comes up.

**The anatomy** (`lib/machine/anatomy.ts` holds all of its timing, words and sound map):

- Scrolling is locked until the side has begun; then the machine's layer scrolls (nine screens' worth). GSAP ScrollTrigger scrubs one number, 0 to 1, with a short lag; everything else follows it. Scrolling back to the top returns to plain listening, with the controls.
- After eight seconds of listening, a "Scroll to look inside" button appears beside the controls; it scrolls to chapter I.
- Reveal, in the order the sound travels backwards: I Horn (lifts off along its own axis), II Tone arm (rises off its post, soundbox still on), III Soundbox (comes off the gooseneck and opens out into back, case, diaphragm, gasket, front ring and needle bar), IV Groove (record and platter rise off the spindle), V Motor (the board and everything on it lifts away, the three walls facing the room fold down flat like a box, the spring motor is revealed). Chapter V pauses on the mainspring (the barrel cover comes off), the gear train and the governor.
- Every part that turns keeps turning at the model's true gear ratios, in mid-air or inside the open cabinet (spring barrel 1/24 of the record, governor 30 times).
- One note at a time, with a leader line from the note to its part: chapter, title, one sentence, one line of figures, and one line on what changes in the sound. The figures are the model's own specification (`gramophone/blender/PROMPT.md` via the atlas catalogue). A rail of chapters (left on wide screens, numerals across the top on narrow ones) shows where the visitor is and jumps to any chapter.
- The camera frames each chapter's parts inside the space the rail and note leave free, and moves between chapters as the scroll moves.
- The return, with no labels, in the order the energy flows: motor (walls up, board down), platter and record, soundbox, arm, horn. At the end the whole machine stands alone, with "Back to the controls".
- **Audible anatomy**: the music passes through a high-pass and a low-pass filter and a level that follow the parts: horn off, thin and small; arm off, thinner; soundbox alone, mostly needle and surface noise; groove, surface noise and a ghost of the tune; motor, only the governor's whirr and the gears ticking. The return restores each layer. The first note says plainly that this is an illustration.
- While the visitor is inside, the side loops instead of running out and the spring does not drain.
- For screen readers, the anatomy's words sit in reading order in the scrolling track; the visual note is hidden from them.

**The threshold** (beat 0):

- A near-black screen with a vertical slit of amber light, the wordmark, one line from the host, "Enter with sound", "Enter quietly", and a note: "Best heard with headphones. Quietly, the sounds are described in words."
- Keyboard focus starts on "Enter with sound". The shelf shows through behind but cannot be used until the visitor enters.
- Either choice opens the room: the words fall away and the slit widens and softens into the shelf's backlight while the dark lifts (about 1.6 s). Focus moves to the shelf.
- "Enter with sound" unlocks sound in the browser and fades in room tone. "Enter quietly" leaves sound off; the shelf and the machine both carry a sound switch, so it can be turned on later.
- With sound on, the shelf now has sound too: a soft sleeve sound each time a record comes to the centre, and a paper slide when one is opened.
- **Captions**: whenever sound is off, a line at the top of the machine says what would be heard: the ratchet while winding, the turntable turning, the needle in the lead-in or run-out groove, the music by title and performer (and when it is slowing), each chapter's sound inside the anatomy, and the sound returning on the way back.


- The ending begins when the side's music ends, wherever the visitor is: at the controls, inside the anatomy, or at its end. Scrolling to the end of the anatomy stops the side looping, so it plays through to its real end.
- The controls step aside, the chapter rail fades, and the camera draws back and up over about six seconds.
- The needle circles the run-out groove, clicking once a turn, for about twelve seconds; then the spring gives out and the turntable slows and stops.
- Once it is still, the room goes dark around the machine and the light narrows to a vertical amber slit.
- Three choices wait quietly at the bottom right (a row on phones) from the moment the side ends: **Play it again** (needle lifted, brake on, side back to the start, focus on the first ritual control), **Another record** (back to the shelf), **Explore the machine** (free orbit: drag to turn, scroll or pinch to come closer, "Done" to come back; the light comes back up while exploring). At the end of the anatomy, before the side is over, the first choice is "Back to the controls".
 One strip of controls serves both beats: Wind (hold), Brake, Needle and Speed, plus "Play it for me" until the music starts. A line of guidance names the next step, and an amber marker rings the part to touch next. The crank, the brake and the arm can also be pressed directly in 3D. A side readout and a sound switch sit at the top right; the record's name sits bottom right on wide screens and at the top on narrow ones. The wordmark and "The shelf" go back to the shelf: the needle lifts, the brake goes on, the music stops, and the spring keeps its wind for the next record.

### 18.3 Choices made while building

All **[P]**. None was discussed beforehand.

Shelf and sheet:

- The shelf opens on record 01. Filler records are thinner than tonight's six. On a phone the sleeve is 64% of the screen width.
- The record label reads "Side A" and the record's number. Whether there is a Side B is still unresolved (section 5).
- The label is now 35% of the disc's diameter, matching the 3D record, so the hand-over lines up. It also carries the record's title in small italic.
- The "listen for" lines in `lib/records.ts` are draft copy, written before anyone has listened to the transfers.

The machine:

- **Sound is temporary in part.** The music streams from the Internet Archive at play time; nothing is downloaded into the project. Every machine sound (ratchet, platter rumble, governor, surface crackle, needle drop and lift, brake, run-out groove, the record settling) is **synthesised in code** in `lib/machine/sound.ts` and must be replaced with recorded foley before launch (section 10.1).
- Sound starts with the click on "Play this side"; there is no threshold yet. The sound switch mutes everything.
- The arrival shot looks at the record from 0.5 rad (about 29°) off vertical, along the final view's direction. Straight down, the horn arches over the record and blocks it. The 2D record is squashed by the same angle before the cut.
- One fixed three-quarter view, with a little parallax that follows the pointer once settled. There is no free orbit.
- The camera frames the whole machine inside the space the controls leave free, measured live, and glides to a new framing when the controls change size.
- The ritual and listening share one control strip (section 7.4 and 7.5 had them as two layouts).
- "Play it for me" winds fully, releases the brake and lowers the needle.
- The scroll cue appears after eight seconds of listening, as a button beside the controls rather than as text alone.
- The spring keeps its wind from one record to the next, as a real one would. A record that arrives on a wound machine starts the ritual at the brake.
- When the side ends, the needle sits in the run-out groove, clicking once a turn, until it is lifted or the spring runs down. There is no automatic stop, as there was none on such machines.
- The spring motor, regulator and motor cover are hidden while the cabinet is closed; they are inside it and unseen, and hiding them halves the number of parts drawn.
- The room is a warm black void: one warm key light, an amber glow on a far wall behind the machine (the shelf's light), and a bar top that fades out with no edge. The shadow under the cabinet is painted, not rendered.
The threshold:

- The host's line ("A listening room. Six records tonight, one side at a time.") and the headphones note are draft copy.
- The threshold shows on every visit; nothing remembers that the visitor has been before.
- Room tone, the sleeve sound and the paper slide are synthesised, like the rest of the foley, and temporary.
- Captions are a line of text, not a full caption track: they describe the current sounds, not every event.
- The shelf's sound switch sits beside "Tonight's six" at the top right.

The last groove:

- **"Turn over" is replaced by "Play it again".** Whether records have a Side B is unresolved (section 5); a "Turn over" button with no second side would do nothing. When Side B is decided, "Turn over" can take this place.
- The run-out lasts about twelve seconds however much wind is left, so the ending arrives in a reasonable time. A real machine would keep clicking until the spring ran out.
- The amber slit stands in the middle of the screen over the darkened machine. The threshold (beat 0), where the slit would first appear, is not built, so the bookend is not yet complete.
- Explore is a free orbit only: no labels, no part selection, the machine whole.

The anatomy:

- The reveal starts at chapter I without an intro screen; the controls and the record's name step aside as soon as scrolling starts.
- Chapters II–IV keep earlier parts away (the reveal is cumulative); in chapter V everything on the board lifts as one, rather than each part separately.
- The cabinet's walls fold down on their bottom edges rather than slide away, so they never come between the camera and the motor.
- The governor, gear train and mainspring are shown by camera framing only; the barrel cover is the one motor part that is moved.
- Scroll length is nine screens; the scrollbar is hidden (the rail shows progress). The scrub lag is 0.8 s.
- The sound treatment's values (levels and filter corners per chapter) are first guesses, in `soundShape` in `lib/machine/anatomy.ts`, and have not been heard.
- Reduced motion: the anatomy jumps between posed states (one per note) instead of moving; scrolling to a chapter jumps rather than glides.

Also:

- In development only, `window.__herumi` (the machine) and `window.__three` (the 3D scene) are exposed for inspection. Neither exists in a production build.

### 18.4 Checked, and not checked

Checked in the Claude Code preview browser (Chromium), with sound muted and playback confirmed from the audio element's state:

- Desktop at 1440 × 900, a narrow window at about 800 × 965, and phone emulation at 375 × 812.
- The shelf: all inputs, opening by click, tap and Enter, closing with Escape, focus in and out.
- The hand-over, frame by frame: the 2D record reaches the centre upright, the 3D record picks up at the same size with its label upright, and the camera pulls back to frame the whole machine.
- Winding by holding (spring half full after 1.2 s, full at 3 s). Releasing the brake (platter at 78 rpm within about 2 s). Lowering the needle: the needle tip measured on the record's surface and at the radius the groove model predicts. The music starting after the lead-in, and the playing position advancing.
- Braking mid-side (platter to 0 within about 1.5 s, music held at its place, guidance shown), releasing again, lifting the needle.
- "Play it for me" from an unwound machine: music at about 7 s.
- The end of a side: the needle moves into the run-out groove and the guidance asks to lift it.
- A run-down spring: 78 rpm held until nearly spent, then the platter and the music's pitch fall over about 4 s and the music stops; guidance asks to wind.
- Back to the shelf: needle lifted, brake on, music paused, focus back on the shelf. A second record keeps the wind and starts at the brake.
- The keyboard path from shelf to music, with focus placed on the first ritual control when the machine arrives.
- The anatomy, at 1440 × 900, about 700 × 850 and 375 × 812: the cue appears after eight seconds of music and scrolls to chapter I; every chapter and motor step at its hold position; the return midway (motor and turntable home, soundbox and horn still away); the end with "Back to the controls", which returns to the controls; the rail and notes legible over the machine; no sideways scroll on a phone.
- The audible anatomy's values as applied to the audio graph: music level 0.35 with the horn off, 0.06 with the soundbox alone, 0 at the motor with the whirr ×6 and gear ticks on; all restored at the end; the side loops only while inside.
- Leaving for the shelf from inside chapter V: scroll back to the top, anatomy at 0, looping off, music paused, motor hidden.
- The threshold at 800 × 965, 375 × 812 and a short landscape 844 × 390: layout, focus on "Enter with sound", shelf not usable behind it; the opening motion frame by frame; "Enter quietly" (sound stays locked and off, "Sound off" on the shelf, focus on the shelf); "Enter with sound" (audio running, room tone at its level, sleeve sound on a step, paper slide on opening; muted straight after the click for testing); the shelf's sound switch both ways; captions through winding, needle up, music, chapter I, chapter V, and gone when sound is on.
- The last groove, from the controls and from the end of the anatomy: side ends, camera draws back (6 s), run-out (about 12 s), turntable stops, light narrows to the slit (about 2.6 s); the choices at the edge on desktop and phone (each at least 44 px tall); Explore (light back up, drag turns, wheel zooms, Done returns with the scroll at the top); Play it again (ritual reset to the start of the side, scroll locked again).
- `npm run typecheck` and `npm run build` pass. The browser warns that `THREE.Clock` is deprecated; that comes from inside React Three Fiber.

Not checked:

- **Sound itself.** Nobody has heard the result: the synthesised foley, its levels against the music, the pitch bends, or the audible anatomy. All tests ran muted.
- Scrolling by touch on a real phone, by trackpad momentum, and by keyboard (Page Down, Space). Tests set the scroll position directly or used the cue and rail buttons.
- The leader lines while the camera moves between chapters, and the anatomy at very wide or very short screens.
- Explore by touch (drag and pinch) on a real device.
- A real phone or tablet. Touch was only emulated, and holding the crank on a real touch screen is untested.
- Safari and Firefox. The sound relies on `preservesPitch`, Web Audio and cross-origin streaming from archive.org.
- Reduced motion. The code paths exist (the arrival cuts straight to the machine, no parallax, no spring on the shelf, the anatomy jumps between posed states) but were not exercised.
- A screen reader. The controls are labelled buttons, a meter and a slider with a live guidance line, by construction only.
- Performance on a slow device, and load time on a slow connection. The model is 3.7 MB and each side streams 3–8 MB from archive.org.
- What happens when archive.org is slow or unreachable, beyond the code path that shows a message.

### 18.5 Faults found and fixed, worth knowing about

- **Edge-on containers are not hit-tested.** A record turned exactly 90° has a container that is edge-on to the screen, and the browser does not hit-test inside it. On touch the centred sleeve could not be tapped. Each record's container is held at 45° to both its spine and its cover (`SKEW` in `components/Shelf.tsx`, with the faces counter-rotated in `components/Shelf.module.css`).
- **The machine must keep real time.** Capping each frame's time step made the whole machine run slow whenever frames were dropped, while the music kept real time. The engine now advances in small steps that add up to the real time elapsed (`tick` in `lib/machine/engine.ts`).
- **drei's `ContactShadows` drew a dark square** across the bar top here. It is replaced by a painted shadow.
- **Walls slid into the camera.** Sliding the cabinet's walls outward put the front wall in the foreground of the motor shots. They now fold down flat on hinges along their bottom edges (`fold` in `components/machine/rig.ts`).
- **Test-tool quirk, not a fault.** Clicking a button by its element reference in the preview tool scrolls it into view first, which once moved the machine's scroll layer. A real click does not; tests now click by position or in script.
