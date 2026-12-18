# MARIGOLD MARKET — 288 cards, 16 patrons, 48 charms, 16 market days

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/marigold-market-288/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/marigold-market-288/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A bright morning-market card duel. Sixteen patrons — spice queens, river
fishers, a chili baroness, the Market King — bid face-up at your three
stalls. **Every intent is visible**: read the bid, counter it lane by
lane, chain combos, and empty each purse before your hearts run out.

## The counting board (all honest, all from the code)

- **288 cards** — 4 suits told apart by shape *and* colour (Sun, River
  drop, Chili flame, Leaf) × ranks 1–12 × 6 finishes with real effects
  (Plain, Foil +2, Spiced burn, Dewy heal, Woven draw, Gilded coins);
  cost 0–3 coins, power printed big on every card
- **16 patrons** — each a big detailed portrait (own face, hat,
  accessory, shirt, expression), own purse and bid strength, one per day
- **48 charms** — 8 families × 6 tiers (power, coins, heal, trump,
  combo, discount, draw, shield), drafted 1-of-3 after each patron
- **16 market days** — trump suit rotates daily (+3), hearts carry over,
  progress and best score persist in `localStorage`

## How a duel works

1. The patron's bid card sits face-up in each of the 3 stalls, with the
   number to beat. Their hand backs and one revealed card sit above.
2. Play one card per stall from your 5-card hand (click, or keys 1–5
   then Q/W/E; Enter resolves). Coins limit what you can afford.
3. Cards combine four ways: **PAIR +4**, **RUN +6**, **CHAIN +6**
   (suits marching Sun→River→Chili→Leaf), **FLUSH-SUIT +8**.
4. Win lanes to drain the purse and earn coins; lose lanes and hearts
   bleed. Empty the purse to draft a charm and face the next patron;
   survive all 16 days to become Market Champion.

Cards deal, flip and snap with CSS transforms; a marigold confetti
flourish celebrates the win; optional WebAudio bleeps sit behind the
SOUND button (off by default).

## Structure

- `game/index.html` — stage + styles (static, zero network)
- `game/src/cards.js` — 288-card catalog, 16 patrons, 48 charms
- `game/src/duel.js` — pure duel logic (also runs the Node AI sim)
- `game/src/art.js` — vector suit shapes, patron portraits, cards
- `game/src/audio.js` — optional WebAudio sound
- `game/src/main.js` — UI: title, duel table, draft, win/loss
  (`?scene=duel|title|win|loss` stages deterministic screenshot states)
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/`, writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`
- `verify.mjs` — honest-count audit, 200-duel AI simulation, real-input
  test, and the 4 screenshots (1280×480)

Run locally: serve `game/` over http (ES modules), e.g.
`npx serve game`, or build the hand-in with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. Built for the make.fun best-card-game bounty.
