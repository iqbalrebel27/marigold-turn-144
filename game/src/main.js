// MARIGOLD MARKET — browser UI: title, duel table with giant patron,
// charm draft, win/loss. Scenes via ?scene=duel|title|win|loss are
// deterministic staged states of the real game (for screenshots).
import { SUITS, PATRONS, CHARMS, COUNTS, makeCard } from './cards.js';
import { newRun, patronOf, trumpOf, cardPower, playCard, resolveRound, pickCharm, comboOf } from './duel.js';
import { suitSvg, patronSvg, cardHtml, cardBackHtml, marigoldSvg } from './art.js';
import { toggleSound, soundOn, sfx } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let state = null, selected = -1, screen = 'title';

const save = JSON.parse(localStorage.getItem('marigold-market') || '{"best":0,"wins":0,"beaten":0}');
function persist() {
  save.best = Math.max(save.best, state ? state.score : 0);
  localStorage.setItem('marigold-market', JSON.stringify(save));
}

function stagedDuel() {
  const s = newRun(288);
  s.day = 9; s.hearts = 19; s.coins = 5; s.score = 1240; s.round = 3;
  s.trumpIdx = 0; s.purse = 41; // Madame Ani, purse partly emptied
  s.intent = [
    { suitIdx: 2, suit: 'chili', bid: 10, rank: 9, finishIdx: 2 },
    { suitIdx: 1, suit: 'river', bid: 12, rank: 11, finishIdx: 1 },
    { suitIdx: 3, suit: 'leaf', bid: 9, rank: 8, finishIdx: 4 },
  ];
  s.lanes = [makeCard(0, 9, 1), makeCard(0, 11, 0), makeCard(0, 7, 5)];
  s.hand = [makeCard(1, 12, 3), makeCard(2, 10, 2), makeCard(3, 8, 4),
            makeCard(0, 5, 1), makeCard(2, 3, 0)];
  s.charms = ['ember-2', 'banner-1', 'purse-3'];
  s.lastCombo = comboOf(s.lanes);
  s.log = 'FLUSH-SUIT +8 — press RESOLVE to sweep!';
  return s;
}

function hudHtml(s) {
  const trump = trumpOf(s);
  return `<div id="hud">
    <div class="hud-box"><small>DAY</small> ${s.day}/16</div>
    <div class="hud-box" style="color:#d63a2f">♥ ${s.hearts} <small>HEARTS</small></div>
    <div class="hud-box" style="color:#8a6a1c">● ${s.coins} <small>COINS</small></div>
    <div class="hud-box grow">TRUMP ${suitSvg(s.trumpIdx, 26)} ${trump.name.toUpperCase()} +3</div>
    <div class="hud-box"><small>SCORE</small> ${s.score}</div>
    <button id="sound-btn">${soundOn() ? 'SOUND ON' : 'SOUND OFF'}</button></div>`;
}

function oppRowHtml(s) {
  const p = patronOf(s);
  const revealed = makeCard(p.suit, 12, 5);
  const suit = SUITS[revealed.suitIdx];
  return `<div id="opp-row"><div class="who">${p.name.split(' ')[0].toUpperCase()}'S HAND<br>
      <span style="color:#8f1f16">intent face-up ↓</span></div>
    ${cardBackHtml('mini')}${cardBackHtml('mini')}${cardBackHtml('mini')}${cardBackHtml('mini')}
    <div class="mini"><div class="card flipped" style="--edge:#b8860b;--soft:${suit.soft};--suit:${suit.color};padding:3px">
      <div style="font-size:22px;font-weight:900;color:${suit.color};line-height:1">${revealed.rank}</div>
      <div style="text-align:center">${suitSvg(revealed.suitIdx, 30)}</div>
      <div style="font-size:10px;font-weight:900;text-align:center">REVEALED</div></div></div>
    <div style="font-size:16px;font-weight:800;color:#07545c">Deck ${s.deck.length} · Charms ${s.charms.length} · Round ${s.round}</div></div>`;
}

function lanesHtml(s) {
  return `<div id="lanes">${s.intent.map((intent, lane) => {
    const bidCard = makeCard(intent.suitIdx, intent.rank, intent.finishIdx);
    const mine = s.lanes[lane];
    return `<div class="lane ${mine ? '' : 'open'}" data-lane="${lane}">
      <div class="lane-tag">STALL ${lane + 1}</div>
      <div class="bid-wrap">${cardHtml(bidCard, { cls: 'flipped' })}
        <div class="bid-label">BID ${intent.bid} TO BEAT</div></div>
      <div class="vs">VS</div>
      ${mine ? cardHtml(mine, { cls: 'snapped', power: cardPower(s, mine),
          trump: mine.suitIdx === s.trumpIdx % 4 })
        : `<div class="slot">PLAY A<br>CARD<br>HERE</div>`}
    </div>`;
  }).join('')}</div>`;
}

function patronHtml(s) {
  const p = patronOf(s);
  const pct = Math.max(0, Math.round(100 * s.purse / p.purse));
  return `<aside id="patron">
    <div class="p-name">${p.name}</div><div class="p-title">${p.title} · Day ${s.day}</div>
    ${patronSvg(p, 196)}
    <div class="intent">INTENT: bids <b>${s.intent.map(i => i.bid).join(' · ')}</b><br>
      counter each stall to empty the purse!</div>
    <div class="purse-label">PURSE ${Math.max(0, s.purse)} / ${p.purse}</div>
    <div class="purse-bar"><div class="purse-fill" style="width:${pct}%"></div></div>
  </aside>`;
}

function renderDuel() {
  const s = state, combo = comboOf(s.lanes);
  app.innerHTML = `<div id="duel"><div id="table">
    ${hudHtml(s)}${oppRowHtml(s)}${lanesHtml(s)}
    ${combo.name ? `<div id="combo-banner">${combo.name} +${combo.bonus}!</div>` : ''}
    <div id="hand-row"><div id="hand">
      ${s.hand.map((card, i) => cardHtml(card, { handIdx: i,
        cls: 'dealt' + (i === selected ? ' selected' : '') +
             (card.cost > s.coins ? ' unaffordable' : ''),
        power: cardPower(s, card), trump: card.suitIdx === s.trumpIdx % 4 })
        .replace('class="card', `style="animation-delay:${i * 70}ms" class="card`)).join('')}
    </div><div id="actions"><div id="log">${s.log}</div>
      <button id="resolve-btn" style="font-size:19px">RESOLVE ▶</button>
      <button id="help-btn">HOW TO PLAY</button></div></div>
  </div>${patronHtml(s)}</div>`;
  app.querySelectorAll('#hand .card').forEach(el =>
    el.addEventListener('click', () => { selected = +el.dataset.hand; sfx.deal(); renderDuel(); }));
  app.querySelectorAll('.lane').forEach(el =>
    el.addEventListener('click', () => tryPlay(+el.dataset.lane)));
  document.getElementById('resolve-btn').addEventListener('click', doResolve);
  document.getElementById('sound-btn').addEventListener('click', () => { toggleSound(); renderDuel(); });
  document.getElementById('help-btn').addEventListener('click', () => { screen = 'title'; render(); });
}

function tryPlay(lane) {
  if (selected < 0) { state.log = 'Pick a card from your hand first (click or keys 1–5).'; renderDuel(); return; }
  if (playCard(state, selected, lane)) { sfx.play(); selected = -1; }
  renderDuel();
}
function doResolve() {
  const before = state.phase;
  resolveRound(state); selected = -1; persist();
  if (state.phase === 'win') { save.wins++; save.beaten += state.patronsBeaten; persist(); sfx.win(); }
  else if (state.phase === 'loss') sfx.lose(); else sfx.coin();
  screen = state.phase === 'duel' ? 'duel' : state.phase;
  render();
}

function countBoard() {
  return `<div class="count-board">
    <div class="count"><b>${COUNTS.cards}</b><span>CARDS</span></div>
    <div class="count"><b>${COUNTS.patrons}</b><span>PATRONS</span></div>
    <div class="count"><b>${COUNTS.charms}</b><span>CHARMS</span></div>
    <div class="count"><b>${COUNTS.days}</b><span>MARKET DAYS</span></div></div>`;
}

function renderTitle() {
  const fan = [makeCard(0, 12, 5), makeCard(1, 10, 3), makeCard(2, 11, 2), makeCard(3, 9, 4)];
  app.innerHTML = `<div class="screen">
    <h1 class="title">MARIGOLD MARKET</h1>
    <div class="subtitle">Out-bid 16 patrons at the morning market — every intent is face-up, every counter is yours.</div>
    ${countBoard()}
    <div class="parade">${[0, 8, 13, 15].map(i =>
      `<div style="text-align:center">${patronSvg(PATRONS[i], 86)}
       <div style="font-weight:900;font-size:14px">${PATRONS[i].name}</div></div>`).join('')}
      <div class="fan">${fan.map((c, i) => cardHtml(c, {})
        .replace('class="card', `style="transform:rotate(${(i - 1.5) * 7}deg)" class="card`)).join('')}</div>
    </div>
    <div class="howto">Play 1 card per stall to beat the bid · PAIR +4 · RUN +6 · CHAIN +6 · FLUSH-SUIT +8 ·
      trump suit +3 · draft a charm after each patron${save.best ? ` · Best score ${save.best}` : ''}</div>
    <button class="big-btn" id="play-btn">▶ OPEN THE MARKET</button></div>`;
  document.getElementById('play-btn').addEventListener('click', () => {
    state = newRun((Math.random() * 1e9) | 0); selected = -1; screen = 'duel'; sfx.deal(); render();
  });
}

function confettiHtml() {
  return Array.from({ length: 26 }, (_, i) =>
    `<div class="confetti" style="left:${(i * 97) % 1240}px;animation-duration:${2.6 + (i % 5) * 0.5}s;animation-delay:${(i % 7) * 0.35}s">${marigoldSvg(30 + (i % 3) * 12, i % 2 ? '#e8870c' : '#ffd75e')}</div>`).join('');
}

function renderEnd(win) {
  const s = state || stagedDuel();
  const p = win ? PATRONS[15] : PATRONS[14];
  app.innerHTML = `${win ? confettiHtml() : ''}<div class="screen">
    <div class="result-title" style="color:${win ? '#2e7d32' : '#8f1f16'}">
      ${win ? '🌼 MARKET CHAMPION!' : 'STALL CLOSED…'}</div>
    <div class="subtitle">${win
      ? 'All 16 patrons out-bid — the marigolds are yours!'
      : `${p.name} emptied your hearts on day ${s.day}. The market opens again tomorrow.`}</div>
    <div style="display:flex;gap:26px;align-items:center">${patronSvg(p, 150)}
      <div>${countBoard()}<div class="stats">
        <div class="count"><b>${s.score}</b><span>SCORE</span></div>
        <div class="count"><b>${s.patronsBeaten}/16</b><span>PATRONS BEATEN</span></div>
        <div class="count"><b>${s.combosMade}</b><span>COMBOS</span></div>
        <div class="count"><b>${Math.max(0, s.hearts)}</b><span>HEARTS LEFT</span></div>
      </div></div></div>
    <div style="display:flex;gap:22px;align-items:center;margin-top:12px">
      ${marigoldSvg(54)}${marigoldSvg(40, '#ffd75e')}
      <div class="fan">${(win ? [makeCard(0,12,5),makeCard(1,11,3),makeCard(2,10,2),makeCard(3,9,4)]
                              : [makeCard(2,12,5),makeCard(0,4,0),makeCard(1,3,0),makeCard(3,2,0)])
        .map((c,i)=>cardHtml(c,{}).replace('class="card',`style="transform:rotate(${(i-1.5)*7}deg)" class="card`)).join('')}</div>
      ${marigoldSvg(40, '#ffd75e')}${marigoldSvg(54)}</div>
    <button class="big-btn" id="again-btn">${win ? '▶ PLAY AGAIN' : '↻ TRY AGAIN'}</button></div>`;
  document.getElementById('again-btn').addEventListener('click', () => { screen = 'title'; render(); });
}

function renderDraft() {
  const s = state;
  app.innerHTML = `<div class="screen">
    <div class="result-title" style="color:#b85c00;font-size:48px">${patronOf(s).name} beaten!</div>
    <div class="subtitle">Draft 1 charm of 3 before day ${s.day + 1} — ${COUNTS.charms} charms in the market.</div>
    <div class="draft-cards">${s.draft.map(id => {
      const c = CHARMS.find(x => x.id === id);
      return `<div class="charm" data-charm="${id}">${suitSvg(
        { flame: 2, coin: 0, drop: 1, sun: 0, leaf: 3 }[c.icon] ?? 0, 64)}
        <b>${c.name}</b><p>${c.text}</p></div>`;
    }).join('')}</div>
    <div class="howto">Hearts ${s.hearts} · Score ${s.score} · Charms owned ${s.charms.length}</div></div>`;
  app.querySelectorAll('.charm').forEach(el => el.addEventListener('click', () => {
    pickCharm(state, el.dataset.charm); screen = 'duel'; sfx.win(); render();
  }));
}

function render() {
  if (screen === 'title') renderTitle();
  else if (screen === 'duel') renderDuel();
  else if (screen === 'draft') renderDraft();
  else if (screen === 'win') renderEnd(true);
  else if (screen === 'loss') renderEnd(false);
}

document.addEventListener('keydown', e => {
  if (screen !== 'duel' || !state) return;
  if (e.key >= '1' && e.key <= '7') { selected = Math.min(+e.key - 1, state.hand.length - 1); renderDuel(); }
  const lane = { q: 0, w: 1, e: 2 }[e.key.toLowerCase()];
  if (lane !== undefined) tryPlay(lane);
  if (e.key === 'Enter') doResolve();
});

// Deterministic staged scenes for screenshots; otherwise the title.
const scene = params.get('scene');
if (scene === 'duel') { state = stagedDuel(); screen = 'duel'; }
else if (scene === 'win') { state = stagedDuel(); state.day = 16; state.score = 10840;
  state.patronsBeaten = 16; state.combosMade = 23; state.hearts = 14; screen = 'win'; }
else if (scene === 'loss') { state = stagedDuel(); state.day = 13; state.score = 6420;
  state.patronsBeaten = 12; state.combosMade = 15; state.hearts = 0; screen = 'loss'; }
else screen = 'title';
render();

window.__game = { get state() { return state; }, get screen() { return screen; },
  counts: COUNTS, playCard, resolveRound, comboOf, stagedDuel };
