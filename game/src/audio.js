// MARIGOLD MARKET — tiny WebAudio bleeps, off until the player opts in.
let ctx = null, enabled = false;
export function soundOn() { return enabled; }
export function toggleSound() {
  enabled = !enabled;
  if (enabled && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (enabled && ctx.state === 'suspended') ctx.resume();
  return enabled;
}
function tone(freq, dur = 0.09, type = 'triangle', when = 0) {
  if (!enabled || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.12, ctx.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
}
export const sfx = {
  deal: () => tone(520, 0.06, 'sine'),
  play: () => { tone(660, 0.07); tone(880, 0.08, 'sine', 0.05); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', i * 0.09)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.16, 'sine', i * 0.11)),
  coin: () => tone(1320, 0.07, 'square'),
};
