// Rust Circuit — the scrap-bot pilot. One job: movement, aiming, firing, dashing
// and the overheat meter. The risk/reward core: dash is fast and free to move,
// but every dash pours heat into the bot — hit 100 and you stall, sparking.

import { ARENA, PLAYER } from './config.js';

export function createPlayer() {
  return {
    x: 640, y: 420, vx: 0, vy: 0,
    angle: -Math.PI / 2,
    radius: PLAYER.radius,
    lives: PLAYER.startLives,
    heat: 0,
    overheated: false,
    stunTimer: 0,
    dashTimer: 0,
    dashDirX: 0, dashDirY: -1,
    fireTimer: 0,
    invulnTimer: 0,
    alive: true,
  };
}

export function updatePlayer(p, input, dt, fireBullet) {
  if (!p.alive) return;
  if (p.stunTimer > 0) {
    p.stunTimer -= dt;
    p.heat = Math.max(0, p.heat - PLAYER.heatVentRate * dt);
    if (p.heat <= 0) { p.overheated = false; }
    p.vx *= 0.9; p.vy *= 0.9;
    p.x += p.vx * dt; p.y += p.vy * dt;
    clampToArena(p);
    return;
  }
  if (p.invulnTimer > 0) p.invulnTimer -= dt;

  // Aim at the mouse.
  p.angle = Math.atan2(input.mouseY - p.y, input.mouseX - p.x);

  // Dash: a burst in the movement direction (or facing) that adds heat.
  if (input.consumeDash() && !p.overheated && p.dashTimer <= 0) {
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (dx === 0 && dy === 0) { dx = Math.cos(p.angle); dy = Math.sin(p.angle); }
    const len = Math.hypot(dx, dy) || 1;
    p.dashDirX = dx / len; p.dashDirY = dy / len;
    p.dashTimer = PLAYER.dashTime;
    p.heat += PLAYER.dashHeat;
    if (p.heat >= 100) {
      p.heat = 100;
      p.overheated = true;
      p.stunTimer = PLAYER.overheatStun;
      return 'overheat';
    }
    p.vx = p.dashDirX * PLAYER.dashSpeed;
    p.vy = p.dashDirY * PLAYER.dashSpeed;
    return 'dash';
  }

  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
  } else {
    const ax = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * PLAYER.accel;
    const ay = ((input.down ? 1 : 0) - (input.up ? 1 : 0)) * PLAYER.accel;
    p.vx += ax * dt; p.vy += ay * dt;
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > PLAYER.maxSpeed) { p.vx = p.vx / speed * PLAYER.maxSpeed; p.vy = p.vy / speed * PLAYER.maxSpeed; }
    p.vx *= PLAYER.friction; p.vy *= PLAYER.friction;
  }
  p.x += p.vx * dt; p.y += p.vy * dt;
  clampToArena(p);

  // Passive cooling; coolant pickups vent much faster (handled in world).
  p.heat = Math.max(0, p.heat - PLAYER.heatCoolRate * dt);

  // Fire toward the mouse while held.
  p.fireTimer -= dt;
  if (input.firing && p.fireTimer <= 0 && !p.overheated) {
    p.fireTimer = PLAYER.fireCooldown;
    fireBullet(p.x + Math.cos(p.angle) * (p.radius + 6), p.y + Math.sin(p.angle) * (p.radius + 6),
      Math.cos(p.angle) * PLAYER.bulletSpeed, Math.sin(p.angle) * PLAYER.bulletSpeed);
    return 'shoot';
  }
  return null;
}

function clampToArena(p) {
  p.x = Math.min(ARENA.x + ARENA.w - p.radius, Math.max(ARENA.x + p.radius, p.x));
  p.y = Math.min(ARENA.y + ARENA.h - p.radius, Math.max(ARENA.y + p.radius, p.y));
}

export function hurtPlayer(p) {
  if (p.invulnTimer > 0 || !p.alive) return false;
  p.lives -= 1;
  p.invulnTimer = PLAYER.invulnTime;
  p.heat = Math.max(0, p.heat - 30);
  if (p.lives <= 0) { p.alive = false; }
  return true;
}
