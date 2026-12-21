[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mohamad824/best-escape-room-game-20261221-1600-v2/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mohamad824/best-escape-room-game-20261221-1600-v2/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Clockwork Theatre — One Last Curtain

A full-3D escape room game for the browser. Static files, no network, no
libraries: a hand-written WebGL renderer, canvas-painted textures and
synthesised WebAudio sound.

You are Milo Fen, night stagehand of the Aurelia Clockwork Theatre. The
mainspring has snapped, fire is taking the scenery loft, and the iron
curtain is falling. Prima donna Violetta Vane — dead fifty years — has left
notes where only a stagehand would look. Follow her cues and escape through
the fly tower before the final curtain.

## How to play

- **WASD** walk, **drag mouse / arrow keys** look, **Shift** hurry
- **Click glowing ◆ hotspots** (or press **E**) to read, take and use
- **Click two inventory items** to combine them (rope + hook + pulley)
- **H** hint (three tiers per objective), **J** journal of Violetta's notes
- 8:00 on the clock; wrong codes and wrong counterweights cost time

## The escape (one room, three locks, then the boss)

The stage shows all three locks in a single frame:

1. **Mask Lock** (west) — the poster clue is hidden in plain sight: her
   favourite seats *7 · 3 · 9*, and the Mask Key behind her smile.
2. **Keypad Lock** (south) — enter **7-3-9** to reach the orchestra pit:
   brass pulley, and a metronome still beating her tempo, **72**.
3. **Dial Safe** (east) — turn the dial to **72** for the winch crank and
   spotlight mirror.

Then: place the mirror, switch the spot on, align the beam at 45° to open
the iron curtain gate; in the fly tower attach the combined rigging, fit
the crank, and set the sandbag counterweights in bow order **II–IV–I–III**
while the curtain falls faster. Pull the lever and run.

Four connected 3D rooms (stage, props vault, orchestra pit, fly tower),
inventory with combining, journal, tiered hints, timer, locks counter,
objective tracker, win grade (S–D) and a lose ending.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node playtest.mjs      # headless logic playtest (win + lose paths)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build /output dossier
```

Deterministic screenshot scenes: `?shot=cover`, `?shot=pit`, `?shot=fly`,
`?shot=win`, `?shot=title`.

## Layout

- `game/index.html` — page, HUD (objective / timer / locks / inventory)
- `game/src/main-escape-game.js` — game loop, input, panels, shot scenes
- `game/src/world-four-rooms.js` — the four rooms, hotspots, collision
- `game/src/renderer-webgl-3d.js` — hand-written WebGL renderer
- `game/src/textures-painted-clues.js` — all textures painted on canvas
- `game/src/puzzles-locks-keypad-dial.js` — pure puzzle state machine
- `game/src/story-clockwork-theatre.js` — story, notes, hints, objectives
- `game/src/audio-clockwork.js` — synthesised sound
- `main.ts` + `vendor/makefun-game.ts` — make.fun entry packaging
