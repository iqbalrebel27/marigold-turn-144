// MARIGOLD TURN — vector art: suit shapes, big patron portraits,
// playing cards. Every suit differs by SHAPE and colour, never text alone.
import { SUITS, FINISHES } from './cards.js';

export function suitSvg(suitIdx, size = 54) {
  const s = SUITS[suitIdx], c = s.color;
  const inner = {
    sun: `<circle cx="30" cy="30" r="13" fill="${c}"/><g stroke="${c}" stroke-width="5" stroke-linecap="round">${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<line x1="${30+17*Math.cos(a)}" y1="${30+17*Math.sin(a)}" x2="${30+25*Math.cos(a)}" y2="${30+25*Math.sin(a)}"/>`;}).join('')}</g><circle cx="25" cy="27" r="2.4" fill="#fff"/><circle cx="35" cy="27" r="2.4" fill="#fff"/><path d="M24 34 Q30 39 36 34" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    drop: `<path d="M30 4 C30 4 12 26 12 38 a18 15 0 0 0 36 0 C48 26 30 4 30 4Z" fill="${c}"/><ellipse cx="22" cy="36" rx="5" ry="8" fill="#ffffff" opacity=".45" transform="rotate(-18 22 36)"/><circle cx="25" cy="40" r="2.2" fill="#fff"/><circle cx="35" cy="40" r="2.2" fill="#fff"/><path d="M25 46 Q30 50 35 46" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    flame: `<path d="M32 3 C36 14 48 20 47 35 a17 16 0 0 1-34 0 C13 24 22 18 24 9 C27 14 29 15 30 15 C29 10 30 6 32 3Z" fill="${c}"/><path d="M30 24 C34 29 38 31 37 39 a7 7 0 0 1-14 0 C23 32 28 29 30 24Z" fill="#ffb03a"/><circle cx="26" cy="40" r="2" fill="#7a1408"/><circle cx="34" cy="40" r="2" fill="#7a1408"/>`,
    leaf: `<path d="M50 8 C28 10 12 24 11 46 C10 52 13 54 18 53 C38 50 50 32 50 8Z" fill="${c}"/><path d="M15 50 C24 34 36 22 47 13" stroke="#eaffdf" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M24 38 l9 1 M31 29 l9 0 M38 20 l7-1" stroke="#eaffdf" stroke-width="2.6" stroke-linecap="round"/>`,
  }[s.shape];
  return `<svg viewBox="0 0 60 60" width="${size}" height="${size}" aria-label="${s.name}">${inner}</svg>`;
}

export function marigoldSvg(size = 34, petal = '#e8870c') {
  const petals = Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5;
    return `<ellipse cx="${30 + 15 * Math.cos(a)}" cy="${30 + 15 * Math.sin(a)}" rx="11" ry="7" fill="${petal}" transform="rotate(${i * 36} ${30 + 15 * Math.cos(a)} ${30 + 15 * Math.sin(a)})"/>`;
  }).join('');
  return `<svg viewBox="0 0 60 60" width="${size}" height="${size}">${petals}<circle cx="30" cy="30" r="10" fill="#ffd75e"/><circle cx="30" cy="30" r="5" fill="#b8860b"/></svg>`;
}

function hatSvg(p) {
  const c = p.hatColor;
  switch (p.hat) {
    case 'straw': return `<ellipse cx="100" cy="52" rx="72" ry="17" fill="${c}"/><path d="M58 52 a42 34 0 0 1 84 0Z" fill="${c}"/><path d="M58 48 a42 34 0 0 1 84 0 l0 7 a42 10 0 0 1-84 0Z" fill="#d63a2f"/>`;
    case 'scarf': return `<path d="M48 78 a52 52 0 0 1 104 0 l-6 26 a52 30 0 0 0-92 0Z" fill="${c}"/><circle cx="66" cy="46" r="7" fill="#ffd75e"/><circle cx="100" cy="34" r="7" fill="#ffd75e"/><circle cx="134" cy="46" r="7" fill="#ffd75e"/><path d="M140 92 q18 26 8 52 l-20-6 q6-24 2-40Z" fill="${c}"/>`;
    case 'flowers': return `<path d="M50 66 a50 44 0 0 1 100 0 l0-14 a50 40 0 0 0-100 0Z" fill="${p.hair}"/>` +
      [58, 82, 106, 130, 146].map((x, i) => `<g transform="translate(${x} ${44 - (i % 2) * 10})"><circle r="9" fill="${i % 2 ? '#ffd75e' : c}"/><circle r="4" fill="#fff3d6"/></g>`).join('');
    case 'cap': return `<path d="M52 62 a48 40 0 0 1 96 0Z" fill="${c}"/><ellipse cx="100" cy="64" rx="66" ry="11" fill="${c}"/><circle cx="100" cy="26" r="8" fill="#ffd75e"/>`;
    case 'bun': return `<path d="M50 70 a50 46 0 0 1 100 0 l0-16 a50 42 0 0 0-100 0Z" fill="${p.hair}"/><circle cx="100" cy="16" r="17" fill="${p.hair}"/><circle cx="100" cy="16" r="7" fill="${c}"/>`;
    case 'captain': return `<path d="M50 60 a50 42 0 0 1 100 0Z" fill="${c}"/><rect x="46" y="56" width="108" height="15" rx="7" fill="#0e2c47"/><circle cx="100" cy="42" r="10" fill="#ffd75e"/><path d="M94 42 h12 M100 36 v12" stroke="#8a6a1c" stroke-width="3"/>`;
    case 'bonnet': return `<path d="M42 92 a58 58 0 0 1 116 0 l-14 4 a46 46 0 0 0-88 0Z" fill="${c}"/><circle cx="56" cy="58" r="8" fill="#e85d9e"/><circle cx="144" cy="58" r="8" fill="#e85d9e"/><path d="M64 118 q36 20 72 0 l-6 14 q-30 14-60 0Z" fill="${c}"/>`;
    case 'bandana': return `<path d="M48 68 a52 46 0 0 1 104 0Z" fill="${c}"/><circle cx="76" cy="44" r="6" fill="#fff"/><circle cx="108" cy="34" r="6" fill="#fff"/><circle cx="130" cy="52" r="6" fill="#fff"/><path d="M148 58 q22 4 20 22 q-14 2-24-8Z" fill="${c}"/>`;
    case 'turban': return `<ellipse cx="100" cy="48" rx="56" ry="34" fill="${c}"/><path d="M48 56 q52-30 104 0 q-52 16-104 0Z" fill="#000" opacity=".16"/><circle cx="100" cy="34" r="11" fill="#ffd75e"/><circle cx="100" cy="34" r="5" fill="#d63a2f"/>`;
    case 'fez': return `<path d="M66 58 L74 12 h52 l8 46Z" fill="${c}"/><path d="M126 12 q20 18 8 42" stroke="#ffd75e" stroke-width="5" fill="none"/><circle cx="134" cy="58" r="7" fill="#ffd75e"/>`;
    case 'crown': return `<path d="M54 58 L60 16 L84 40 L100 10 L116 40 L140 16 L146 58Z" fill="${c}" stroke="#b8860b" stroke-width="3"/><circle cx="100" cy="46" r="7" fill="#d63a2f"/><circle cx="72" cy="48" r="5" fill="#0e7c86"/><circle cx="128" cy="48" r="5" fill="#3d8b37"/>`;
    default: return '';
  }
}

function faceSvg(p) {
  const wink = p.expr === 'wink', stern = p.expr === 'stern';
  const eyes = wink
    ? `<circle cx="78" cy="92" r="5" fill="#241408"/><path d="M112 92 h20" stroke="#241408" stroke-width="4.4" stroke-linecap="round"/>`
    : `<circle cx="78" cy="92" r="5.4" fill="#241408"/><circle cx="122" cy="92" r="5.4" fill="#241408"/><circle cx="80" cy="90" r="1.8" fill="#fff"/><circle cx="124" cy="90" r="1.8" fill="#fff"/>`;
  const brows = stern
    ? `<path d="M64 78 l26 7 M136 78 l-26 7" stroke="#241408" stroke-width="5" stroke-linecap="round"/>`
    : `<path d="M64 76 q14-7 28 0 M108 76 q14-7 28 0" stroke="#241408" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  const mouth = {
    grin: `<path d="M76 118 q24 22 48 0 q-4 20-24 20 q-20 0-24-20Z" fill="#7a2a18"/><path d="M80 120 h40 q-2 8-20 8 q-18 0-20-8Z" fill="#fff"/>`,
    smile: `<path d="M78 118 q22 16 44 0" stroke="#7a2a18" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    wink: `<path d="M80 118 q22 14 42-2" stroke="#7a2a18" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    stern: `<path d="M82 124 h36" stroke="#7a2a18" stroke-width="5" stroke-linecap="round"/>`,
    surprise: `<ellipse cx="100" cy="122" rx="11" ry="14" fill="#7a2a18"/><ellipse cx="100" cy="128" rx="6" ry="5" fill="#e85d9e"/>`,
  }[p.expr];
  const acc = {
    glasses: `<g fill="none" stroke="#333" stroke-width="4"><circle cx="78" cy="92" r="17"/><circle cx="122" cy="92" r="17"/><path d="M95 92 h10"/></g>`,
    beard: `<path d="M58 104 q-4 52 42 58 q46-6 42-58 q-12 26-42 26 q-30 0-42-26Z" fill="${p.hair}"/>`,
    mustache: `<path d="M100 112 q-22-12-34 2 q16 12 34 2 q18 10 34-2 q-12-14-34-2Z" fill="${p.hair}"/>`,
    earring: `<circle cx="47" cy="112" r="8" fill="none" stroke="#ffd75e" stroke-width="4.4"/><circle cx="153" cy="112" r="8" fill="none" stroke="#ffd75e" stroke-width="4.4"/>`,
    freckles: `<g fill="#8a4a20">${[64,74,84,116,126,136].map(x=>`<circle cx="${x}" cy="108" r="2.2"/>`).join('')}</g>`,
    necklace: `<path d="M72 150 q28 22 56 0" stroke="#ffd75e" stroke-width="5" fill="none"/><circle cx="100" cy="166" r="8" fill="#d63a2f"/>`,
  }[p.acc] || '';
  return `${brows}${eyes}<path d="M100 96 q6 10-2 15" stroke="#00000033" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="62" cy="110" rx="10" ry="6" fill="#e85d9e" opacity=".4"/>
    <ellipse cx="138" cy="110" rx="10" ry="6" fill="#e85d9e" opacity=".4"/>${mouth}${acc}`;
}

// Big detailed portrait: arch backdrop, shoulders/shirt with pattern,
// neck, ears, face, hat. Fills its panel — the patron IS the opponent.
export function patronSvg(p, size = 230) {
  return `<svg viewBox="0 0 200 210" width="${size}" height="${size * 1.05}" role="img" aria-label="${p.name}">
    <path d="M14 210 V96 a86 86 0 0 1 172 0 V210Z" fill="${p.accent}"/>
    <circle cx="34" cy="52" r="12" fill="#ffd75e" opacity=".65"/><circle cx="168" cy="40" r="9" fill="#e8870c" opacity=".6"/>
    <path d="M28 210 q6-52 72-56 q66 4 72 56Z" fill="${p.shirt}"/>
    <path d="M28 210 q6-52 72-56 q66 4 72 56 l-16 0 q-8-38-56-40 q-48 2-56 40Z" fill="#000" opacity=".13"/>
    <path d="M78 156 l22 26 l22-26 l-10-4 h-24Z" fill="${p.accent}"/>
    <circle cx="100" cy="192" r="6" fill="#ffd75e"/>
    <rect x="86" y="128" width="28" height="30" rx="10" fill="${p.skin}"/>
    <circle cx="50" cy="98" r="11" fill="${p.skin}"/><circle cx="150" cy="98" r="11" fill="${p.skin}"/>
    <ellipse cx="100" cy="94" rx="52" ry="56" fill="${p.skin}"/>
    ${faceSvg(p)}${hatSvg(p)}</svg>`;
}

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suitIdx], finish = FINISHES[card.finishIdx];
  const power = opts.power ?? card.power;
  const trump = opts.trump ? '<div class="trump-tag">TRUMP +3</div>' : '';
  return `<div class="card ${opts.cls || ''}" data-hand="${opts.handIdx ?? ''}" data-lane="${opts.lane ?? ''}"
      style="--edge:${finish.edge};--soft:${suit.soft};--suit:${suit.color}" title="${card.name} — ${finish.text}">
    <div class="card-top"><span class="rank">${card.rank}</span>
      <span class="cost" title="cost">${card.cost}</span></div>
    <div class="card-suit">${suitSvg(card.suitIdx, opts.suitSize || 44)}</div>
    <div class="card-name">${suit.name}</div>
    <div class="card-foot"><span class="finish" style="background:${finish.ribbon}">${finish.name}</span>
      <span class="power">PWR ${power}</span></div>${trump}</div>`;
}

export function cardBackHtml(cls = '') {
  return `<div class="card back ${cls}"><div class="back-flower">${marigoldSvg(46)}</div>
    <div class="back-label">MARIGOLD</div></div>`;
}

// The stall turntable: a big four-suit wheel behind the lanes. It
// physically rotates (CSS transform from state.spins) when the player
// spins — trump suit and bid positions turn with it.
export function turntableSvg(size = 380) {
  const quad = SUITS.map((suit, i) => {
    const a0 = i * Math.PI / 2 - Math.PI / 4, a1 = a0 + Math.PI / 2;
    const x0 = 100 + 92 * Math.cos(a0), y0 = 100 + 92 * Math.sin(a0);
    const x1 = 100 + 92 * Math.cos(a1), y1 = 100 + 92 * Math.sin(a1);
    const mid = a0 + Math.PI / 4;
    const ix = 100 + 62 * Math.cos(mid), iy = 100 + 62 * Math.sin(mid);
    return `<path d="M100 100 L${x0} ${y0} A92 92 0 0 1 ${x1} ${y1} Z" fill="${suit.soft}" stroke="${suit.color}" stroke-width="3"/>
      <g transform="translate(${ix - 17} ${iy - 17}) scale(0.57)">${suitSvg(i, 60).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`;
  }).join('');
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}">${quad}
    <circle cx="100" cy="100" r="96" fill="none" stroke="#8a5a10" stroke-width="7"/>
    <circle cx="100" cy="100" r="24" fill="#fff3d6" stroke="#8a5a10" stroke-width="4"/>
    <text x="100" y="112" text-anchor="middle" font-size="30" font-weight="900" fill="#b85c00">↻</text></svg>`;
}

// Layered market backdrop: hanging lanterns, crates, flower pots.
export function marketBackdropSvg() {
  const lanterns = [70, 210, 350, 490, 630, 770, 890].map((x, i) =>
    `<line x1="${x}" y1="0" x2="${x}" y2="${26 + (i % 3) * 10}" stroke="#8a5a10" stroke-width="2.4"/>
     <ellipse cx="${x}" cy="${44 + (i % 3) * 10}" rx="17" ry="21" fill="${['#d63a2f','#e8870c','#0e7c86'][i % 3]}" opacity=".92"/>
     <ellipse cx="${x}" cy="${44 + (i % 3) * 10}" rx="8" ry="21" fill="#ffffff" opacity=".25"/>`).join('');
  const crates = [18, 120, 780, 872].map((x, i) =>
    `<rect x="${x}" y="392" width="86" height="58" rx="6" fill="${i % 2 ? '#b57a4e' : '#96603a'}"/>
     <path d="M${x} 412 h86 M${x} 432 h86" stroke="#6e4226" stroke-width="4"/>
     <circle cx="${x + 22}" cy="388" r="13" fill="#e8870c"/><circle cx="${x + 48}" cy="382" r="14" fill="#ffd75e"/>
     <circle cx="${x + 72}" cy="388" r="13" fill="#d63a2f"/>`).join('');
  return `<svg viewBox="0 0 960 480" width="960" height="480" preserveAspectRatio="none">${lanterns}${crates}</svg>`;
}
