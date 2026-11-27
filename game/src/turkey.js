// The turkey: a big, readable brown bird with a fanned tail, red wattle and
// a panicked eye. Drawn with canvas shapes only. Physics: run, jump, land.
import { TURKEY, VIEW } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.x, y: VIEW.groundY - TURKEY.height, vy: 0, onGround: true,
    width: TURKEY.width, height: TURKEY.height,
    runPhase: 0, invulnerable: 0, boost: 0, squash: 0,
  };
}

export function updateTurkey(t, dt, steer, wantJump) {
  const target = TURKEY.x + steer.dir * 170;
  const tx = steer.mouseX === null ? target : Math.max(TURKEY.minX, Math.min(TURKEY.maxX, steer.mouseX * (1280 / window.innerWidth)));
  const desired = steer.mouseX === null ? target : tx;
  const dx = desired - t.x;
  t.x += Math.max(-TURKEY.accel * dt, Math.min(TURKEY.accel * dt, dx * 10 * dt));
  t.x = Math.max(TURKEY.minX, Math.min(TURKEY.maxX, t.x));
  if (wantJump && t.onGround) {
    t.vy = -TURKEY.jumpSpeed;
    t.onGround = false;
    t.squash = -0.18;
  }
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  const floor = VIEW.groundY - t.height;
  if (t.y >= floor) {
    if (!t.onGround && t.vy > 500) t.squash = 0.22;
    t.y = floor;
    t.vy = 0;
    t.onGround = true;
  }
  t.runPhase += dt * (t.onGround ? 14 : 4);
  t.squash *= 0.86;
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (t.boost > 0) t.boost -= dt;
}

export function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x + t.width / 2, t.y + t.height);
  const sq = 1 + t.squash;
  ctx.scale(2 - sq > 1.4 ? 1.4 : sq, 2 - sq < 0.7 ? 0.7 : 2 - sq);
  if (t.invulnerable > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  const legSwing = t.onGround ? Math.sin(t.runPhase) * 7 : 4;
  // Fanned tail feathers
  const tailCols = ['#c1440e', '#e07b39', '#f2a541', '#8a3324', '#d95d1e'];
  for (let i = 0; i < 5; i += 1) {
    const a = (-52 + i * 26) * Math.PI / 180;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = tailCols[i];
    ctx.beginPath();
    ctx.ellipse(-26, -34, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.beginPath();
    ctx.ellipse(-26, -52, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14); ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -14); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, -30, 26, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96602e';
  ctx.beginPath();
  ctx.ellipse(2, -26, 18, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing
  ctx.fillStyle = '#5d3717';
  ctx.beginPath();
  ctx.ellipse(-4, -30, 15, 11, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Neck + head
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(22, -52, 9, 16, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a5692f';
  ctx.beginPath();
  ctx.arc(28, -66, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle, eye
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(36, -68); ctx.lineTo(48, -64); ctx.lineTo(36, -60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.ellipse(33, -56, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(31, -70, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(32, -70, 2, 0, Math.PI * 2); ctx.fill();
  // Panic sweat drop
  ctx.fillStyle = '#9fd8ff';
  ctx.beginPath();
  ctx.ellipse(18, -78, 3, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
