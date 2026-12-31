# House & Hammer

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/lilogooddd-arch/curling-game/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/lilogooddd-arch/curling-game/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Top-down curling in the browser: call the shot, set the weight, sweep it home.
A complete match against an AI skip (club / pro / champion) or a friend on the
same sheet — real curl from handle rotation, elastic takeouts, guards, freezes,
hog-line rule, hammer rotation, blank ends and an extra end when tied.

New in this revision: a fully clickable/tappable menu with a 2-end quick match,
a three-step first-throw tutorial, a weight bar with named guard/draw/takeout
zones and a ghost stone showing where the shot rests, sweepers who run with
every stone, shot feedback (SHOT STONE! / TAKEOUT! / HOGGED!) with confetti and
crowd sound, and a faster sheet so a draw takes about five seconds.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
npx serve game
```

- Click a menu row to start (quick match = 2 ends); mouse aims the broom
- Hold mouse / SPACE to charge weight (about 40% is draw weight), release to deliver
- A / D set the turn (in-turn / out-turn curl), Q / E nudge the line
- Hold the mouse while your stone runs to sweep: farther and straighter,
  with a polished brush trail behind the brushes
- F fast-forward, M mute, ESC menu

## Layout

- `game/src/config.js` — sheet geometry and tuning
- `game/src/physics.js` — friction, curl, collisions, sweeping, shot prediction
- `game/src/rules.js` — ends, hammer, scoring
- `game/src/ai.js` — the AI skip reads the house and calls its shot
- `game/src/render.js` — pebbled ice, house, stones, brush trails, HUD
- `game/src/audio.js` — synthesised rink sounds, no audio files
- `game/src/main.js` — match flow and input
- `main.ts` — hands `game/` + `screenshots/` to `/output` with the dossier

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
