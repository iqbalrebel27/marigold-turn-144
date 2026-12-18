// MARIGOLD TURN — duel logic (pure, no DOM). Imported by the browser
// UI and by the Node simulation that plays 200 full AI duels.
import { CATALOG, PATRONS, CHARMS, SUITS, DAYS, LANES, HAND_SIZE, START_HEARTS } from './cards.js';

// Deterministic RNG so screenshots and simulations reproduce exactly.
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle(arr, rand) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function charmTotals(owned) {
  const t = { power: 0, coins: 0, heal: 0, trump: 0, combo: 0, discount: 0, draw: 0, shield: 0 };
  for (const id of owned) {
    const c = CHARMS.find(x => x.id === id);
    if (c) t[c.key] += c.value;
  }
  return t;
}

// Combo across the cards played this round — four different ways to
// combine: pair (same rank), run (consecutive ranks), flush (one suit),
// chain (suits marching Sun -> River -> Chili -> Leaf in market order).
export function comboOf(cards) {
  const played = cards.filter(Boolean);
  if (played.length < 2) return { name: '', bonus: 0 };
  const ranks = played.map(c => c.rank).sort((x, y) => x - y);
  const suits = played.map(c => c.suitIdx);
  let best = { name: '', bonus: 0 };
  const consider = (name, bonus) => { if (bonus > best.bonus) best = { name, bonus }; };
  if (new Set(ranks).size < ranks.length) consider('PAIR', 4);
  if (played.length === 3 && ranks[1] === ranks[0] + 1 && ranks[2] === ranks[1] + 1)
    consider('RUN', 6);
  if (played.length === 3 && new Set(suits).size === 1) consider('FLUSH-SUIT', 8);
  const s = suits.slice().sort((x, y) => x - y);
  if (played.length === 3 && s[1] === s[0] + 1 && s[2] === s[1] + 1)
    consider('CHAIN', 6);
  if (played.length === 2 && suits[0] === suits[1]) consider('SUIT PAIR', 2);
  return best;
}

export function newRun(seed = 288) {
  const rand = rng(seed);
  const deck = shuffle(CATALOG, rand);
  const state = {
    seed, rand, day: 1, hearts: START_HEARTS, coins: 6, score: 0,
    deck, discard: [], hand: [], lanes: [null, null, null],
    charms: [], phase: 'duel', round: 1, log: 'Market opens!',
    lastCombo: { name: '', bonus: 0 }, patronsBeaten: 0, combosMade: 0,
    trumpIdx: 0, intent: [], purse: PATRONS[0].purse, draft: [],
    spins: 0, spinUsed: false,
  };
  startDay(state);
  return state;
}

export function patronOf(state) { return PATRONS[Math.min(state.day - 1, PATRONS.length - 1)]; }
export function trumpOf(state) { return SUITS[state.trumpIdx % SUITS.length]; }

function draw(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.deck.length) { state.deck = shuffle(state.discard, state.rand); state.discard = []; }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}

export function startDay(state) {
  const p = patronOf(state);
  state.purse = p.purse;
  state.trumpIdx = (state.day - 1) % SUITS.length; // turntable starts turned
  state.spins = state.day - 1;
  const t = charmTotals(state.charms);
  state.hearts = Math.min(START_HEARTS + 12, state.hearts + t.heal);
  state.hand = [];
  draw(state, HAND_SIZE + Math.min(2, t.draw));
  newRound(state);
  state.log = `Day ${state.day}: ${p.name} bids at your stall!`;
}

export function newRound(state) {
  const p = patronOf(state);
  state.lanes = [null, null, null];
  state.spinUsed = false;
  state.coins = 6 + Math.floor(state.day / 4);
  // Face-up intent: the patron's bid card in every lane is visible, so
  // the player plans a counter instead of guessing.
  state.intent = [];
  for (let lane = 0; lane < LANES; lane++) {
    const suitIdx = (p.suit + lane + state.round) % SUITS.length;
    const bid = Math.max(3, Math.round(p.bid * 0.54) + Math.floor(state.rand() * 5) - 2 + lane);
    const rank = Math.min(12, Math.max(1, bid - 2));
    state.intent.push({ suitIdx, suit: SUITS[suitIdx].id, bid, rank,
      finishIdx: Math.floor(state.rand() * 3) });
  }
  while (state.hand.length < HAND_SIZE) draw(state, 1);
}

export function cardPower(state, card) {
  const t = charmTotals(state.charms);
  let p = card.power + t.power;
  if (card.suitIdx === state.trumpIdx % SUITS.length) p += 3 + t.trump;
  return p;
}

// THE TURN: once per round, for 1 coin, spin the stall turntable —
// the patron's three bids rotate one stall clockwise and the trump
// suit turns with the table. Cards already played stay put, so a
// spin re-matches every lane: the signature decision of the game.
export function spinTurntable(state) {
  if (state.phase !== 'duel' || state.spinUsed || state.coins < 1) return false;
  state.coins -= 1;
  state.spinUsed = true;
  state.spins++;
  state.intent = [state.intent[2], state.intent[0], state.intent[1]];
  state.trumpIdx = (state.trumpIdx + 1) % SUITS.length;
  state.log = `The stall SPINS! Bids rotate, trump turns to ${SUITS[state.trumpIdx].name}.`;
  return true;
}

export function playCard(state, handIdx, lane) {
  if (state.phase !== 'duel' || state.lanes[lane]) return false;
  const card = state.hand[handIdx];
  if (!card) return false;
  const t = charmTotals(state.charms);
  const cost = Math.max(0, card.cost - (state.lanes.every(x => !x) ? t.discount : 0));
  if (cost > state.coins) { state.log = 'Not enough coins for that card!'; return false; }
  state.coins -= cost;
  state.hand.splice(handIdx, 1);
  state.lanes[lane] = card;
  state.lastCombo = comboOf(state.lanes);
  state.log = `${card.name} to lane ${lane + 1}` +
    (state.lastCombo.name ? ` — ${state.lastCombo.name} +${state.lastCombo.bonus}!` : '.');
  return true;
}

export function resolveRound(state) {
  if (state.phase !== 'duel') return null;
  const t = charmTotals(state.charms);
  const combo = comboOf(state.lanes);
  if (combo.name) state.combosMade++;
  const comboBonus = combo.bonus ? combo.bonus + t.combo : 0;
  let won = 0, damage = 0, earned = 0;
  const results = [];
  for (let lane = 0; lane < LANES; lane++) {
    const card = state.lanes[lane];
    const bid = state.intent[lane].bid;
    const power = card ? cardPower(state, card) + Math.floor(comboBonus / LANES) : 0;
    if (card && power >= bid) {
      won++; earned += 4 + t.coins + (card.finish === 'gilded' ? 3 : 0);
      results.push({ lane, win: true, power, bid });
    } else {
      damage += Math.min(6, bid - power);
      results.push({ lane, win: false, power, bid });
    }
    if (card) state.discard.push(card);
  }
  const purseHit = won * 8 + comboBonus;
  state.purse -= purseHit;
  state.score += earned * 10 + purseHit;
  state.coins += earned;
  damage = Math.max(0, damage - t.shield);
  state.hearts -= damage;
  state.log = `Won ${won}/3 lanes, +${earned} coins` +
    (combo.name ? `, ${combo.name} +${comboBonus}` : '') +
    (damage ? `, lost ${damage} hearts.` : ', no hearts lost!');
  state.lanes = [null, null, null];
  if (state.hearts <= 0) { state.phase = 'loss'; return results; }
  if (state.purse <= 0) {
    state.patronsBeaten++;
    if (state.day >= DAYS) { state.phase = 'win'; return results; }
    state.phase = 'draft';
    const pool = shuffle(CHARMS.filter(c => !state.charms.includes(c.id)), state.rand);
    state.draft = pool.slice(0, 3).map(c => c.id);
    return results;
  }
  state.round++;
  newRound(state);
  return results;
}

export function pickCharm(state, charmId) {
  if (state.phase !== 'draft' || !state.draft.includes(charmId)) return false;
  state.charms.push(charmId);
  state.day++;
  state.phase = 'duel';
  state.round = 1;
  startDay(state);
  return true;
}

// Greedy AI player: counter each visible bid with the cheapest card
// that beats it (preferring trump and combo suits), then resolve.
function winnable(state) {
  const powers = state.hand.map(c => cardPower(state, c)).sort((a, b) => b - a);
  return state.intent.filter((it, i) => powers[i] >= it.bid).length;
}
export function aiTakeRound(state) {
  if (state.coins >= 2) {
    const before = winnable(state);
    const savedIntent = state.intent, savedTrump = state.trumpIdx;
    state.intent = [state.intent[2], state.intent[0], state.intent[1]];
    state.trumpIdx = (state.trumpIdx + 1) % SUITS.length;
    if (winnable(state) > before) {
      state.intent = savedIntent; state.trumpIdx = savedTrump;
      spinTurntable(state);
    } else { state.intent = savedIntent; state.trumpIdx = savedTrump; }
  }
  for (let lane = 0; lane < LANES; lane++) {
    const bid = state.intent[lane].bid;
    let bestIdx = -1, bestScore = -1e9;
    state.hand.forEach((card, i) => {
      if (card.cost > state.coins) return;
      const p = cardPower(state, card);
      const beats = p >= bid ? 100 : 0;
      const s = beats - Math.abs(p - bid) * 3 - card.cost * 2 +
        (state.lanes.some(c => c && c.suitIdx === card.suitIdx) ? 4 : 0);
      if (s > bestScore) { bestScore = s; bestIdx = i; }
    });
    if (bestIdx >= 0) playCard(state, bestIdx, lane);
  }
  return resolveRound(state);
}

export function simulateDuel(seed) {
  const state = newRun(seed);
  let guard = 0;
  while (state.phase === 'duel' || state.phase === 'draft') {
    if (++guard > 400) break;
    if (state.phase === 'draft') pickCharm(state, state.draft[0]);
    else aiTakeRound(state);
  }
  return { phase: state.phase, day: state.day, score: state.score,
    hearts: state.hearts, patronsBeaten: state.patronsBeaten,
    combosMade: state.combosMade, rounds: guard };
}
