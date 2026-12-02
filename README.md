# Rust Circuit

[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/JACKETAGENT-ID/arcade-v2-zech/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/JACKETAGENT-ID/arcade-v2-zech/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

**Rust Circuit** is an original arena arcade game for the make.fun "Make the best arcade game" bounty. Pilot a scrap-bot in a rust-orange / teal circuit-board arena, blast waves of rogue drones, and manage your heat: dashing is fast and powerful, but every dash pours heat into your bot — overheat and you stall, sparking, while the drones close in. Coolant cells dropped by destroyed drones vent heat and keep the dash alive.

## How to play

- Survive escalating waves of drones. Clearing a wave pays a bonus and the next wave brings more drones and new patterns.
- **Scrappers** chase you. **Stingers** hold range and fire aimed orbs. **Spinners** zigzag-charge fast.
- Chain kills inside a few seconds to raise your combo multiplier — risk pays.
- Touching a drone or an enemy orb costs a life. You have 3 lives. When they are gone, the game is over and your final score is shown.

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move the bot |
| Mouse | Aim |
| Click / Space (hold) | Fire |
| Shift | Dash (adds heat) |
| Enter / Click | Start from the title screen |
| R | Instant restart |
| P | Pause |
| M | Mute |

## Scoring

- Scrapper +100, Stinger +150, Spinner +200, multiplied by your combo (up to x3.0)
- Wave clear +500, coolant pickup +25

## Running it

Static files only — serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No network requests, no build step.

## Entry layout

- `game/` — the game (`index.html` + `src/` modules, one clear job each)
- `screenshots/` — renders of the game in a browser (cover first)
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
