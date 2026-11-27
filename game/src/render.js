// Gobble Dash renderer: autumn farmyard, barn and kitchen backdrops, the HUD
// (score, distance, lives, stage, farmer-o-meter), and the title / pause /
// caught / escaped screens. Everything is drawn on one canvas.
import { ESCAPE_DISTANCE, VIEW } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawFence, drawHay, drawKnife, drawOven, drawPickup, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN } from './hazards.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
  }
  function drawBackground(state, time) {
    const s = state.stage;
    const w = VIEW.width, h = VIEW.height;
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, s.sky[0]);
    sky.addColorStop(1, s.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 420);
    // Sun + drifting clouds
    ctx.fillStyle = 'rgba(255,236,170,0.95)';
    ctx.beginPath(); ctx.arc(1080, 90, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((time * 12 + i * 430) % 1500) - 120;
      ctx.beginPath(); ctx.ellipse(cx, 80 + i * 46, 70, 22, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Falling leaves
    ctx.fillStyle = 'rgba(200,90,20,0.8)';
    for (let i = 0; i < 14; i += 1) {
      const lx = ((i * 173 + time * 30) % 1340) - 30;
      const ly = ((i * 97 + time * 55) % 560) + 20;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(time * 2 + i);
      ctx.fillRect(-5, -3, 10, 6); ctx.restore();
    }
    // Rolling hills
    ctx.fillStyle = s.hill;
    ctx.beginPath(); ctx.moveTo(0, 420);
    for (let x = 0; x <= w; x += 40) ctx.lineTo(x, 400 + Math.sin((x + state.distance * 6) * 0.006) * 26);
    ctx.lineTo(w, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
    if (s.accent === 'barn') drawBarn(state, time);
    else drawKitchenWall(state, time);
    // Ground
    ctx.fillStyle = s.ground;
    ctx.fillRect(0, VIEW.groundY, w, h - VIEW.groundY);
    ctx.fillStyle = s.dirt;
    ctx.fillRect(0, VIEW.groundY, w, 10);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i += 1) {
      const gx = ((i * 211 - state.distance * 42) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath(); ctx.moveTo(gx, VIEW.groundY + 30); ctx.lineTo(gx + 26, VIEW.groundY + 110); ctx.stroke();
    }
  }
  function drawBarn(state, time) {
    const bx = 900 - ((state.distance * 42) % 1600);
    if (bx < -260 || bx > 1300) return;
    ctx.fillStyle = '#a83226';
    ctx.fillRect(bx, 300, 220, 300);
    ctx.fillStyle = '#7d241a';
    ctx.beginPath(); ctx.moveTo(bx - 12, 304); ctx.lineTo(bx + 110, 210); ctx.lineTo(bx + 232, 304); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.beginPath(); ctx.moveTo(bx + 110, 250); ctx.lineTo(bx + 150, 300); ctx.lineTo(bx + 70, 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d2a12';
    ctx.fillRect(bx + 80, 470, 60, 130);
    ctx.strokeStyle = '#f7e8c9';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx + 80, 470); ctx.lineTo(bx + 140, 600); ctx.moveTo(bx + 140, 470); ctx.lineTo(bx + 80, 600); ctx.stroke();
    // Pumpkins by the barn
    ctx.fillStyle = '#e07b39';
    ctx.beginPath(); ctx.ellipse(bx + 30, 588, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 190, 590, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
    void time;
  }
  function drawKitchenWall(state) {
    // Chequered wall + hanging pots + a big "THANKSGIVING DINNER" poster
    for (let y = 0; y < 6; y += 1) for (let x = 0; x < 16; x += 1) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#f7e8c9' : '#e8c98f';
      ctx.fillRect(x * 80, y * 70, 80, 70);
    }
    ctx.fillStyle = '#3d3d46';
    for (const px of [220, 520, 820, 1120]) {
      ctx.beginPath(); ctx.arc(px, 180, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px - 4, 140, 8, 12);
    }
    ctx.fillStyle = '#fff';
    ctx.fillRect(60, 110, 300, 90);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THANKSGIVING', 210, 146);
    ctx.fillStyle = '#3d3d46';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('DINNER AT 6 PM!', 210, 178);
  }
  function drawHud(state, best) {
    const w = VIEW.width;
    ctx.fillStyle = 'rgba(20,10,5,0.55)';
    ctx.fillRect(0, 0, w, 74);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 24, 48);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, 24, 68);
    // Distance progress bar
    const bx = 380, bw = 420;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(bx, 26, bw, 20);
    ctx.fillStyle = '#4e9b3a';
    ctx.fillRect(bx, 26, bw * Math.min(1, state.distance / ESCAPE_DISTANCE), 20);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, 26, bw, 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(state.distance)} / ${ESCAPE_DISTANCE} m  —  ${state.stage.name}`, bx + bw / 2, 64);
    // Lives hearts
    ctx.textAlign = 'left';
    for (let i = 0; i < 3; i += 1) {
      ctx.font = '30px sans-serif';
      ctx.fillText(i < state.lives ? '❤' : '♡', 850 + i * 38, 48);
    }
    // Farmer-o-meter: how close the farmer is
    const gapFrac = Math.max(0, Math.min(1, state.farmer.gap / 320));
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('FARMER', 980, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(980, 38, 200, 14);
    ctx.fillStyle = gapFrac > 0.5 ? '#4e9b3a' : gapFrac > 0.25 ? '#ff9e57' : '#ff3d3d';
    ctx.fillRect(980, 38, 200 * gapFrac, 14);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = gapFrac < 0.25 ? '#ff8a7a' : '#ffe9b0';
    ctx.fillText(gapFrac < 0.25 ? 'RUN! HE IS RIGHT BEHIND YOU!' : gapFrac < 0.5 ? 'He is gaining…' : 'You are pulling away!', 980, 68);
  }
  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / 0.7);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    for (const f of state.floats) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
  function drawTitle(state, best) {
    drawBackground(state, 2.2);
    // Hero turkey + farmer peeking in
    ctx.save();
    ctx.translate(250, 470);
    ctx.scale(2.1, 2.1);
    drawTurkey(ctx, { x: -32, y: -62, width: 64, height: 62, runPhase: 1.2, invulnerable: 0, squash: 0 }, 2.2);
    ctx.restore();
    ctx.save();
    ctx.translate(1160, 600);
    ctx.scale(0.9, 0.9);
    drawFarmer(ctx, { x: -40, y: -118, width: 78, height: 118, runPhase: 1, stumble: 0 }, 2.2);
    ctx.restore();
    // Big oven on the title stage
    drawOven(ctx, { x: 930, y: 504, width: 92, height: 96, wobble: 0 }, 2.2);
    ctx.fillStyle = 'rgba(20,10,5,0.45)';
    ctx.fillRect(400, 90, 520, 300);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE DASH', 660, 165);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText("A Turkey's Great Thanksgiving Escape", 660, 208);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('The farmer wants you for dinner. Outrun him 1500 m to the forest!', 660, 248);
    ctx.fillText('Jump the ovens, fences & hay — dodge his carving knives — grab corn!', 660, 278);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('LEFT / RIGHT or A / D steer   •   SPACE / click JUMP   •   mouse steers', 660, 318);
    ctx.fillText('P pause   •   M sound   •   Best score ' + Math.max(best, 0), 660, 348);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(Math.floor(Date.now() / 500) % 2 === 0 ? '▶  PRESS SPACE OR CLICK TO START' : '▶  PRESS SPACE OR CLICK TO START', 640, 440);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#ffb0a0';
    ctx.fillText('If he catches you, you are dinner. Gobble gobble — RUN!', 640, 472);
  }
  function drawEnd(state, best, escaped) {
    if (escaped) {
      // Forest freedom: green sky, pine trees, sun, turkey safe on the grass.
      const sky = ctx.createLinearGradient(0, 0, 0, 420);
      sky.addColorStop(0, '#bfe8a8');
      sky.addColorStop(1, '#7cc46a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW.width, 420);
      ctx.fillStyle = 'rgba(255,236,170,0.95)';
      ctx.beginPath(); ctx.arc(1080, 90, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3d7a33';
      ctx.fillRect(0, 420, VIEW.width, 180);
      ctx.fillStyle = '#2f6b2f';
      for (const tx of [60, 220, 380, 900, 1060, 1200]) {
        ctx.beginPath(); ctx.moveTo(tx, 600); ctx.lineTo(tx + 55, 360); ctx.lineTo(tx + 110, 600); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#5d3717';
        ctx.fillRect(tx + 42, 590, 26, 30);
        ctx.fillStyle = '#2f6b2f';
      }
      ctx.fillStyle = '#4e9b3a';
      ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
      ctx.save();
      ctx.translate(640, 520);
      ctx.scale(1.8, 1.8);
      drawTurkey(ctx, { x: -32, y: -62, width: 64, height: 62, runPhase: 0.4, invulnerable: 0, squash: 0 }, 4);
      ctx.restore();
    } else {
      drawBackground(state, 4);
      // Caught: the farmer holds the turkey upside down
      ctx.save();
      ctx.translate(640, 430);
      ctx.rotate(Math.PI);
      ctx.scale(1.5, 1.5);
      drawTurkey(ctx, { x: -32, y: -62, width: 64, height: 62, runPhase: 0, invulnerable: 0, squash: 0 }, 4);
      ctx.restore();
      ctx.save();
      ctx.translate(760, 560);
      drawFarmer(ctx, { x: -40, y: -118, width: 78, height: 118, runPhase: 0, stumble: 0 }, 4);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(20,10,5,0.6)';
    ctx.fillRect(340, 110, 600, 300);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#7be07b' : '#ff8a7a';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 185);
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText(escaped ? 'You made it to the forest — no dinner for the farmer!' : 'The farmer got you… you are Thanksgiving dinner.', 640, 232);
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffd23d';
    ctx.fillText(`SCORE ${state.score}    •    DISTANCE ${Math.floor(state.distance)} m`, 640, 282);
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, 640, 318);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 372);
  }
  function draw(state, screen, best, time) {
    fit();
    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW.width * scale) / 2, (canvas.height - VIEW.height * scale) / 2);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake * 30, (Math.random() - 0.5) * state.shake * 30);
    }
    if (screen === SCREEN_TITLE) { drawTitle(state, best); return; }
    if (screen === SCREEN_CAUGHT) { drawEnd(state, best, false); return; }
    if (screen === SCREEN_ESCAPED) { drawEnd(state, best, true); return; }
    drawBackground(state, time);
    for (const h of state.hazards) {
      if (!h.active) continue;
      if (h.kind === KIND_OVEN) drawOven(ctx, h, time);
      else if (h.kind === KIND_KNIFE) drawKnife(ctx, h);
      else if (h.kind === KIND_FENCE) drawFence(ctx, h);
      else if (h.kind === KIND_HAY) drawHay(ctx, h);
    }
    for (const p of state.pickups) if (p.active) drawPickup(ctx, p, time);
    drawFarmer(ctx, state.farmer, time);
    drawTurkey(ctx, state.turkey, time);
    drawParticles(state);
    drawHud(state, best);
    if (state.flash === 'KNIFE!') {
      ctx.fillStyle = '#ff3d3d';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ KNIFE! ⚠', VIEW.width / 2, 140);
    }
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(20,10,5,0.6)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', VIEW.width / 2, 330);
      ctx.font = '24px sans-serif';
      ctx.fillText('Press P or Space to keep running', VIEW.width / 2, 380);
    }
  }
  return { draw, fit };
}
