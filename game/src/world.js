// Rust Circuit — game state and rules. One job: own the state machine (title,
// playing, game over), waves, collisions, scoring with combo multiplier, coolant
// pickups, particles and floating score text. Rendering lives in render.js.

import { ARENA, PLAYER, SCORE, waveComposition } from './config.js';
import { createPlayer, updatePlayer, hurtPlayer } from './player.js';
import { spawnWaveDrones, updateDrone } from './drones.js';
import { sfx } from './audio.js';

export function createWorld() {
  return {
    state: 'title', // 'title' | 'playing' | 'gameover'
    player: createPlayer(),
    drones: [],
    bullets: [],       // player bolts
    enemyBullets: [],
    pickups: [],       // coolant cells
    particles: [],
    floaters: [],      // floating score text
    score: 0,
    wave: 0,
    combo: 1,
    comboTimer: 0,
    kills: 0,
    waveBanner: 0,
    shake: 0,
    time: 0,
    best: 0,
  };
}

export function startGame(w) {
  w.player = createPlayer();
  w.drones = []; w.bullets = []; w.enemyBullets = []; w.pickups = [];
  w.particles = []; w.floaters = [];
  w.score = 0; w.wave = 0; w.combo = 1; w.comboTimer = 0; w.kills = 0;
  w.state = 'playing';
  nextWave(w);
}

export function nextWave(w) {
  w.wave += 1;
  w.drones = spawnWaveDrones(w.wave, waveComposition(w.wave));
  w.waveBanner = 2.2;
  sfx.waveClear();
}

function burst(w, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.3 + Math.random() * 0.7);
    w.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, max: 0.9, color, size: 2 + Math.random() * 3 });
  }
}

function addFloater(w, x, y, text, color) {
  w.floaters.push({ x, y, text, color, life: 1.0 });
}

export function updateWorld(w, input, dt) {
  w.time += dt;
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 30);
  if (w.waveBanner > 0) w.waveBanner -= dt;
  if (w.comboTimer > 0) {
    w.comboTimer -= dt;
    if (w.comboTimer <= 0) w.combo = 1;
  }
  for (const p of w.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt; }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const f of w.floaters) { f.y -= 34 * dt; f.life -= dt; }
  w.floaters = w.floaters.filter((f) => f.life > 0);

  if (w.state !== 'playing') return;

  const p = w.player;
  const evt = updatePlayer(p, input, dt, (x, y, vx, vy) => {
    w.bullets.push({ x, y, vx, vy, life: 1.2 });
    sfx.shoot();
  });
  if (evt === 'dash') sfx.dash();
  if (evt === 'overheat') { sfx.overheat(); addFloater(w, p.x, p.y - 30, 'OVERHEAT!', '#ff4d3d'); w.shake = 8; }

  for (const d of w.drones) {
    updateDrone(d, p, dt, (x, y, vx, vy) => w.enemyBullets.push({ x, y, vx, vy, life: 4 }));
  }

  // Bullets move.
  for (const b of w.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
  w.bullets = w.bullets.filter((b) => b.life > 0 && b.x > ARENA.x && b.x < ARENA.x + ARENA.w && b.y > ARENA.y && b.y < ARENA.y + ARENA.h);
  for (const b of w.enemyBullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
  w.enemyBullets = w.enemyBullets.filter((b) => b.life > 0 && b.x > ARENA.x - 20 && b.x < ARENA.x + ARENA.w + 20 && b.y > ARENA.y - 20 && b.y < ARENA.y + ARENA.h);

  // Player bolts vs drones.
  for (const b of w.bullets) {
    for (const d of w.drones) {
      if (d.dead) continue;
      const dx = b.x - d.x, dy = b.y - d.y;
      if (dx * dx + dy * dy < (d.radius + 5) * (d.radius + 5)) {
        b.life = 0; d.hp -= PLAYER.bulletDamage; d.flash = 0.08;
        burst(w, b.x, b.y, '#2fd6c8', 4, 160);
        if (d.hp <= 0) killDrone(w, d);
        break;
      }
    }
  }
  w.bullets = w.bullets.filter((b) => b.life > 0);

  // Drones vs player: touching a drone costs a life — the death always has a reason.
  if (p.alive && p.invulnTimer <= 0) {
    for (const d of w.drones) {
      if (d.dead) continue;
      const dx = p.x - d.x, dy = p.y - d.y;
      if (dx * dx + dy * dy < (p.radius + d.radius - 4) * (p.radius + d.radius - 4)) {
        if (hurtPlayer(p)) {
          sfx.playerHit(); burst(w, p.x, p.y, '#ff4d3d', 22, 300); w.shake = 12;
          addFloater(w, p.x, p.y - 34, 'HULL HIT!', '#ff4d3d');
          if (!p.alive) endGame(w);
        }
        break;
      }
    }
  }
  // Enemy orbs vs player.
  if (p.alive && p.invulnTimer <= 0) {
    for (const b of w.enemyBullets) {
      const dx = p.x - b.x, dy = p.y - b.y;
      if (dx * dx + dy * dy < (p.radius + 6) * (p.radius + 6)) {
        b.life = 0;
        if (hurtPlayer(p)) {
          sfx.playerHit(); burst(w, p.x, p.y, '#ff4d3d', 22, 300); w.shake = 12;
          addFloater(w, p.x, p.y - 34, 'HULL HIT!', '#ff4d3d');
          if (!p.alive) endGame(w);
        }
        break;
      }
    }
  }
  w.enemyBullets = w.enemyBullets.filter((b) => b.life > 0);

  // Coolant pickups: vent heat fast and pay a little score.
  for (const c of w.pickups) {
    c.bob += dt * 3;
    const dx = p.x - c.x, dy = p.y - c.y;
    if (p.alive && dx * dx + dy * dy < (p.radius + 16) * (p.radius + 16)) {
      c.taken = true;
      p.heat = Math.max(0, p.heat - 45);
      w.score += SCORE.coolantPickup;
      sfx.coolant();
      addFloater(w, c.x, c.y - 14, '+25 VENTED', '#4dd8ff');
      burst(w, c.x, c.y, '#4dd8ff', 10, 140);
    }
  }
  w.pickups = w.pickups.filter((c) => !c.taken);

  w.drones = w.drones.filter((d) => !d.dead);
  if (w.drones.length === 0 && p.alive) {
    w.score += SCORE.waveClearBonus;
    addFloater(w, 640, 300, `WAVE ${w.wave} CLEAR  +${SCORE.waveClearBonus}`, '#ffb347');
    nextWave(w);
  }
}

function killDrone(w, d) {
  d.dead = true;
  w.kills += 1;
  // Combo: kills chained inside the window pay more — risk pays.
  w.combo = Math.min(SCORE.comboMax, w.combo + (w.comboTimer > 0 ? SCORE.comboStep : 0));
  w.comboTimer = SCORE.comboWindow;
  const gained = Math.round(d.score * w.combo);
  w.score += gained;
  sfx.droneDown();
  burst(w, d.x, d.y, d.color, 16, 260);
  addFloater(w, d.x, d.y - 18, `+${gained}`, '#f5e9d3');
  // 1 in 3 drones drops a coolant cell — the vent that keeps dashing alive.
  if (Math.random() < 0.34) {
    w.pickups.push({ x: d.x, y: d.y, bob: 0, taken: false });
  }
}

function endGame(w) {
  w.state = 'gameover';
  w.best = Math.max(w.best, w.score);
  burst(w, w.player.x, w.player.y, '#e8702a', 40, 380);
  w.shake = 14;
  sfx.gameOver();
}
