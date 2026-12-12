// WebAudio synth: bell tolls, hits, splashes. No audio files.
let ctx = null, muted = false;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function tone(freq, dur, gain, type = 'sine', slideTo = null, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, gain, freq, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay, len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
// A real bell: inharmonic partials with long decay. Pitch rises with the Tide.
export function toll(tide = 0, big = false) {
  const base = (big ? 196 : 262) * Math.pow(2, tide / 24);
  [[1, .20], [2.02, .13], [2.74, .09], [3.76, .06], [5.4, .03]].forEach(([m, g]) =>
    tone(base * m, big ? 2.6 : 1.5, g * (big ? 1.5 : 1)));
  noise(0.08, 0.05, 2400);
}
export function hit() { noise(0.16, 0.22, 700); tone(110, 0.18, 0.16, 'triangle', 55); }
export function hurt() { noise(0.2, 0.2, 420); tone(160, 0.3, 0.18, 'sawtooth', 70); }
export function blockSfx() { tone(520, 0.22, 0.1, 'triangle'); tone(780, 0.3, 0.07, 'sine', null, 0.03); }
export function surge() { toll(10, true); noise(0.9, 0.16, 500); noise(0.7, 0.1, 1100, 0.15); }
export function pickup() { tone(880, 0.18, 0.1); tone(1318, 0.3, 0.1, 'sine', null, 0.09); }
export function coin() { tone(1568, 0.12, 0.09, 'square'); tone(2093, 0.24, 0.08, 'square', null, 0.07); }
export function drawSfx() { noise(0.09, 0.05, 3000); }
export function death() { toll(0, true); tone(392, 1.6, 0.12, 'sine', 98, 0.2); }
export function victory() { [0, 4, 7, 12].forEach((s, i) => tone(392 * Math.pow(2, s / 12), 1.1, 0.13, 'sine', null, i * 0.17)); toll(6, true); }
