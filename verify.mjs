// MARIGOLD TURN — verification: honest counts from code, 200-duel AI
// simulation, real-input gameplay, and the 4 staged screenshots.
// Run: node verify.mjs
import { statSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTS, CATALOG, PATRONS, CHARMS } from './game/src/cards.js';
import { simulateDuel, comboOf, newRun, spinTurntable } from './game/src/duel.js';
import { makeCard } from './game/src/cards.js';

const here = dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (name, ok, detail = '') => {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
  if (!ok) failures++;
};

// --- honest counts ---
check('144 cards = 4x12x3', COUNTS.cards === 144 && CATALOG.length === 144 &&
  new Set(CATALOG.map(c => c.id)).size === 144);
check('12 patrons distinct names', COUNTS.patrons === 12 &&
  new Set(PATRONS.map(p => p.name)).size === 12);
check('24 charms = 8x3', COUNTS.charms === 24 && CHARMS.length === 24 &&
  new Set(CHARMS.map(c => c.family)).size === 8);
check('12 days', COUNTS.days === 12);
check('combo pair/run/chain/flush', comboOf([makeCard(0,5,0),makeCard(0,5,0),makeCard(2,9,0)]).name === 'PAIR' &&
  comboOf([makeCard(0,5,0),makeCard(2,6,0),makeCard(3,7,0)]).name === 'RUN' &&
  comboOf([makeCard(0,5,0),makeCard(1,9,0),makeCard(2,3,0)]).name === 'CHAIN' &&
  comboOf([makeCard(0,5,0),makeCard(0,9,0),makeCard(0,3,0)]).name === 'FLUSH-SUIT');

// --- spin mechanic is real: bids rotate, trump turns, once per round ---
{
  const st = newRun(42);
  const bidsBefore = st.intent.map(i => i.bid).join(',');
  const trumpBefore = st.trumpIdx, coinsBefore = st.coins;
  const ok = spinTurntable(st);
  check('spin rotates bids + turns trump + costs 1 coin', ok &&
    st.intent.map(i => i.bid).join(',') !== bidsBefore &&
    st.trumpIdx === (trumpBefore + 1) % 4 && st.coins === coinsBefore - 1,
    `${bidsBefore} -> ${st.intent.map(i => i.bid).join(',')}, trump ${trumpBefore}->${st.trumpIdx}`);
  check('spin only once per round', spinTurntable(st) === false);
}

// --- 200 AI duels finish ---
let wins = 0, losses = 0, unfinished = 0, totalScore = 0;
for (let i = 0; i < 200; i++) {
  const r = simulateDuel(1000 + i * 37);
  if (r.phase === 'win') wins++; else if (r.phase === 'loss') losses++; else unfinished++;
  totalScore += r.score;
}
check('200 AI duels finish', unfinished === 0, `wins ${wins} losses ${losses} avgScore ${Math.round(totalScore / 200)}`);

// --- browser: screenshots + real input ---
const puppeteer = (await import(
  '/home/hatch/workspace/learning/game-visual-test/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js'
)).default;
const EXE = '/home/hatch/.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome';
const browser = await puppeteer.launch({ executablePath: EXE, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 480 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const wait = ms => new Promise(r => setTimeout(r, ms));
// ES modules need http (file:// blocks them); serve game/ locally.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
const server = createServer((req, res) => {
  const path = join(here, 'game', req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!existsSync(path)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': path.endsWith('.js') ? 'text/javascript' : 'text/html' });
  res.end(readFileSync(path));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = q => `http://127.0.0.1:${server.address().port}/index.html` + q;
mkdirSync(join(here, 'screenshots'), { recursive: true });

const shots = [['duel', '1-cover-duel.jpg'], ['title', '2-title.jpg'],
               ['win', '3-win.jpg'], ['loss', '4-loss.jpg']];
for (const [scene, name] of shots) {
  await page.goto(url('?scene=' + scene), { waitUntil: 'load' });
  await wait(700);
  const path = join(here, 'screenshots', name);
  await page.screenshot({ path, type: 'jpeg', quality: 88 });
  const size = statSync(path).size;
  const info = await page.evaluate(() => ({
    screen: window.__game.screen,
    cards: document.querySelectorAll('.card').length,
    text: document.body.innerText.slice(0, 120).replace(/\n/g, ' | '),
  }));
  console.log(name, size + 'B', JSON.stringify(info));
  check('screenshot ' + name + ' <=256KiB', size <= 262144, size + 'B');
  check('scene ' + scene + ' rendered', info.screen === scene);
}

// real input: title -> play -> click card -> click lane -> keyboard -> resolve
await page.goto(url(''), { waitUntil: 'load' });
await wait(400);
await page.click('#play-btn'); await wait(300);
const spinBefore = await page.evaluate(() => window.__game.state.spins);
await page.click('#spin-btn'); await wait(300);
const spinAfter = await page.evaluate(() => window.__game.state.spins);
check('SPIN button turns the stall', spinAfter === spinBefore + 1, `${spinBefore} -> ${spinAfter}`);
const before = await page.evaluate(() => ({ screen: window.__game.screen,
  hand: window.__game.state.hand.length, lanes: window.__game.state.lanes.filter(Boolean).length }));
await page.click('#hand .card'); await wait(150);
await page.click('.lane[data-lane="0"]'); await wait(200);
await page.keyboard.press('1'); await wait(120);
await page.keyboard.press('w'); await wait(200);
const mid = await page.evaluate(() => ({ hand: window.__game.state.hand.length,
  lanes: window.__game.state.lanes.filter(Boolean).length, log: window.__game.state.log }));
await page.keyboard.press('Enter'); await wait(300);
const after = await page.evaluate(() => ({ screen: window.__game.screen,
  round: window.__game.state.round, hearts: window.__game.state.hearts,
  score: window.__game.state.score }));
console.log('input', JSON.stringify({ before, mid, after }));
check('click+keyboard play changes state', before.screen === 'duel' && mid.lanes >= 1 && mid.hand < before.hand);
check('resolve advances game', after.round >= 2 || after.screen !== 'duel');
check('zero console errors', errors.length === 0, errors.join('; '));

await browser.close();
server.close();
console.log(failures ? `${failures} FAILURES` : 'ALL CHECKS PASS');
process.exitCode = failures ? 1 : 0;
