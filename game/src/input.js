// Gobble Dash input: arrows / WASD to steer, Space / Up / click to jump,
// mouse move to steer, P pause, M mute, R restart, Enter / Space to confirm.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;
export const ACTION_MUTE = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas) {
  const keys = new Set();
  const actions = { bits: 0 };
  let mouseX = null;
  let jumpQueued = false;

  function press(code) {
    if (code === 'Space' || code === 'Enter') actions.bits |= ACTION_CONFIRM;
    if (code === 'KeyP' || code === 'Escape') actions.bits |= ACTION_PAUSE;
    if (code === 'KeyM') actions.bits |= ACTION_MUTE;
    if (code === 'KeyR') actions.bits |= ACTION_RESTART;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') jumpQueued = true;
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!e.repeat) press(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    actions.bits |= ACTION_CONFIRM;
    jumpQueued = true;
    mouseX = e.clientX;
  });
  canvas.addEventListener('pointermove', (e) => { mouseX = e.clientX; });

  return {
    takeActions() {
      const bits = actions.bits | (jumpQueued ? ACTION_JUMP : 0);
      actions.bits = 0;
      jumpQueued = false;
      return bits;
    },
    steer() {
      let dir = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) dir -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) dir += 1;
      return { dir, mouseX };
    },
  };
}
