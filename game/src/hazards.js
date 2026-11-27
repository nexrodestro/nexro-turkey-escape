// Hazards and pickups: the glowing oven, the thrown carving knife, fences and
// hay bales to jump, plus corn, pie and golden feathers to grab. Spawning is
// seeded, so a screenshot seed always stages the same run.
import { VIEW } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_CORN = 'corn';
export const KIND_PIE = 'pie';
export const KIND_FEATHER = 'feather';

export function spawnHazard(kind, x, rand) {
  const base = { kind, x, active: true, passed: false, wobble: rand() * 6.28 };
  if (kind === KIND_OVEN) return { ...base, y: VIEW.groundY - 96, width: 92, height: 96, vy: 0 };
  if (kind === KIND_KNIFE) return { ...base, y: 120 + rand() * 160, width: 64, height: 20, vy: 0, vx: -520, spin: 0 };
  if (kind === KIND_FENCE) return { ...base, y: VIEW.groundY - 54, width: 56, height: 54, vy: 0 };
  return { ...base, y: VIEW.groundY - 58, width: 74, height: 58, vy: 0 }; // hay
}

export function spawnPickup(kind, x, y) {
  return { kind, x, y, active: true, wobble: Math.random() * 6.28, width: 34, height: 34 };
}

export function drawOven(ctx, h, time) {
  const x = h.x, y = h.y;
  ctx.save();
  // Heat glow
  const glow = ctx.createRadialGradient(x + 46, y + 48, 10, x + 46, y + 48, 110);
  glow.addColorStop(0, 'rgba(255,120,20,0.45)');
  glow.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 60, 220, 220);
  // Body
  ctx.fillStyle = '#3d3d46';
  ctx.fillRect(x, y, 92, 96);
  ctx.fillStyle = '#55555f';
  ctx.fillRect(x, y, 92, 14);
  ctx.fillStyle = '#22222a';
  ctx.fillRect(x + 8, y + 22, 76, 44);
  // Fire inside the oven door
  const flick = Math.sin(time * 11 + h.wobble) * 6;
  ctx.fillStyle = '#ff7b00';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 62); ctx.quadraticCurveTo(x + 30, y + 30 + flick, x + 46, y + 58);
  ctx.quadraticCurveTo(x + 62, y + 30 - flick, x + 74, y + 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 62); ctx.quadraticCurveTo(x + 40, y + 44, x + 46, y + 60);
  ctx.quadraticCurveTo(x + 54, y + 44, x + 62, y + 62);
  ctx.closePath(); ctx.fill();
  // Dials + danger sign
  ctx.fillStyle = '#ff5b3d';
  ctx.beginPath(); ctx.arc(x + 20, y + 7, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 46, y + 7, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + 46, y + 88);
  ctx.restore();
}

export function drawKnife(ctx, h) {
  ctx.save();
  ctx.translate(h.x + 32, h.y + 10);
  ctx.rotate(h.spin || 0);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-32, -7); ctx.lineTo(14, -9); ctx.lineTo(32, 0); ctx.lineTo(14, 9); ctx.lineTo(-32, 7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3717';
  ctx.fillRect(-44, -6, 14, 12);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-20, -6, 26, 2);
  ctx.restore();
}

export function drawFence(ctx, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(h.x, h.y + 8, 56, 8);
  ctx.fillRect(h.x, h.y + 30, 56, 8);
  ctx.fillRect(h.x + 6, h.y, 8, 54);
  ctx.fillRect(h.x + 42, h.y, 8, 54);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(h.x, h.y + 8, 56, 3);
}

export function drawHay(ctx, h) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(h.x + 37, h.y + 34, 26, Math.PI, 0); ctx.fill();
  ctx.fillRect(h.x + 11, h.y + 34, 52, 24);
  ctx.strokeStyle = '#a67c1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(h.x + 37, h.y + 34, 18, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(h.x + 20, h.y + 40); ctx.lineTo(h.x + 54, h.y + 40);
  ctx.stroke();
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.wobble) * 4;
  ctx.save();
  ctx.translate(p.x + 17, p.y + 17 + bob);
  if (p.kind === KIND_CORN) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.moveTo(i * 5, -12); ctx.lineTo(i * 5, 12); ctx.stroke(); }
    ctx.fillStyle = '#4e9b3a';
    ctx.beginPath(); ctx.ellipse(0, 16, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === KIND_PIE) {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(10, -8); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.beginPath(); ctx.ellipse(0, -8, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d92b2b';
    ctx.beginPath(); ctx.arc(0, -10, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 15, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.ellipse(-2, -2, 3, 8, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
