// Rust Circuit — entry point. One job: wire canvas, input, world and render into
// the game loop, plus the menu keys (Enter start, R restart, P pause, M mute).
// With ?shot=cover|gameover|action it freezes a deterministic scene for screenshots.

import { createInput } from './input.js';
import { createWorld, startGame, updateWorld } from './world.js';
import { render } from './render.js';
import { buildShotWorld } from './shots.js';
import { initAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = createInput(canvas);

const params = new URLSearchParams(location.search);
const shotKind = params.get('shot');
let world;
let frozen = false;
if (shotKind) {
  world = buildShotWorld(shotKind);
  frozen = true;
} else {
  world = createWorld();
}

let paused = false;
let last = performance.now();

function setStatus() {
  if (!statusEl) return;
  statusEl.textContent = world.state === 'playing'
    ? `Score ${world.score}, wave ${world.wave}, lives ${world.player.lives}`
    : world.state === 'gameover'
      ? `Game over. Final score ${world.score}, wave ${world.wave}. Press R to restart.`
      : 'Rust Circuit. Press Enter to start.';
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    if (input.wasPressed('Enter') && world.state === 'title') { initAudio(); startGame(world); }
    if (input.wasPressed('KeyR') && (world.state === 'gameover' || world.state === 'playing')) { initAudio(); startGame(world); }
    if (input.wasPressed('KeyM')) toggleMute();
    if (input.wasPressed('KeyP') && world.state === 'playing') paused = !paused;
    if (input.mouseDown && world.state === 'title') { initAudio(); startGame(world); }
    if (!paused) updateWorld(world, input, dt);
    input.clearPressed();
  }
  render(ctx, world);
  setStatus();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
