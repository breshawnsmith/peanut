# In This Town: Varanth

Vertical animated shorts that connect the chapters of *Varanth: The Primordial War Emperor*.
Each chapter becomes one "town" with one strange rule, and its last line opens the next town.

| Chapter | Episode | The rule | Status |
|---|---|---|---|
| 15 | The Town Made of Tents | If something stronger than you comes out of the dark, you are not allowed to fight it | `out/ch15-the-town-made-of-tents.mp4` |
| 16 | The Town Where Monsters Don't Fight | Everyone is a monster, and nobody fights | narrated, first-pass shots |
| 17 | The Town Worth a Fortune | Kill whatever you like, just don't break anything | narrated, shots not started |

- `episodes.json`: every narration line. Start here to change the story.
- `src/engine.js`, `src/sets.js`: characters, beasts, effects, locations. `src/ep*.js`: the shots.
- `voice/`: the narration (Kokoro-82M, voice `bm_george`), made with `src/phon.mjs` and `src/tts.py`.

Rebuild an episode (needs `npm i three @fontsource/lilita-one`, Playwright, ffmpeg, and Python with numpy, scipy, soundfile, pocketsphinx):

    python src/timeline.py . voice
    node src/render.mjs ep15 frames/ep15 4 24
    python src/audio.py . voice frames/ep15.cues.json ep15 frames/ep15.wav
    src/encode.sh frames/ep15 frames/ep15.wav out/ch15-the-town-made-of-tents.mp4
