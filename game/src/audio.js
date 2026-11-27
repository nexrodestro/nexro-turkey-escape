// Gobble Dash sounds: every effect is synthesised with WebAudio, no files.
export function createSoundBank() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(gain).connect(c.destination);
    src.start(t);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(280, 0.16, 'sine', 0.1, 620); },
    gobble() { tone(420, 0.09, 'square', 0.07, 300); tone(520, 0.09, 'square', 0.07, 340); tone(380, 0.12, 'square', 0.07, 260); },
    corn() { tone(880, 0.08, 'sine', 0.1); setTimeout(() => tone(1320, 0.1, 'sine', 0.1), 70); },
    pie() { [660, 880, 1100].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.12), i * 80)); },
    hit() { noise(0.2, 0.2); tone(160, 0.25, 'sawtooth', 0.14, 60); },
    knife() { noise(0.12, 0.08); tone(1400, 0.1, 'sine', 0.05, 500); },
    spotted() { tone(220, 0.14, 'square', 0.1, 440); tone(220, 0.14, 'square', 0.1, 440); },
    caught() { [392, 370, 349, 311].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'sawtooth', 0.12), i * 220)); },
    escaped() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 110)); },
  };
}
