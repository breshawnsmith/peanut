# In This Town: Varanth

> **Current series: [In This Town: SCP](SCP-SERIES.md).** One SCP, one town, one rule per episode. The Varanth story below is on hold; its files and videos are kept.

Vertical animated shorts that connect the chapters of *Varanth: The Primordial War Emperor*.
Each chapter becomes one "town" with one strange rule, and its last line opens the next town.

| Chapter | Episode | The rule | Status |
|---|---|---|---|
| 1 | The Awakening of Cataclysm | A dead monster is worth more than a dead man. Told by Kael | `out/ch01-the-awakening-of-cataclysm.mp4` |
| 15 | The Town Made of Tents | If something stronger than you comes out of the dark, you are not allowed to fight it | `out/ch15-the-town-made-of-tents.mp4` (old look: made before the canon reference and before the toy style) |
| 16 | The Town Where Monsters Don't Fight | Everyone is a monster, and nobody fights | narrated, first-pass shots |
| 17 | The Town Worth a Fortune | Kill whatever you like, just don't break anything | narrated, shots not started |

- `episodes.json`: every narration line. Start here to change the story.
- `src/engine.js`, `src/sets.js`: characters, beasts, effects, locations. `src/ep*.js`: the shots.
- `src/toy.js`: the toy look every episode uses from now on: blocky characters with drawn faces, the cast, the village, hall, rooms and props. `src/film.js`: the renderer behind it (motion blur, soft shadows, ambient occlusion). An episode uses them when it has `"look": "toy"` in `episodes.json`.
- `src/moves.js`, `src/flow.js`, `models/moves.*`: recorded human movement on the toy characters. `moves.js` plays a clip (`act`, `idle`, `stroll`, `seat`); walks are driven by distance, so feet do not slide. `flow.js` adds weight: joints arrive a little late and settle, eyelids ease, eyes glance. Rebuilt with `src/tools/bake_moves.py <folder of .glb clips> models`. Sources, which must be credited: the 100STYLE dataset by Ian Mason (CC BY 4.0) and mocap.cs.cmu.edu (funded by NSF EIA-0196217).
- `src/statue.js`, `models/s173/`: SCP-173, sculpted by `src/tools/sculpt173.py` (shape, rust and dirt) and `src/tools/concrete.py` (surface), with a jointed body, jaw and fingers.
- `src/surface.js`, `src/grim.js`, `src/town.js`, `src/rooms.js`: the sets of the SCP series: the town, the rooms, and surfaces made by code. An episode with `"clean": 1` in `episodes.json` gets the Chapter 1 look: smooth bright plastic, warm faces, navy nights, no film grain. Without it, the same sets and people turn grey, woven and worn. `grim:1` on a toy switches on the arm rules described in `SCP-SERIES.md`.
- `voice/cast/`: one designed voice per character, with the description that made it (`cast.json`). Reuse these so everyone sounds the same in every chapter. Made with Qwen3-TTS (Apache-2.0) through `src/voice_design.py`, `src/voice_clone.py` and `src/voice_split.py`. Nobody's real voice is copied. Chapters 15 to 17 still use Kokoro-82M (`src/phon.mjs`, `src/tts.py`).
- `src/takes.py`: picks the best of several readings of a passage and splits it into lines inside natural pauses. Lines read in one breath get `gap: 0` in `episodes.json`.
- `src/motion.mjs`: writes how the SCP creature moves, frame by frame, to `<ep>.motion.json` next to `<ep>.cues.json`. `src/audio.py` needs it for the score of `scp` episodes.

House style: the hero tells the story himself, in the first person and short plain sentences; a hook that lands inside five seconds; the look stays toy-like while the world is dark (storm, firelight, black void for explanations); canon numbers come from the chapter reference; one word on screen at a time, coloured by speaker; the last scene is a cliffhanger that smashes to black (`"cut"` in `episodes.json`).

Arcane Communion: lines marked `comm` in `episodes.json` are mind to mind. Mouths stay shut, a gold line of mana joins the two heads, captions turn gold and the voice is doubled. Used only when Magi really use it. Thirty-two pairs of eyes in the dark stand for Kael's thirty-two streams.

Rebuild an episode (needs `npm i three @fontsource/lilita-one`, Playwright, ffmpeg, and Python with numpy, scipy, soundfile, pocketsphinx):

    python src/timeline.py . voice
    node src/render.mjs ep01 frames/ep01 4 30
    python src/audio.py . voice frames/ep01.cues.json ep01 frames/ep01.wav
    CRF=24 PRESET=fast VF="hqdn3d=1.5:1.5:3:3" src/encode.sh frames/ep01 frames/ep01.wav out/ch01-the-awakening-of-cataclysm.mp4 30

To re-time one episode and leave the others alone, run `src/timeline.py` with `ONLY=<episode>`.

## Continuity after Chapter 1

Day 1. Kael: Initial Apprentice, Lesser Noble, classification pending, no kills, no combat magic (one uncontrolled ember and a stray wind). Open thread for Chapter 2: that night Elara says the Academy will wake all thirty-two streams, will not say what happens if he cannot control them, and his hand catches fire by itself. The night scene is an addition to the chapter reference; Chapter 2 can open on it, seven days before the Imperial Examination in Valcrest.
