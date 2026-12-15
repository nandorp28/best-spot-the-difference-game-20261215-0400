// WebAudio synth: every sound is oscillators, no audio files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext(); if (!ac || muted) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

// A find rings a little gamelan-ish arpeggio that climbs with the streak.
export function playFindChime(streak) {
  const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
  [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, i * 0.07, 0.34, 'triangle', 0.15));
}
export function playMissThud() { tone(110, 0, 0.22, 'sine', 0.22); tone(82, 0.02, 0.26, 'sine', 0.18); }
export function playHintShimmer() { [880, 1174, 1568].forEach((f, i) => tone(f, i * 0.06, 0.3, 'sine', 0.09)); }
export function playClockTick() { tone(1320, 0, 0.06, 'square', 0.05); }
export function playWinFanfare() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
}
export function playLoseDim() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.22, 0.5, 'sine', 0.14)); }
export function playUiTap() { tone(740, 0, 0.09, 'triangle', 0.08); }
