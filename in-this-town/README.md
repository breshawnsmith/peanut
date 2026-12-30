# In This Town: Varanth

Vertical animated shorts that connect the chapters of *Varanth: The Primordial War Emperor*.
Each chapter becomes one "town" with one strange rule, and its last line opens the next town.

| Chapter | Episode | The rule | Status |
|---|---|---|---|
| 1 | Before the Sun Goes Down | You have to sell the monster before the sun goes down, no matter what. Told by Kael | `out/ch01-before-the-sun-goes-down.mp4` |
| 15 | The Town Made of Tents | If something stronger than you comes out of the dark, you are not allowed to fight it | `out/ch15-the-town-made-of-tents.mp4` (old look: made before the canon reference and before the toy style) |
| 16 | The Town Where Monsters Don't Fight | Everyone is a monster, and nobody fights | narrated, first-pass shots |
| 17 | The Town Worth a Fortune | Kill whatever you like, just don't break anything | narrated, shots not started |

- `episodes.json`: every narration line. Start here to change the story.
- `src/engine.js`, `src/sets.js`: characters, beasts, effects, locations. `src/ep*.js`: the shots.
- `src/toy.js`: the toy look every episode uses from now on: blocky characters with drawn faces, the cast, the village, hall, rooms and props. `src/film.js`: the renderer behind it (motion blur, soft shadows, ambient occlusion). An episode uses them when it has `"look": "toy"` in `episodes.json`.
- `voice/cast/`: one designed voice per character, with the description that made it (`cast.json`). Reuse these so everyone sounds the same in every chapter. Made with Qwen3-TTS (Apache-2.0) through `src/voice_design.py`, `src/voice_clone.py` and `src/voice_split.py`. Nobody's real voice is copied. Chapters 15 to 17 still use Kokoro-82M (`src/phon.mjs`, `src/tts.py`).

House style: the hero tells the story himself, in the first person and present-day kid-simple sentences; two or three quick absurd gags prove the rule; one word on screen at a time, coloured by speaker; the last scene answers the first line.

Rebuild an episode (needs `npm i three @fontsource/lilita-one`, Playwright, ffmpeg, and Python with numpy, scipy, soundfile, pocketsphinx):

    python src/timeline.py . voice
    node src/render.mjs ep01 frames/ep01 4 30
    python src/audio.py . voice frames/ep01.cues.json ep01 frames/ep01.wav
    CRF=24 PRESET=fast VF="hqdn3d=1.5:1.5:3:3" src/encode.sh frames/ep01 frames/ep01.wav out/ch01-before-the-sun-goes-down.mp4 30

## Continuity after Chapter 1

Day 1. Kael: Initial Apprentice, Lesser Noble, classification pending, no kills, no combat magic (one uncontrolled ember and a stray wind). Next: the Imperial Examination in Valcrest, seven days later.
