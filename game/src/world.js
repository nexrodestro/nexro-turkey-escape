// The world: scrolling farmyard, barn and kitchen; spawning, collisions,
// score, distance, lives, the farmer's gap, particles and floating text.
import { ESCAPE_DISTANCE, SCORE, START_LIVES, STAGES, STEP, VIEW } from './config.js';
import { createTurkey, updateTurkey } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { KIND_CORN, KIND_FEATHER, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PIE, spawnHazard, spawnPickup } from './hazards.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_PICKUP = 16;

export function createRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}

export function createWorld(rand, sound) {
  const state = {
    turkey: createTurkey(), farmer: createFarmer(), hazards: [], pickups: [],
    particles: [], floats: [], score: 0, distance: 0, lives: START_LIVES,
    time: 0, speed: 300, spawnTimer: 1.1, difficulty: 0, over: false, escaped: false,
    caught: false, shake: 0, stage: STAGES[0], best: 0, flash: '',
  };
  function reset() {
    const fresh = createWorld(rand, sound).state;
    Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
  }
  function burst(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({ x, y, vx: (rand() - 0.5) * 320, vy: -rand() * 260 - 40, life: 0.7, color, size: 3 + rand() * 5 });
    }
  }
  function floatText(x, y, text, color) {
    state.floats.push({ x, y, text, color, life: 1 });
  }
  function spawnPattern() {
    const d = state.difficulty;
    const roll = rand();
    const x = VIEW.width + 60;
    if (state.stage.name === 'THE KITCHEN' && roll < 0.42) {
      state.hazards.push(spawnHazard(KIND_OVEN, x, rand));
    } else if (roll < 0.3) {
      state.hazards.push(spawnHazard(KIND_FENCE, x, rand));
    } else if (roll < 0.55) {
      state.hazards.push(spawnHazard(KIND_HAY, x, rand));
    } else if (roll < 0.75) {
      state.hazards.push(spawnHazard(KIND_OVEN, x, rand));
    } else {
      state.hazards.push(spawnHazard(KIND_FENCE, x, rand));
      state.hazards.push(spawnHazard(KIND_HAY, x + 130, rand));
    }
    if (rand() < 0.75) {
      const kind = rand() < 0.12 ? KIND_PIE : rand() < 0.3 ? KIND_FEATHER : KIND_CORN;
      state.pickups.push(spawnPickup(kind, x + 40 + rand() * 120, VIEW.groundY - 130 - rand() * 90));
    }
    state.spawnTimer = Math.max(0.75, 1.7 - d * 0.12) + rand() * 0.5;
  }
  function hurt(source) {
    if (state.turkey.invulnerable > 0 || state.over) return 0;
    state.lastHurt = source;
    state.lives -= 1;
    state.turkey.invulnerable = 1.6;
    state.farmer.gap = Math.max(60, state.farmer.gap - 50);
    state.shake = 0.35;
    burst(state.turkey.x + 32, state.turkey.y + 20, '#fff', 14);
    burst(state.turkey.x + 32, state.turkey.y + 20, '#c1440e', 10);
    floatText(state.turkey.x, state.turkey.y - 20, source === 'knife' ? 'SLICED!' : 'OUCH!', '#ff5b3d');
    if (sound) sound.hit();
    if (state.lives <= 0) {
      state.over = true;
      state.caught = true;
      if (sound) sound.caught();
      return EVENT_OVER | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }
  function step(dt, steer, wantJump, attract) {
    if (state.over) return EVENT_OVER;
    state.time += dt;
    state.difficulty = state.distance / 220;
    state.stage = stageFor(state.distance);
    state.speed = 300 + Math.min(180, state.difficulty * 16) + (state.turkey.boost > 0 ? 120 : 0);
    const prevBottom = state.turkey.y + state.turkey.height;
    updateTurkey(state.turkey, dt, steer, wantJump);
    // The farmer stumbles every few seconds and surges when left far behind.
    state.farmer.stumbleTimer = (state.farmer.stumbleTimer || 7) - dt;
    if (state.farmer.stumbleTimer <= 0) {
      state.farmer.stumble = 0.9;
      state.farmer.stumbleTimer = 6 + rand() * 4;
    }
    if (state.farmer.gap > 270 && state.farmer.surge <= 0) {
      state.farmer.surge = 1.6;
      floatText(state.farmer.x + 40, state.farmer.y - 16, 'SPOTTED!', '#ff5b3d');
      if (sound) sound.spotted();
    }
    const threw = updateFarmer(state.farmer, dt, state.turkey.x, state.difficulty, state.turkey.x > 200, state.turkey.boost > 0);
    if (threw) {
      const k = spawnHazard(KIND_KNIFE, state.farmer.x + 70, rand);
      k.y = state.farmer.y + 30;
      k.vx = 480 + state.difficulty * 30;
      state.hazards.push(k);
      state.flash = 'KNIFE!';
      state.flashTimer = 0.9;
      if (sound) sound.knife();
    }
    if (state.flashTimer > 0) {
      state.flashTimer -= dt;
      if (state.flashTimer <= 0) state.flash = '';
    }
    if (state.farmer.gap <= 30) {
      state.over = true;
      state.caught = true;
      if (sound) sound.caught();
      return EVENT_OVER | EVENT_CAUGHT;
    }
    state.distance += (state.speed * dt) / 12;
    state.score += Math.floor(state.speed * dt * 0.08);
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) spawnPattern();
    let events = 0;
    const t = state.turkey;
    const tBox = { x: t.x + 8, y: t.y + 6, w: t.width - 16, h: t.height - 8 };
    for (const h of state.hazards) {
      if (!h.active) continue;
      if (h.kind === KIND_KNIFE) {
        h.x += h.vx * dt;
        h.y += 260 * dt;
        h.spin += dt * 9;
        if (h.y > VIEW.groundY + 10) { // the thrown knife sticks in the dirt
          h.active = false;
          burst(h.x + 20, VIEW.groundY, '#d9b98a', 5);
          continue;
        }
      } else {
        h.x -= state.speed * dt;
      }
      if (h.x + h.width < -80 || h.y > VIEW.height + 40) { h.active = false; continue; }
      const overlap = h.x < tBox.x + tBox.w && h.x + h.width > tBox.x && h.y < tBox.y + tBox.h && h.y + h.height > tBox.y;
      if (overlap && h.kind !== KIND_KNIFE) {
        // Land on the oven / fence / hay when the feet were above its top a
        // frame ago; anything else is a crash into its side.
        const landedOnTop = prevBottom <= h.y + 18;
        if (landedOnTop) {
          // Land on the oven / fence / hay and run across it, then drop off.
          t.y = h.y - t.height;
          t.vy = 0;
          t.onGround = true;
        } else { events |= hurt(h.kind === KIND_OVEN ? 'oven' : 'fence'); h.active = false; }
      } else if (overlap && h.kind === KIND_KNIFE) {
        events |= hurt('knife');
        h.active = false;
      }
      if (!h.passed && h.x + h.width < t.x) {
        h.passed = true;
        state.score += SCORE.nearMiss;
        floatText(t.x + 40, t.y - 10, `+${SCORE.nearMiss} CLOSE!`, '#ffd23d');
      }
    }
    for (const p of state.pickups) {
      if (!p.active) continue;
      p.x -= state.speed * dt;
      if (p.x < -60) { p.active = false; continue; }
      const hit = p.x < tBox.x + tBox.w && p.x + p.width > tBox.x && p.y < tBox.y + tBox.h && p.y + p.height > tBox.y;
      if (hit) {
        p.active = false;
        if (p.kind === KIND_CORN) { state.score += SCORE.corn; floatText(p.x, p.y - 8, `+${SCORE.corn} CORN`, '#ffd23d'); if (sound) sound.corn(); }
        if (p.kind === KIND_PIE) { state.score += SCORE.pie; state.lives = Math.min(3, state.lives + 1); floatText(p.x, p.y - 8, `+${SCORE.pie} PIE! +1 LIFE`, '#ff9e57'); if (sound) sound.pie(); }
        if (p.kind === KIND_FEATHER) { state.score += SCORE.feather; state.turkey.boost = 2.5; state.farmer.gap = Math.min(320, state.farmer.gap + 60); floatText(p.x, p.y - 8, 'GOLDEN FEATHER! ZOOM!', '#ffd23d'); if (sound) sound.gobble(); }
        burst(p.x + 17, p.y + 17, '#ffd23d', 8);
        events |= EVENT_PICKUP;
      }
    }
    if (state.turkey.onGround && Math.floor(state.time * 10) % 3 === 0 && rand() < 0.5) {
      state.particles.push({ x: t.x + 6, y: VIEW.groundY - 4, vx: -60 - rand() * 60, vy: -20 - rand() * 40, life: 0.5, color: '#d9b98a', size: 3 + rand() * 3 });
    }
    for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floats) { f.y -= 40 * dt; f.life -= dt; }
    state.floats = state.floats.filter((f) => f.life > 0);
    if (state.shake > 0) state.shake -= dt;
    if (state.distance >= ESCAPE_DISTANCE) {
      state.over = true;
      state.escaped = true;
      if (sound) sound.escaped();
      return events | EVENT_OVER | EVENT_ESCAPED;
    }
    if (attract) return 0;
    return events;
  }
  return { state, reset, step, burst };
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
