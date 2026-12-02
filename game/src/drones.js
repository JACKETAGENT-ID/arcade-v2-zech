// Rust Circuit — rogue drones. One job: enemy types, their movement patterns,
// spawn positions and enemy bullets. Three readable patterns that escalate
// with the wave number: chasers swarm, shooters hold range, spinners zigzag.

import { ARENA, DRONE_TYPES } from './config.js';

let nextId = 1;

export function makeDrone(type, x, y, wave) {
  const t = DRONE_TYPES[type];
  const hpBoost = type === 'stinger' && wave >= 5 ? 1 : 0;
  return {
    id: nextId++, type, x, y,
    vx: 0, vy: 0,
    hp: t.hp + hpBoost,
    radius: t.radius,
    speed: t.speed * (1 + Math.min(0.5, (wave - 1) * 0.05)),
    score: t.score,
    color: t.color,
    fireTimer: 1 + Math.random() * 1.5,
    zigPhase: Math.random() * Math.PI * 2,
    flash: 0,
    dead: false,
  };
}

export function spawnWaveDrones(wave, comp) {
  const drones = [];
  const place = (i, total) => {
    // Enter from the arena edges, spread around the rim so no wave is a wall.
    const side = i % 4;
    const f = ((i * 0.6180339887) % 1);
    if (side === 0) return { x: ARENA.x + 40 + f * (ARENA.w - 80), y: ARENA.y + 30 };
    if (side === 1) return { x: ARENA.x + 40 + f * (ARENA.w - 80), y: ARENA.y + ARENA.h - 30 };
    if (side === 2) return { x: ARENA.x + 30, y: ARENA.y + 40 + f * (ARENA.h - 80) };
    return { x: ARENA.x + ARENA.w - 30, y: ARENA.y + 40 + f * (ARENA.h - 80) };
  };
  let i = 0;
  for (const [type, count] of Object.entries(comp)) {
    for (let k = 0; k < count; k++) {
      const p = place(i++, comp.scrapper + comp.stinger + comp.spinner);
      drones.push(makeDrone(type, p.x, p.y, wave));
    }
  }
  return drones;
}

export function updateDrone(d, player, dt, fireEnemyBullet) {
  if (d.flash > 0) d.flash -= dt;
  const dx = player.x - d.x;
  const dy = player.y - d.y;
  const dist = Math.hypot(dx, dy) || 1;
  if (d.type === 'scrapper') {
    // Chaser: steers straight at the bot, slight wobble so swarms don't stack.
    const wob = Math.sin(d.zigPhase + d.id) * 0.3;
    d.vx = (dx / dist + -dy / dist * wob) * d.speed;
    d.vy = (dy / dist + dx / dist * wob) * d.speed;
  } else if (d.type === 'stinger') {
    // Shooter: keeps ~260px range, strafes, fires aimed orbs.
    const want = 260;
    const radial = dist > want + 40 ? 1 : dist < want - 40 ? -1 : 0;
    const strafe = Math.sin(d.zigPhase * 0.7 + d.id) > 0 ? 1 : -1;
    d.vx = (dx / dist * radial + -dy / dist * strafe * 0.7) * d.speed;
    d.vy = (dy / dist * radial + dx / dist * strafe * 0.7) * d.speed;
    d.fireTimer -= dt;
    if (d.fireTimer <= 0 && dist < 560 && player.alive) {
      d.fireTimer = Math.max(1.2, DRONE_TYPES.stinger.fireInterval - 0.08 * 1);
      fireEnemyBullet(d.x, d.y, (dx / dist) * 240, (dy / dist) * 240);
    }
  } else {
    // Spinner: fast zigzag charge with a spinning blade ring.
    d.zigPhase += dt * 6;
    const px = -dy / dist;
    const py = dx / dist;
    const zag = Math.sin(d.zigPhase) * 0.9;
    d.vx = (dx / dist + px * zag) * d.speed;
    d.vy = (dy / dist + py * zag) * d.speed;
  }
  d.x += d.vx * dt;
  d.y += d.vy * dt;
  d.x = Math.min(ARENA.x + ARENA.w - d.radius, Math.max(ARENA.x + d.radius, d.x));
  d.y = Math.min(ARENA.y + ARENA.h - d.radius, Math.max(ARENA.y + d.radius, d.y));
}
