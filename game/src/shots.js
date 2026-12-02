// Rust Circuit — deterministic screenshot scenes. One job: build a fixed, readable
// world for each ?shot= value so screenshots are real renders of the game's own
// code with the full HUD visible. Never used during normal play.

import { createWorld } from './world.js';
import { makeDrone } from './drones.js';

function base(kind) {
  const w = createWorld();
  w.state = 'playing';
  w.time = 12.5; // fixed clock so the board pulse and drone spin are stable
  return w;
}

function placeDrones(w, specs) {
  w.drones = specs.map(([type, x, y]) => {
    const d = makeDrone(type, x, y, w.wave);
    d.vx = 0; d.vy = 0;
    return d;
  });
}

export function buildShotWorld(kind) {
  if (kind === 'gameover') {
    const w = base(kind);
    w.state = 'gameover';
    w.score = 8450;
    w.wave = 7;
    w.kills = 41;
    w.best = 8450;
    w.player.alive = false;
    w.player.lives = 0;
    w.player.x = 640; w.player.y = 430;
    placeDrones(w, [['scrapper', 300, 220], ['stinger', 980, 200], ['spinner', 880, 520]]);
    w.particles = [
      { x: 640, y: 430, vx: 0, vy: 0, life: 0.7, max: 0.9, color: '#e8702a', size: 5 },
      { x: 610, y: 410, vx: 0, vy: 0, life: 0.6, max: 0.9, color: '#ffb347', size: 4 },
      { x: 670, y: 450, vx: 0, vy: 0, life: 0.8, max: 0.9, color: '#ff4d3d', size: 4 },
    ];
    return w;
  }

  if (kind === 'action') {
    const w = base(kind);
    w.score = 5120;
    w.wave = 5;
    w.kills = 28;
    w.combo = 2.5;
    w.comboTimer = 2.0;
    w.player.x = 430; w.player.y = 430;
    w.player.angle = 0.3;
    w.player.lives = 2;
    w.player.heat = 88;
    w.player.dashTimer = 0.1;
    w.player.dashDirX = 1; w.player.dashDirY = 0.1;
    w.player.vx = 900; w.player.vy = 90;
    placeDrones(w, [
      ['scrapper', 760, 300], ['scrapper', 820, 480], ['scrapper', 700, 540],
      ['stinger', 1020, 260], ['stinger', 1080, 500],
      ['spinner', 950, 380], ['spinner', 620, 220],
    ]);
    w.bullets = [
      { x: 560, y: 440, vx: 640, vy: 60, life: 1 },
      { x: 600, y: 452, vx: 640, vy: 60, life: 1 },
      { x: 520, y: 420, vx: 640, vy: 40, life: 1 },
    ];
    w.enemyBullets = [
      { x: 700, y: 380, vx: -200, vy: 60, life: 3 },
      { x: 900, y: 300, vx: -180, vy: 120, life: 3 },
    ];
    w.pickups = [{ x: 560, y: 560, bob: 0.5, taken: false }];
    w.floaters = [{ x: 760, y: 270, text: '+300', color: '#f5e9d3', life: 0.9 }];
    w.particles = [
      { x: 780, y: 320, vx: 0, vy: 0, life: 0.7, max: 0.9, color: '#e8702a', size: 4 },
      { x: 800, y: 340, vx: 0, vy: 0, life: 0.6, max: 0.9, color: '#ffb347', size: 3 },
    ];
    return w;
  }

  // Default: cover — wave 3, full HUD, action in progress.
  const w = base(kind);
  w.score = 2450;
  w.wave = 3;
  w.kills = 12;
  w.combo = 2.0;
  w.comboTimer = 2.4;
  w.player.x = 460; w.player.y = 420;
  w.player.angle = 0.15;
  w.player.lives = 3;
  w.player.heat = 55;
  placeDrones(w, [
    ['scrapper', 780, 280], ['scrapper', 860, 470], ['scrapper', 700, 560],
    ['stinger', 1040, 250],
    ['spinner', 960, 400],
  ]);
  w.bullets = [
    { x: 580, y: 428, vx: 640, vy: 40, life: 1 },
    { x: 620, y: 436, vx: 640, vy: 40, life: 1 },
    { x: 540, y: 412, vx: 640, vy: 20, life: 1 },
  ];
  w.enemyBullets = [{ x: 880, y: 300, vx: -200, vy: 80, life: 3 }];
  w.pickups = [{ x: 620, y: 560, bob: 0.4, taken: false }];
  w.floaters = [{ x: 780, y: 250, text: '+200', color: '#f5e9d3', life: 0.9 }];
  return w;
}
