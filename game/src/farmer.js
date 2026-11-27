// The farmer: overalls, straw hat, red shirt, carving knife in hand. He chases
// from the left edge; his gap to the turkey is the real health bar. He surges
// when the turkey is far ("SPOTTED!"), stumbles comically now and then, and
// throws a carving knife every few seconds once the turkey is ahead of him.
import { FARMER, VIEW } from './config.js';

export function createFarmer() {
  return {
    x: -40, y: VIEW.groundY - FARMER.height, width: FARMER.width, height: FARMER.height,
    gap: FARMER.baseGap, runPhase: 0, stumble: 0, throwTimer: 3.5, surge: 0, angry: false,
  };
}

export function updateFarmer(f, dt, turkeyX, difficulty, wantThrow, boosting) {
  f.runPhase += dt * 16;
  if (f.stumble > 0) f.stumble -= dt;
  if (f.surge > 0) f.surge -= dt;
  // The gap breathes: the turkey slowly pulls away, the farmer closes in as
  // the run gets harder, surges when far behind and stumbles now and then.
  const drift = 18 - difficulty * 3.5 - (f.surge > 0 ? 38 : 0) + (f.stumble > 0 ? 75 : 0) + (boosting ? 45 : 0);
  f.gap = Math.max(0, Math.min(320, f.gap + drift * dt));
  f.x = turkeyX - f.gap - f.width;
  f.throwTimer -= dt;
  if (f.throwTimer <= 0 && wantThrow) {
    f.throwTimer = 3.2 - Math.min(1.4, difficulty * 0.25);
    return true;
  }
  return false;
}

export function drawFarmer(ctx, f, time) {
  if (f.x < -f.width - 10) return;
  ctx.save();
  ctx.translate(f.x + f.width / 2, f.y + f.height);
  const stumble = f.stumble > 0 ? Math.sin(time * 30) * 0.12 : 0;
  ctx.rotate(stumble);
  const legSwing = Math.sin(f.runPhase) * 9;
  // Legs (overalls)
  ctx.strokeStyle = '#2f4d7d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -52); ctx.lineTo(-10 + legSwing, 0);
  ctx.moveTo(10, -52); ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();
  // Boots
  ctx.fillStyle = '#5d3717';
  ctx.fillRect(-16 + legSwing, -8, 14, 8);
  ctx.fillRect(4 - legSwing, -8, 14, 8);
  // Body: red shirt + denim overalls
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(0, -78, 24, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4d7d';
  ctx.fillRect(-20, -84, 40, 34);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-14, -84, 5, 20);
  ctx.fillRect(9, -84, 5, 20);
  // Arms reaching forward, knife in hand
  const reach = 14 + Math.sin(f.runPhase) * 4;
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -86); ctx.lineTo(30 + reach, -72);
  ctx.stroke();
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(30 + reach, -78); ctx.lineTo(58 + reach, -66); ctx.lineTo(56 + reach, -58); ctx.lineTo(30 + reach, -66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3717';
  ctx.fillRect(26 + reach, -72, 10, 6);
  ctx.strokeStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-8, -86); ctx.lineTo(-30, -70);
  ctx.stroke();
  // Head + straw hat + moustache + angry eyes
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath(); ctx.arc(4, -108, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath(); ctx.ellipse(4, -116, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b23a';
  ctx.beginPath(); ctx.ellipse(4, -120, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-2, -102, 12, 3);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, -112); ctx.lineTo(14, -109);
  ctx.moveTo(16, -112); ctx.lineTo(10, -109);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(11, -111, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(12, -111, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
