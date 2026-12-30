# In This Town: SCP

Every episode is one SCP, one town and one strange rule, and stands on its own.

**The idea.** Turn the SCP's containment rule into a law everyone in town has to live with. The people treat it as normal, which makes it both funny and creepy.

**Narrator.** Someone who lives there, in the first person and simple words. Each town gets a new narrator and a new designed voice.

**Structure (60 to 90 seconds).**
1. 0 to 5 seconds: "In this town..." plus the rule, with the SCP on screen.
2. Two or three quick, absurd examples of how people live with it.
3. Someone breaks the rule, and we see what happens.
4. The narrator finds out something worse, taken from the real article.
5. A last line that twists the first one, then a cut to black with the SCP number.

**Look and sound.** The same toy-style characters, dark lighting, expressive voices and one-word captions. Funny music for the jokes, dread or silence for the rest.

**Accuracy.** The SCP's powers and rules come from its official page; the town and its people are ours. Violence is implied, never shown.

**The link between episodes.** Normal towns, with the Foundation only hinted at: the same man in round glasses and a white coat turns up in every one, sometimes only in the background. Nobody ever says "Foundation".

**Licence.** SCP articles are CC BY-SA 3.0. Every video must credit the wiki and the article's author, and is itself released under CC BY-SA 3.0. The credit goes on the end card and in the video description. Check each article's licence box for pictures with other terms, and always design our own version of the creature. Skip SCPs built around sexual content or child abuse.

## Episodes

| SCP | In this town... | Article author | Video |
|---|---|---|---|
| 173 | we're not allowed to blink at the same time | Moto42 | `out/scp-173-not-allowed-to-blink.mp4` |

### SCP-173: what comes from the article

Concrete, rebar and spray paint, origin unknown; cannot move while watched; attacks the neck; at least three people go in, two keep watching, the door is locked behind them; blinks are called out loud; scraping is heard when nobody is inside and any change in it must be reported; something reddish brown on the floor that has to be cleaned. The town of Stillwater, Nell and her family, and Mr. and Mrs. Cole are ours. The statue is our own design: the sculpture once pictured on the wiki belongs to its artist and may not be used commercially.

Description text for the upload:

> Content relating to the SCP Foundation is licensed under Creative Commons Attribution-ShareAlike 3.0 and all concepts originate from https://scpwiki.com and its authors. Based on "SCP-173" by Moto42 (https://scpwiki.com/scp-173). This video, being derived from this content, is hereby also released under Creative Commons Attribution-ShareAlike 3.0 (https://creativecommons.org/licenses/by-sa/3.0/).

## Making one

Add the script to `episodes.json` (`"series": "scp"`, with `hold` seconds after each line, `card` for the end card), write the scenes in `src/scp<number>.js` using the shared kit in `src/scp.js`, and build it like any other episode (see `README.md`).
