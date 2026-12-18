# MARIGOLD TURN — the market stall that spins: counter the patron's bid as the turntable turns your hand

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/marigold-turn-144/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/marigold-turn-144/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

One morning market, one spinning stall. Twelve patrons — Mama Sari the
Spice Queen, Madame Ani who dares you to spin, the Duchess, King
Marigold himself — bid face-up at your three stalls. **Once a round you
may SPIN the turntable**: the patron's bids rotate one stall clockwise
and the trump suit turns with the table, while cards you already played
stay put. Every spin re-matches every lane.

## The counting board (all honest, all from the code)

- **144 cards** — 4 suits told apart by shape *and* colour (Sun, River
  drop, Chili flame, Leaf) × ranks 1–12 × 3 finishes (Plain, Foil +2,
  Gilded +3 power and coins); cost 0–3, power printed big
- **12 patrons** — one hero portrait per day (own face, hat, accessory,
  expression and spoken dare), own purse and bid strength
- **24 charms** — 8 families × 3 tiers (power, coins, heal, trump,
  combo, discount, draw, shield), drafted 1-of-3 after each patron
- **12 market days** — 90-second round timer, hearts carry over,
  progress and best score persist in `localStorage`

## How a duel works

1. The patron's bid card sits face-up in each stall with the number to
   beat; their hand backs and one revealed card sit above, the great
   four-suit turntable wheel turning behind the lanes.
2. Play one card per stall from your 5-card hand (click, or keys 1–5
   then Q/W/E). **↻ SPIN (key S, 1 coin, once a round)** rotates the
   bids and turns trump — spin before playing to fix bad matchups, or
   after playing to swing a lane you are losing.
3. Cards combine four ways: **PAIR +4**, **RUN +6**, **CHAIN +6**
   (suits marching Sun→River→Chili→Leaf), **FLUSH-SUIT +8**; trump
   suit cards get +3.
4. Win lanes to drain the purse; lose lanes and hearts bleed. Empty
   the purse to draft a charm and face the next patron; survive all
   12 days to take King Marigold's crown.

Cards deal, flip and snap; the wheel physically rotates with a spring
transition; marigold confetti celebrates the win; optional WebAudio
bleeps sit behind the SOUND button (off by default).

## Structure

- `game/index.html` — stage + styles (static, zero network)
- `game/src/cards.js` — 144-card catalog, 12 patrons, 24 charms
- `game/src/duel.js` — pure duel logic incl. `spinTurntable`
  (also runs the Node AI simulation, which spins when it helps)
- `game/src/art.js` — suit shapes, patron portraits, turntable wheel,
  layered market backdrop, cards
- `game/src/audio.js` — optional WebAudio sound
- `game/src/main.js` — UI: title, duel table, draft, win/loss
  (`?scene=duel|title|win|loss` stages deterministic screenshot states)
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/`, writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`
- `verify.mjs` — honest-count audit, spin-mechanic test, 200-duel AI
  simulation, real-input test, and the 4 screenshots (1280×480)

Run locally: serve `game/` over http (ES modules), e.g. `npx serve game`,
or build the hand-in with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. Built for the make.fun best-card-game bounty.
