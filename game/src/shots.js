// Screenshot scenes behind ?shot=title|play|kitchen|caught|escaped. Each one
// plays the real rules forward from a fresh world with a fixed seed and a
// simple autopilot (jump when a hazard is close ahead, steer toward corn),
// so every frame is what a short real game looks like and the same seed
// always stages the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 30;

function hazardAhead(state, range) {
  const t = state.turkey;
  let nearest = Infinity;
  for (const h of state.hazards) {
    if (!h.active || h.kind === 'knife') continue;
    const gap = h.x - (t.x + t.width);
    if (gap > -10 && gap < range && gap < nearest) nearest = gap;
  }
  return nearest;
}

function knifeIncoming(state) {
  const t = state.turkey;
  for (const h of state.hazards) {
    if (!h.active || h.kind !== 'knife') continue;
    if (h.x > t.x - 40 && h.x < t.x + 260 && Math.abs(h.y - t.y) < 90) return true;
  }
  return false;
}

function autopilot(state, skill) {
  const t = state.turkey;
  const near = hazardAhead(state, 170 * skill);
  let dir = 0;
  let jump = false;
  if (near < Infinity && t.onGround) jump = true;
  if (knifeIncoming(state) && t.onGround) jump = true;
  let corn = null;
  for (const p of state.pickups) {
    if (p.active && (corn === null || p.x < corn.x)) corn = p;
  }
  if (corn) dir = corn.x + 17 > t.x + 32 ? 1 : -1;
  return { dir, mouseX: null, jump };
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'kitchen' && name !== 'caught' && name !== 'escaped') {
    for (let i = 0; i < 5 / STEP; i += 1) world.step(STEP, { dir: 0, mouseX: null }, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'kitchen') {
    // Fast-forward to the kitchen stage, then play a few seconds there.
    state.distance = 950;
    state.score = 1240;
    for (let i = 0; i < 6 / STEP; i += 1) {
      const a = autopilot(state, 1);
      if (world.step(STEP, a, a.jump, false) & EVENT_OVER) break;
    }
    return { screen: state.over ? SCREEN_CAUGHT : SCREEN_PLAY, best: state.score };
  }
  if (name === 'caught') {
    // A clumsy run: never jump, so the farmer closes in and catches the turkey.
    for (let i = 0; i < 600 / STEP; i += 1) {
      if (world.step(STEP, { dir: 0, mouseX: null }, false, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_CAUGHT, best: state.score };
  }
  if (name === 'escaped') {
    // A great run: start near the forest and let the autopilot finish it.
    state.distance = 1420;
    state.score = 3850;
    for (let i = 0; i < 120 / STEP; i += 1) {
      const a = autopilot(state, 1.2);
      if (world.step(STEP, a, a.jump, false) & EVENT_OVER) break;
    }
    return { screen: state.escaped ? SCREEN_ESCAPED : SCREEN_PLAY, best: state.score };
  }
  for (let i = 0; i < 22 / STEP; i += 1) {
    const a = autopilot(state, 1);
    if (world.step(STEP, a, a.jump, false) & EVENT_OVER) break;
  }
  return { screen: state.over ? SCREEN_CAUGHT : SCREEN_PLAY, best: state.score };
}
