// MARIGOLD MARKET — card catalog, patrons, charms (pure data + builders).
// Honest counts, all derived here: 4 suits x 12 ranks x 6 finishes = 288
// cards, 16 patrons, 8 charm families x 6 tiers = 48 charms, 16 days.

export const SUITS = [
  { id: 'sun',   name: 'Sun',   shape: 'sun',   color: '#e8870c', soft: '#ffe3b3', dark: '#9a5600' },
  { id: 'river', name: 'River', shape: 'drop',  color: '#0e7c86', soft: '#c2eef2', dark: '#07545c' },
  { id: 'chili', name: 'Chili', shape: 'flame', color: '#d63a2f', soft: '#ffd2c9', dark: '#8f1f16' },
  { id: 'leaf',  name: 'Leaf',  shape: 'leaf',  color: '#3d8b37', soft: '#d3efc8', dark: '#22601e' },
];
export const RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const FINISHES = [
  { id: 'plain',  name: 'Plain',  power: 0, edge: '#c9b48a', ribbon: '#efe3c8', text: 'steady' },
  { id: 'foil',   name: 'Foil',   power: 2, edge: '#e8b400', ribbon: '#fff0b3', text: '+2 power' },
  { id: 'spiced', name: 'Spiced', power: 1, edge: '#d63a2f', ribbon: '#ffd2c9', text: 'burn +2 coins' },
  { id: 'dewy',   name: 'Dewy',   power: 1, edge: '#0e7c86', ribbon: '#c2eef2', text: 'heal 1 heart' },
  { id: 'woven',  name: 'Woven',  power: 1, edge: '#3d8b37', ribbon: '#d3efc8', text: 'draw +1 card' },
  { id: 'gilded', name: 'Gilded', power: 3, edge: '#b8860b', ribbon: '#ffe9a8', text: '+3 power, +3 coins' },
];

export function cardCost(rank) { return Math.floor((rank - 1) / 3); } // 0..3

export function makeCard(suitIdx, rank, finishIdx) {
  const suit = SUITS[suitIdx], finish = FINISHES[finishIdx];
  return {
    id: `${suit.id}-${rank}-${finish.id}`,
    suit: suit.id, suitIdx, rank, finish: finish.id, finishIdx,
    cost: cardCost(rank),
    power: rank + finish.power,
    name: `${finish.name} ${suit.name} ${rank}`,
  };
}

// The full 288-card catalog: every suit x rank x finish exactly once.
export const CATALOG = [];
for (let s = 0; s < SUITS.length; s++)
  for (const r of RANKS)
    for (let f = 0; f < FINISHES.length; f++)
      CATALOG.push(makeCard(s, r, f));

// 16 patrons: face, hat, accessory, shirt and expression all differ, so
// the big portrait panel reads as a different person every day.
export const PATRONS = [
  { name: 'Mama Sari',   title: 'Spice Queen',    skin: '#8a5a3b', hair: '#2b1a12', hat: 'scarf',    hatColor: '#d63a2f', shirt: '#e8870c', accent: '#fff3d6', expr: 'grin',    acc: 'earring', purse: 30, bid: 7,  suit: 2 },
  { name: 'Old Bimo',    title: 'River Fisher',   skin: '#a06a42', hair: '#d9d9d9', hat: 'straw',    hatColor: '#e8c766', shirt: '#0e7c86', accent: '#c2eef2', expr: 'smile',   acc: 'beard',   purse: 34, bid: 8,  suit: 1 },
  { name: 'Tante Lila',  title: 'Flower Auntie',  skin: '#c98a5e', hair: '#4a2410', hat: 'flowers',  hatColor: '#e85d9e', shirt: '#e85d9e', accent: '#ffe0ee', expr: 'wink',    acc: 'freckles',purse: 38, bid: 9,  suit: 0 },
  { name: 'Pak Darma',   title: 'Scale Keeper',   skin: '#7a4a2e', hair: '#1c1c1c', hat: 'cap',      hatColor: '#3d8b37', shirt: '#f2e3c2', accent: '#3d8b37', expr: 'stern',   acc: 'glasses', purse: 42, bid: 10, suit: 3 },
  { name: 'Nona Pipit',  title: 'Songbird Seller',skin: '#d9a06b', hair: '#20140c', hat: 'bun',      hatColor: '#0e7c86', shirt: '#7c4dbd', accent: '#e6dbff', expr: 'grin',    acc: 'earring', purse: 46, bid: 11, suit: 0 },
  { name: 'Captain Rudi',title: 'Harbor Trader',  skin: '#96603a', hair: '#333333', hat: 'captain',  hatColor: '#17456e', shirt: '#17456e', accent: '#ffd75e', expr: 'stern',   acc: 'mustache',purse: 50, bid: 12, suit: 1 },
  { name: 'Ibu Wulan',   title: 'Moon Baker',     skin: '#b57a4e', hair: '#3a2010', hat: 'bonnet',   hatColor: '#f2e3c2', shirt: '#d63a2f', accent: '#fff3d6', expr: 'smile',   acc: 'necklace',purse: 54, bid: 13, suit: 2 },
  { name: 'Joko Spark',  title: 'Lantern Kid',    skin: '#c98a5e', hair: '#141414', hat: 'bandana',  hatColor: '#e8870c', shirt: '#ffd75e', accent: '#d63a2f', expr: 'surprise',acc: 'freckles',purse: 58, bid: 14, suit: 0 },
  { name: 'Madame Ani',  title: 'Silk Merchant',  skin: '#a8744a', hair: '#241016', hat: 'turban',   hatColor: '#7c4dbd', shirt: '#5b2a86', accent: '#ffd75e', expr: 'wink',    acc: 'earring', purse: 64, bid: 15, suit: 3 },
  { name: 'Baba Chen',   title: 'Tea Master',     skin: '#d9a06b', hair: '#e8e8e8', hat: 'bun',      hatColor: '#3d8b37', shirt: '#2e6b4f', accent: '#d3efc8', expr: 'smile',   acc: 'beard',   purse: 70, bid: 16, suit: 3 },
  { name: 'Rosa Fuego',  title: 'Chili Baroness', skin: '#96603a', hair: '#5e1408', hat: 'flowers',  hatColor: '#d63a2f', shirt: '#8f1f16', accent: '#ffd75e', expr: 'grin',    acc: 'necklace',purse: 76, bid: 17, suit: 2 },
  { name: 'Professor Tio',title:'Clock Collector',skin: '#b57a4e', hair: '#666666', hat: 'fez',      hatColor: '#8f1f16', shirt: '#4a3b2a', accent: '#ffd75e', expr: 'stern',   acc: 'glasses', purse: 82, bid: 18, suit: 1 },
  { name: 'Sinta Dewi',  title: 'Rain Dancer',    skin: '#8a5a3b', hair: '#180c06', hat: 'scarf',    hatColor: '#0e7c86', shirt: '#0e7c86', accent: '#ffd75e', expr: 'wink',    acc: 'necklace',purse: 90, bid: 19, suit: 1 },
  { name: 'Grandpa Joko',title: 'Marigold Grower',skin: '#7a4a2e', hair: '#f0f0f0', hat: 'straw',    hatColor: '#e8870c', shirt: '#e8870c', accent: '#3d8b37', expr: 'grin',    acc: 'mustache',purse: 98, bid: 20, suit: 0 },
  { name: 'The Duchess', title: 'Gilded Buyer',   skin: '#d9a06b', hair: '#8a6a1c', hat: 'crown',    hatColor: '#ffd75e', shirt: '#7c1d4e', accent: '#ffd75e', expr: 'stern',   acc: 'earring', purse: 108,bid: 22, suit: 2 },
  { name: 'King Marigold',title:'Market King',   skin: '#96603a', hair: '#2b1a12', hat: 'crown',    hatColor: '#e8870c', shirt: '#b8860b', accent: '#d63a2f', expr: 'grin',    acc: 'beard',   purse: 120,bid: 24, suit: 0 },
];

// 48 charms = 8 families x 6 tiers; every tier is a real numeric effect
// read by duel.js (power / coins / heal / trump / combo / discount /
// draw / shield).
export const CHARM_FAMILIES = [
  { id: 'ember',  name: 'Ember Charm',  icon: 'flame', color: '#d63a2f', key: 'power',    unit: 'power every card' },
  { id: 'purse',  name: 'Coin Purse',   icon: 'coin',  color: '#b8860b', key: 'coins',    unit: 'coins per lane won' },
  { id: 'dew',    name: 'Dew Vial',     icon: 'drop',  color: '#0e7c86', key: 'heal',     unit: 'hearts per day' },
  { id: 'banner', name: 'Trump Banner', icon: 'sun',   color: '#e8870c', key: 'trump',    unit: 'extra trump power' },
  { id: 'ribbon', name: 'Combo Ribbon', icon: 'leaf',  color: '#3d8b37', key: 'combo',    unit: 'extra combo power' },
  { id: 'coupon', name: 'Market Coupon',icon: 'coin',  color: '#7c4dbd', key: 'discount', unit: 'coin discount / round' },
  { id: 'basket', name: 'Big Basket',   icon: 'leaf',  color: '#2e6b4f', key: 'draw',     unit: 'extra cards in hand' },
  { id: 'awning', name: 'Stall Awning', icon: 'sun',   color: '#17456e', key: 'shield',   unit: 'hearts shielded / round' },
];
export const CHARMS = [];
for (const fam of CHARM_FAMILIES)
  for (let tier = 1; tier <= 6; tier++)
    CHARMS.push({ id: `${fam.id}-${tier}`, family: fam.id, tier,
      name: `${fam.name} ${['I','II','III','IV','V','VI'][tier - 1]}`,
      icon: fam.icon, color: fam.color, key: fam.key,
      value: tier, text: `+${tier} ${fam.unit}` });

export const DAYS = 16;
export const LANES = 3;
export const HAND_SIZE = 5;
export const START_HEARTS = 24;

export const COUNTS = {
  cards: CATALOG.length, patrons: PATRONS.length,
  charms: CHARMS.length, days: DAYS,
  suits: SUITS.length, ranks: RANKS.length, finishes: FINISHES.length,
};
