# In This Town: SCP

Every episode is one SCP, one town and one strange rule, and stands on its own.

**The idea.** Turn the SCP's containment rule into a law everyone in town has to live with. The people treat it as normal, which makes it both funny and creepy.

**Narrator.** Someone who lives there, in the first person and simple words. Each town gets a new narrator and a new designed voice. Stillwater (SCP-173) belongs to **Nell**. She has to sound like somebody talking, not reading: write long, joined-up sentences with contractions and little hesitations, record each passage in one breath (several takes), and let `src/takes.py` pick the best and split it only inside natural pauses.

**Structure (up to three minutes; short platforms cut off at 3:00).**
1. 0 to 5 seconds: "In this town..." plus the rule, with the SCP on screen.
2. Two or three quick, absurd examples of how people live with it.
3. Someone breaks the rule, and we see what happens.
4. The narrator finds out something worse, taken from the real article.
5. A last line that twists the first one, then a cut to black with the SCP number. It may be a cliffhanger that leaves a way out.

**Look and sound.** The look and animation of our Chapter 1 video (`"clean": 1`): smooth plastic toy people with warm skin, blush, simple drawn faces and bright clothes, in clean toy sets under deep navy skies, with rain and glowing lamps. Fast cuts, camera pushes, a jolt on every hit. Ideas are shown in a black "nowhere" with glowing rings, eyes and beams of light. The bright people make the dark thing between them worse. Each creature gets one colour that glows (for SCP-173, its yellow-green paint, with red eyes). Expressive voices and one-word captions. **No happy music, ever:** only low drones, bowed metal, a slow pulse, and silence. The jokes come from the words, played straight.

**Colour chapters.** Each part of the story gets one strong colour with warm pools of light in it. SCP-173: violet and amber for the town, teal and lantern light for the night watch, gold for the two days of rest, sick green for the tests, cold grey for the end. Memories are seen through the shape of an eye. Tests get a card: how many went in, how many came back.

**Music.** The creature plays the score. `src/motion.mjs` writes down how fast it really moves, how near it is and whether it can be seen, for every frame, and `src/audio.py` turns that into sound: a heavy bowed voice while it moves, a dry stop and one thin held note when it freezes, a pulse that quickens as it gets nearer, and nothing at all when the town is safe. No happy music, ever.

**Arms.** Arms and hands never pass through a body. `P.clear()` in `src/toy.js` bends them round the chest, hips and head in every frame; hands that hold something reach for the real object.

**Movement.** Nobody shares a walk or a way of standing: each character gets their own recorded human movement (`idle`, `gait`), `tempo` and `weight`. The creature moves the same way, but only by the rules of its article.

**Accuracy.** The SCP's powers and rules come from its official page; the town and its people are ours. Violence is implied, never shown.

**The link between episodes.** Normal towns, with the Foundation only hinted at: the same man in round glasses and a white coat turns up in every one, sometimes only in the background. Nobody ever says "Foundation".

**Licence.** SCP articles are CC BY-SA 3.0. Every video must credit the wiki and the article's author, and is itself released under CC BY-SA 3.0. The credit goes on the end card and in the video description. Check each article's licence box for pictures with other terms, and always design our own version of the creature. Skip SCPs built around sexual content or child abuse.

## Episodes

| SCP | In this town... | Article author | Video |
|---|---|---|---|
| 173 | we're not allowed to blink at the same time | Moto42 | `out/scp-173-not-allowed-to-blink.mp4` |

### SCP-173: what comes from the article

Concrete, rebar and spray paint, origin unknown; cannot move while watched; attacks the neck; at least three people go in, two keep watching, the door is locked behind them; blinks are called out loud; scraping is heard when nobody is inside and any change in it must be reported; something reddish brown on the floor that has to be cleaned. The town of Stillwater, Nell and her family, and Mr. and Mrs. Cole are ours. The statue is our own design: the sculpture once pictured on the wiki belongs to its artist and may not be used commercially.

**The rule of movement.** The statue is frozen in every frame where someone in the story can see it. It walks when nobody does: behind the viewer's own closing eyelids, behind Nell's back, during Mr. Cole's sneeze, alone in its box, and in the dark when the light fails.

**The story.** Before the men come, three people watch the statue day and night, so one can blink while two stare, and nobody has ever slept a whole night. Two of them fall asleep and Mr. Cole sneezes. Men in white coats lock it in a box, and the whole town finally closes its eyes and sleeps for two days. But the men want to study it, and the town: every morning they pick three people. Test 1, three come back. Test 4, the twins blink together and one comes back. Test 9, the lights go off for one second and nobody does. Test 12 is Nell, her dad and Mrs. Cole, who was picked because she has a cold.

**Where it stops.** The door is locked, the light has blinked twice, and it is holding Nell from behind. Dad and Mrs. Cole are staring at it, but Dad's eyes are watering and Mrs. Cole is about to sneeze. "So please, keep looking. Don't blink." The viewer's eyes start to close, the lock turns, light falls in from the door, and somebody sneezes in the dark. Nell is alive. Whoever opened the door can save her.

Description text for the upload:

> Content relating to the SCP Foundation is licensed under Creative Commons Attribution-ShareAlike 3.0 and all concepts originate from https://scpwiki.com and its authors. Based on "SCP-173" by Moto42 (https://scpwiki.com/scp-173). This video, being derived from this content, is hereby also released under Creative Commons Attribution-ShareAlike 3.0 (https://creativecommons.org/licenses/by-sa/3.0/).
>
> Movement: the 100STYLE dataset by Ian Mason (https://www.ianxmason.com/100style/, CC BY 4.0), adapted. Some of the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## Making one

Add the script to `episodes.json` (`"series": "scp"`, with `hold` seconds after each line, `card` for the end card), write the scenes in `src/scp<number>.js` using the shared kit in `src/scp.js`, and build it like any other episode (see `README.md`).
