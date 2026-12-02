// Rust Circuit — synthesized sound effects. One job: WebAudio beeps, no audio files.
// Every sound is a tiny oscillator envelope; nothing is loaded over the network.

let ctx = null;
let muted = false;

export function initAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  shoot() { tone(720, 0.07, 'square', 0.05, 320); },
  droneDown() { tone(220, 0.16, 'sawtooth', 0.09, 60); },
  playerHit() { tone(160, 0.3, 'sawtooth', 0.14, 40); },
  dash() { tone(300, 0.12, 'sine', 0.08, 900); },
  overheat() { tone(440, 0.4, 'square', 0.1, 110); },
  coolant() { tone(880, 0.12, 'sine', 0.09, 1320); },
  waveClear() { tone(523, 0.12, 'triangle', 0.1); setTimeout(() => tone(784, 0.18, 'triangle', 0.1), 120); },
  gameOver() { tone(392, 0.25, 'triangle', 0.12, 196); setTimeout(() => tone(196, 0.5, 'triangle', 0.12, 98), 240); },
};
