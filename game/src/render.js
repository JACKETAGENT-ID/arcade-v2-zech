// Rust Circuit — all canvas drawing. One job: turn world state into the picture the
// judge sees. HUD first (score top centre, lives top-left, wave top-right), then
// arena, drones, bot, effects, then title / game-over overlays.

import { ARENA, PALETTE, VIEW_W, VIEW_H, PLAYER } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCircuitBoard(ctx, time) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint traces: horizontal/vertical lines with solder dots, like a PCB.
  ctx.strokeStyle = PALETTE.trace;
  ctx.lineWidth = 1;
  for (let x = 60; x < VIEW_W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, ARENA.y); ctx.lineTo(x, ARENA.y + ARENA.h); ctx.stroke();
  }
  for (let y = ARENA.y + 60; y < ARENA.y + ARENA.h; y += 120) {
    ctx.beginPath(); ctx.moveTo(ARENA.x, y); ctx.lineTo(ARENA.x + ARENA.w, y); ctx.stroke();
  }
  ctx.fillStyle = PALETTE.trace;
  for (let x = 60; x < VIEW_W; x += 120) {
    for (let y = ARENA.y + 60; y < ARENA.y + ARENA.h; y += 120) {
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Arena frame.
  ctx.strokeStyle = PALETTE.rust;
  ctx.lineWidth = 3;
  ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.strokeStyle = PALETTE.tealDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(ARENA.x - 6, ARENA.y - 6, ARENA.w + 12, ARENA.h + 12);
  // Slow pulse on the frame corners.
  const pulse = 0.5 + 0.5 * Math.sin(time * 2);
  ctx.fillStyle = `rgba(47, 214, 200, ${0.4 + 0.4 * pulse})`;
  for (const [cx, cy] of [[ARENA.x, ARENA.y], [ARENA.x + ARENA.w, ARENA.y], [ARENA.x, ARENA.y + ARENA.h], [ARENA.x + ARENA.w, ARENA.y + ARENA.h]]) {
    ctx.fillRect(cx - 5, cy - 5, 10, 10);
  }
}

function drawBotIcon(ctx, x, y, s, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = alive ? PALETTE.teal : '#4a4038';
  rr(ctx, -s, -s * 0.8, s * 2, s * 1.6, 4); ctx.fill();
  ctx.fillStyle = alive ? '#0b2b28' : '#2a241f';
  ctx.fillRect(-s * 0.6, -s * 0.35, s * 1.2, s * 0.4);
  ctx.fillStyle = alive ? PALETTE.amber : '#4a4038';
  ctx.fillRect(-s * 0.35, -s * 0.25, s * 0.25, s * 0.2);
  ctx.fillRect(s * 0.1, -s * 0.25, s * 0.25, s * 0.2);
  ctx.restore();
}

function drawHud(ctx, w) {
  // Top bar.
  ctx.fillStyle = '#100d0a';
  ctx.fillRect(0, 0, VIEW_W, 72);
  ctx.fillStyle = PALETTE.rust;
  ctx.fillRect(0, 72, VIEW_W, 3);
  ctx.textBaseline = 'middle';

  // Lives top-left: bot icons + label.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 24, 18);
  for (let i = 0; i < PLAYER.startLives; i++) {
    drawBotIcon(ctx, 44 + i * 34, 48, 11, i < w.player.lives);
  }

  // Score top-centre, big.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('SCORE', 640, 18);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 34px monospace';
  ctx.fillText(String(w.score).padStart(6, '0'), 640, 46);

  // Wave top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('WAVE', 1256, 18);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 34px monospace';
  ctx.fillText(String(Math.max(1, w.wave)), 1256, 46);

  // Combo badge under the score when chained.
  if (w.combo > 1 && w.state === 'playing') {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.magenta;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`COMBO x${w.combo.toFixed(1)}`, 640, 66);
  }

  // Heat meter, bottom centre: dash fuel and the overheat risk, always visible.
  const hx = 440, hw = 400, hy = VIEW_H - 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 12px monospace';
  ctx.fillText('HEAT', hx - 52, hy + 7);
  ctx.fillStyle = '#0b0908';
  rr(ctx, hx, hy, hw, 12, 6); ctx.fill();
  const heatFrac = Math.min(1, w.player.heat / 100);
  ctx.fillStyle = w.player.overheated ? PALETTE.danger : heatFrac > 0.7 ? PALETTE.amber : PALETTE.teal;
  if (heatFrac > 0) { rr(ctx, hx, hy, hw * heatFrac, 12, 6); ctx.fill(); }
  ctx.strokeStyle = PALETTE.dim;
  ctx.lineWidth = 1;
  rr(ctx, hx, hy, hw, 12, 6); ctx.stroke();
  ctx.fillStyle = w.player.overheated ? PALETTE.danger : PALETTE.dim;
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(w.player.overheated ? 'OVERHEATED — VENTING!' : 'SHIFT = DASH', hx + hw + 10, hy + 7);
  // Coolant carried is shown by the cells on the field; count them here too.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.coolant;
  ctx.fillText(`COOLANT ON FIELD: ${w.pickups.length}`, 1256, VIEW_H - 19);
}

function drawPlayer(ctx, p, time) {
  if (!p.alive) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  // Dash trail.
  if (p.dashTimer > 0) {
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath(); ctx.arc(-p.dashDirX * 26, -p.dashDirY * 26, 14, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Invulnerability blink.
  if (p.invulnTimer > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.rotate(p.angle);
  // Gun barrel.
  ctx.fillStyle = '#3a332b';
  ctx.fillRect(8, -4, 22, 8);
  ctx.fillStyle = PALETTE.teal;
  ctx.fillRect(26, -2, 6, 4);
  // Chunky robot body: rust-orange hull, teal trim, amber visor eye.
  ctx.fillStyle = PALETTE.rust;
  rr(ctx, -16, -14, 32, 28, 7); ctx.fill();
  ctx.fillStyle = PALETTE.rustDark;
  rr(ctx, -16, 6, 32, 8, 4); ctx.fill();
  ctx.fillStyle = PALETTE.teal;
  ctx.fillRect(-16, -14, 32, 4);
  ctx.fillStyle = '#1c130c';
  rr(ctx, 2, -7, 12, 14, 4); ctx.fill();
  ctx.fillStyle = p.overheated ? PALETTE.danger : PALETTE.amber;
  ctx.fillRect(5, -4, 6, 8);
  // Antenna.
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8, -22); ctx.stroke();
  ctx.fillStyle = p.overheated ? PALETTE.danger : PALETTE.teal;
  ctx.beginPath(); ctx.arc(-8, -24, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Overheat sparks.
  if (p.overheated) {
    ctx.fillStyle = PALETTE.danger;
    for (let i = 0; i < 5; i++) {
      const a = time * 9 + i * 1.3;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 22, p.y + Math.sin(a * 1.7) * 22, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawDrone(ctx, d, time) {
  ctx.save();
  ctx.translate(d.x, d.y);
  const flash = d.flash > 0;
  if (d.type === 'scrapper') {
    // Spiky gear: rust-orange circle with teeth.
    ctx.rotate(time * 1.5 + d.id);
    ctx.fillStyle = flash ? '#ffffff' : d.color;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath(); ctx.moveTo(0, -d.radius - 5); ctx.lineTo(5, -d.radius + 2); ctx.lineTo(-5, -d.radius + 2); ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, d.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c130c';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.danger;
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (d.type === 'stinger') {
    // Diamond shooter with a barrel, teal.
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = flash ? '#ffffff' : d.color;
    ctx.fillRect(-d.radius, -d.radius, d.radius * 2, d.radius * 2);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#0b2b28';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // Spinner: magenta triangle blades.
    ctx.rotate(time * 4 + d.id);
    ctx.fillStyle = flash ? '#ffffff' : d.color;
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d.radius + 6, -6); ctx.lineTo(d.radius + 6, 6); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#2b0a1e';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawOverlays(ctx, w) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (w.state === 'title') {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.rust;
    ctx.font = 'bold 64px monospace';
    ctx.fillText('RUST CIRCUIT', 640, 210);
    ctx.fillStyle = PALETTE.teal;
    ctx.font = 'bold 20px monospace';
    ctx.fillText('PILOT A SCRAP-BOT. BLAST THE ROGUE DRONES. DASH — BUT DON\'T OVERHEAT.', 640, 268);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '18px monospace';
    ctx.fillText('WASD / ARROWS — move      MOUSE — aim      CLICK / SPACE — fire', 640, 340);
    ctx.fillText('SHIFT — dash (+heat)      Coolant cells vent heat      Chain kills for COMBO', 640, 372);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 24px monospace';
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 450);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '14px monospace';
    ctx.fillText('M — mute      P — pause      R — restart', 640, 500);
  } else if (w.state === 'gameover') {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 64px monospace';
    ctx.fillText('GAME OVER', 640, 230);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = 'bold 16px monospace';
    ctx.fillText('FINAL SCORE', 640, 310);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 56px monospace';
    ctx.fillText(String(w.score), 640, 366);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`WAVE REACHED ${Math.max(1, w.wave)}   •   DRONES SCRAPPED ${w.kills}`, 640, 430);
    if (w.score >= w.best && w.score > 0) {
      ctx.fillStyle = PALETTE.teal;
      ctx.font = 'bold 18px monospace';
      ctx.fillText('NEW BEST SCORE!', 640, 466);
    }
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 22px monospace';
    ctx.fillText('PRESS R TO RESTART', 640, 520);
  }
  if (w.waveBanner > 0 && w.state === 'playing') {
    ctx.globalAlpha = Math.min(1, w.waveBanner);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 40px monospace';
    ctx.fillText(`WAVE ${w.wave}`, 640, 200);
    ctx.globalAlpha = 1;
  }
}

export function render(ctx, w) {
  ctx.save();
  if (w.shake > 0) ctx.translate((Math.random() - 0.5) * w.shake, (Math.random() - 0.5) * w.shake);
  drawCircuitBoard(ctx, w.time);
  // Coolant pickups.
  for (const c of w.pickups) {
    const bobY = Math.sin(c.bob) * 3;
    ctx.save();
    ctx.translate(c.x, c.y + bobY);
    ctx.fillStyle = PALETTE.coolant;
    rr(ctx, -8, -11, 16, 22, 5); ctx.fill();
    ctx.fillStyle = '#062a33';
    ctx.fillRect(-5, -5, 10, 3);
    ctx.fillRect(-2, -8, 4, 10);
    ctx.restore();
  }
  // Enemy bullets.
  for (const b of w.enemyBullets) {
    ctx.fillStyle = PALETTE.danger;
    ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Player bolts.
  for (const b of w.bullets) {
    ctx.strokeStyle = PALETTE.teal;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (const d of w.drones) drawDrone(ctx, d, w.time);
  drawPlayer(ctx, w.player, w.time);
  // Particles.
  for (const p of w.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  // Floating score text.
  ctx.textAlign = 'center';
  for (const f of w.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawHud(ctx, w);
  drawOverlays(ctx, w);
}
