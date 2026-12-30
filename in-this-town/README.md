# In This Town: Varanth

Vertical animated shorts that connect the chapters of *Varanth: The Primordial War Emperor*.
Each chapter becomes one "town" with one strange rule, and its last line opens the next town.

| Chapter | Episode | The rule | Status |
|---|---|---|---|
| 1 | The Town That Couldn't Keep Its Monsters | The men who kill the monsters stay poor, and the man who buys them gets rich | `out/ch01-the-town-that-couldnt-keep-its-monsters.mp4` |
| 15 | The Town Made of Tents | If something stronger than you comes out of the dark, you are not allowed to fight it | `out/ch15-the-town-made-of-tents.mp4` (made before the canon reference: Kael, Elara, Lysandra and Corvin have outdated looks) |
| 16 | The Town Where Monsters Don't Fight | Everyone is a monster, and nobody fights | narrated, first-pass shots |
| 17 | The Town Worth a Fortune | Kill whatever you like, just don't break anything | narrated, shots not started |

- `episodes.json`: every narration line. Start here to change the story.
- `src/engine.js`, `src/sets.js`: characters, beasts, effects, locations. `src/ep*.js`: the shots.
- `voice/`: the narration (Kokoro-82M), made with `src/phon.mjs` and `src/tts.py`. The cast list with one voice per character is in `src/tts.py`.

Rebuild an episode (needs `npm i three @fontsource/lilita-one`, Playwright, ffmpeg, and Python with numpy, scipy, soundfile, pocketsphinx):

    python src/timeline.py . voice
    node src/render.mjs ep01 frames/ep01 4 30
    python src/audio.py . voice frames/ep01.cues.json ep01 frames/ep01.wav
    src/encode.sh frames/ep01 frames/ep01.wav out/ch01-the-town-that-couldnt-keep-its-monsters.mp4 30

## Continuity after Chapter 1

Day 1. Kael: Initial Apprentice, Lesser Noble, classification pending, no kills, no combat magic (one uncontrolled ember and a stray wind). Next: the Imperial Examination in Valcrest, seven days later.
