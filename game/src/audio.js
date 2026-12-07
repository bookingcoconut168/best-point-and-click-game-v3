// audio.js — every sound in the game, synthesized live with the Web Audio API.
// No sound files: rain, purrs, clicks, clunks, sparks and the ferry's horn are all oscillators
// and filtered noise, built at run time. Safe to call before any gesture: the context is
// created lazily on the first user interaction, and every call is guarded.

let ctx = null;
let muted = false;
let rainNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (rainNodes) rainNodes.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

/** Create (or return) the shared AudioContext. Call from a user gesture. */
export function ensureAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch {
    /* audio is garnish; never break the game */
  }
}

function noiseBurst(dur, vol, filterFreq, when = 0) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(t0);
  } catch {
    /* audio is garnish; never break the game */
  }
}

/** UI click: a soft wooden tick. */
export function clickSound() {
  tone(620, 0.07, 'triangle', 0.12);
}

/** Picking something up: a little two-note lift. */
export function pickupSound() {
  tone(440, 0.09, 'sine', 0.14);
  tone(660, 0.12, 'sine', 0.12, 0.07);
}

/** Miso's purr: a low trembling hum. */
export function purrSound() {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  try {
    const t0 = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    const lfo = c.createOscillator();
    const lg = c.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 55;
    lfo.type = 'sine';
    lfo.frequency.value = 24;
    lg.gain.value = 0.05;
    lfo.connect(lg);
    lg.connect(g.gain);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    lfo.start(t0);
    o.stop(t0 + 1.15);
    lfo.stop(t0 + 1.15);
  } catch {
    /* garnish */
  }
}

/** The brass key clattering to the floorboards. */
export function clatterSound() {
  noiseBurst(0.12, 0.25, 2400);
  tone(1240, 0.1, 'square', 0.05, 0.02);
  tone(980, 0.14, 'square', 0.04, 0.09);
}

/** The map drawer unlocking: a soft mechanical click-clunk. */
export function unlockSound() {
  tone(180, 0.08, 'square', 0.1);
  noiseBurst(0.08, 0.18, 900, 0.07);
  tone(320, 0.12, 'triangle', 0.1, 0.12);
}

/** The flint striking: a bright crackle, then the wick catching. */
export function sparkSound() {
  noiseBurst(0.06, 0.3, 5200);
  noiseBurst(0.05, 0.22, 3800, 0.08);
  tone(880, 0.5, 'sine', 0.06, 0.12, 1320);
}

/** The beacon lit: a warm rising chime. */
export function beaconSound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, 'sine', 0.1, i * 0.12));
}

/** The ferry's horn, low over the water, when it turns for home. */
export function hornSound() {
  tone(196, 1.1, 'sawtooth', 0.07, 0, 185);
  tone(147, 1.1, 'sawtooth', 0.05, 0.1, 139);
}

/** A wrong-use thud: low, flat, forgiving. */
export function thudSound() {
  tone(120, 0.12, 'sine', 0.12, 0, 90);
}

/** Start the rain ambience: looped filtered noise, very quiet, under everything. */
export function startRain() {
  if (muted) return;
  const c = ensureAudio();
  if (!c || rainNodes) return;
  try {
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const g = c.createGain();
    g.gain.value = 0.05;
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start();
    rainNodes = { src, gain: g };
  } catch {
    /* garnish */
  }
}
