# 🔔 BELLFALL — The Deck That Tolls the Tide

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jewellrydev/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jewellrydev/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder in a drowned cathedral. You are the last
**bell-keeper**: climb **15 flooded floors**, build a deck of hymns, and silence
the Drowned Abbot before the water takes you too.

## The signature mechanic — THE TIDE

Every card you play **tolls the great bell** (you can hear it — the pitch rises
as the water does) and raises the **Tide meter**. At **10**, the flood
**surges**: heavy damage to every enemy and Block for you — but the drowned
grow stronger with every surge. Time your tolling, or drown by your own music.

## Features

- **40 cards** (Attacks / Skills / Powers, Common–Rare, all upgradeable), 10-card starter deck
- **16 drowned souls**: 12 enemy types, 3 elites (relic rewards), and a 2-phase boss, the Drowned Abbot
- **14 relics**, 6 potion types (3 slots), gold economy
- **Branching 15-floor map**: battles, elites, rest sites (heal or upgrade), a shop
  (buy cards/relic/potion, remove a card), treasure vault, and **8 random events** with real choices
- Full combat: 3 Energy, draw 5, Block, Strength / Vulnerable / Weak / **Brine** (corrosion),
  enemy **intents**, draw/discard pile viewers, deck viewer
- 3 difficulties, seeded runs (seed shown on the title screen), win/death screens with run stats and score
- Painted-feel inline-SVG art throughout: stained-glass rose window, god rays, floodwater,
  hand-drawn fighters and ornate fanned cards — zero external assets, works fully offline
- WebAudio synth sound: inharmonic bell partials on every card, surge waves, hits, coins (mutable)

## How to play

1. Pick a difficulty and **Begin the Climb**. Choose a glowing node on the map.
2. In combat, click a card to play it; attack cards then ask you to click a target.
   Watch the **intent badge** above each enemy and your **Tide meter**.
3. Win fights to draft 1 of 3 cards (or skip). Spend gold, rest, gamble on events.
4. Reach floor 15 and face the Abbot. Death is permanent; the next keeper tolls wiser.

**Controls:** mouse, or keys **1–9** play cards, **E**/Space ends the turn,
**M** shows the map, **Esc** closes panels.

## Run it

```bash
node serve.ts        # then open http://localhost:8080
```

Plain static files (`game/index.html` + ES modules in `game/src/`), no build
step, no network. Screenshot staging: `?shot=start|combat|map|boss&seed=7`.
