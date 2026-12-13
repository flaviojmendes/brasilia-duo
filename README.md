# Brasília Duo

A third-person 3D game for keyboard and touch, built with Three.js. Explore Brasília on Ane’s red tricycle and send José’s blue axolotl across ponds. Each course has its own best time, stored in the browser.

## Stages

| Course | Rider or explorer | Objective |
| --- | --- | --- |
| Esplanada Sprint | Ane | Boost through four gates in order |
| Garden Rescue | José | Send the axolotl to collect three stars |
| Ipê Slalom | Ane | Steer around ponds and boost through five gates |
| Lily Lagoon | José | Get within range of four drifting stars |
| Sunset Relay | Ane and José | Ride through three gates, then rescue two stars |

Cross the checkered arch once every objective is complete. A gold marker shows the next objective. You can cross a missed gate from either direction while boosting.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move | WASD or arrows | Left joystick |
| Boost or send axolotl | Space | Boost or Send |
| Look around | Drag or use Q and E | Drag the scenery |
| Aim camera at objective | C | ◎ |
| Pause | Escape | Ⅱ |

## Run and test

Serve the project directory with `python -m http.server 8000` and open [the game](http://localhost:8000) in a browser with WebGL 2. The previous side-scrolling game is available at [classic.html](classic.html).

Run `node tests/mission.mjs` with Node.js 22.12 or newer to simulate all five routes and verify ability requirements.

The 3D renderer uses a local ES module bundle of Three.js r180. See [the MIT license](src/vendor/three.LICENSE).

---

## Classic game

A mobile-friendly 2D HTML5 Canvas platformer where you choose between two young explorers — **The Little Girl** and **The Little Boy** (with his blue axolotl plush) — who stay together across five handcrafted Brasília, Brazil stages.

## Features
- **Always-Together Duo Gameplay:** Control either character while your partner smoothly follows, hops gaps & threats, helps press 2x Duo switches, and lets you bounce off their shoulders for a team boost. Switch control anytime (`Tab` / `E` or the touch `⇄` button).
- **Distinct Character Abilities:**
  - **The Little Girl:** *Red Tricycle Zoom* (`Shift` / `X` / `🚲`) and nimble jumps.
  - **The Little Boy:** *Axolotl Squad* (`Shift` / `X`) — summons a squad of helper axolotls that seek out and knock out enemies (+150 pts) and help grab blossoms, plus extra pushing power on stone blocks.
- **Brasília Threats, Friendly Capybaras & Checkpoints:**
  - Dodge or bounce atop patrolling **Quero-Quero** birds (`+150 pts`), leap over swirling **Redemoinho do Cerrado** dust devils, and time jumps past spiky **Pequi** pods.
  - Bounce off sleepy **Capybaras**, activate **Marco do Plano Piloto** checkpoints, and protect your 3 shared hearts (`❤❤❤`).
- **Time + Collections Scoring:** Earn points from Ipê blossoms (with streak combos), Watermelon & Sushi snacks, Quero-Quero bounces, speed bonuses against each stage's Par Time, and remaining hearts — with 1–3 star ratings & best records saved locally.
- **Five Brasília, Brazil Stages:**
  1. **Esplanada & Catedral** — Museu Nacional, Esplanada dos Ministérios, Athos Bulcão murals, and Catedral Metropolitana + Campanário.
  2. **Congresso Nacional** — Eixo Monumental ramps, sky-gondolas, 2x Duo switches, Praça dos Três Poderes & Bandeira Nacional.
  3. **Parque da Cidade & Torre de TV** — Purple Ipê Roxo trees, Foguetinho rocket playground, friendly capybaras, and Torre de TV.
  4. **SQS 308 & Igrejinha** — Superquadra 308 Sul pilotis & cobogó blocks leading to Igrejinha Nossa Senhora de Fátima.
  5. **Ponte JK & Lago Paranoá** — Sunset floating rafts, Ponte JK diagonal steel arches, pink Ipê Rosa trees, and Palácio da Alvorada.
