// main.js — boot, render loop, mouse and keyboard input for "Wren and the Tide-Lamp".
// One canvas, one loop: the scene paints, the state machine answers, the satchel holds.

import { freshState, useHotspot } from './puzzles.js';
import { drawScene, hotspotAt, liveHotspots, W, H } from './scene.js';
import { itemAt, ITEMS } from './inventory.js';
import { stagedState } from './shots.js';
import {
  ensureAudio,
  startRain,
  clickSound,
  pickupSound,
  purrSound,
  clatterSound,
  unlockSound,
  sparkSound,
  beaconSound,
  hornSound,
  thudSound,
  toggleMute,
  isMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = stagedState() || freshState();
let hover = null;
let focusIdx = -1;
let lastTime = 0;
let audioStarted = false;

/** Sound for a puzzle event tag. */
function playEvent(tag) {
  switch (tag) {
    case 'fish':
    case 'key':
    case 'loot':
      pickupSound();
      break;
    case 'fed':
      purrSound();
      setTimeout(clatterSound, 500);
      break;
    case 'unlocked':
      unlockSound();
      break;
    case 'oiled':
      clickSound();
      break;
    case 'lit':
      sparkSound();
      setTimeout(beaconSound, 350);
      setTimeout(hornSound, 1200);
      break;
    case 'wrong':
    case 'locked':
      thudSound();
      break;
    default:
      clickSound();
  }
}

/** Convert a pointer event to canvas coordinates (canvas is 1280x800, CSS-scaled). */
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

/** The live hotspot list, for Tab cycling and Enter. */
function focusList() {
  return liveHotspots(state);
}

/** Activate a hotspot by id, with the selected item (or empty hands). */
function activate(id) {
  const tag = useHotspot(state, id, state.selected);
  playEvent(tag);
  updateStatus();
}

/** Keep the status line under the canvas in sync with the game. */
function updateStatus() {
  const el = document.getElementById('status');
  if (!el) return;
  if (state.won) {
    el.textContent = 'The beacon burns — the ferry turns for home! Press R to play again.';
  } else if (state.selected) {
    el.textContent = 'Holding: ' + (ITEMS[state.selected]?.name || state.selected) + ' — click a hotspot to use it.';
  } else if (state.lampOiled) {
    el.textContent = 'The lamp is oiled. Strike the flint against it.';
  } else if (state.drawerOpen) {
    el.textContent = 'The map drawer is open. Take the oil and the flint.';
  } else if (state.fishGiven) {
    el.textContent = 'Miso batted the brass key to the floor. Take it, then unlock the map drawer.';
  } else {
    el.textContent = 'Light the tide-lamp before dawn. The ferry is waiting out on black water.';
  }
}

canvas.addEventListener('pointermove', (e) => {
  const p = toCanvas(e);
  hover = hotspotAt(state, p.x, p.y);
  if (!hover) {
    const item = itemAt(state.items, p.x, p.y);
    hover = item ? 'item:' + item : null;
  }
  canvas.style.cursor = hover ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  if (!audioStarted) {
    audioStarted = true;
    ensureAudio();
    startRain();
  }
  const p = toCanvas(e);
  // Satchel first: clicking an object picks it up (or puts it away).
  const item = itemAt(state.items, p.x, p.y);
  if (item) {
    state.selected = state.selected === item ? null : item;
    clickSound();
    updateStatus();
    return;
  }
  // Then the drawer panel's loot button, then the scene hotspots.
  const id = hotspotAt(state, p.x, p.y);
  if (id) {
    activate(id);
  } else {
    state.selected = null;
    updateStatus();
  }
});

document.addEventListener('keydown', (e) => {
  if (!audioStarted) {
    audioStarted = true;
    ensureAudio();
    startRain();
  }
  const list = focusList();
  if (e.key >= '1' && e.key <= '4') {
    const item = state.items[Number(e.key) - 1];
    if (item) {
      state.selected = state.selected === item ? null : item;
      clickSound();
      updateStatus();
    }
    e.preventDefault();
  } else if (e.key === 'Tab') {
    focusIdx = list.length ? (focusIdx + 1) % list.length : -1;
    hover = focusIdx >= 0 ? list[focusIdx].id : null;
    e.preventDefault();
  } else if (e.key === 'Enter') {
    if (focusIdx >= 0 && list[focusIdx]) {
      activate(list[focusIdx].id);
    }
    e.preventDefault();
  } else if (e.key === 'Escape') {
    state.selected = null;
    state.drawerPanel = false;
    updateStatus();
  } else if (e.key === 'r' || e.key === 'R') {
    state = freshState();
    focusIdx = -1;
    hover = null;
    updateStatus();
  } else if (e.key === 'm' || e.key === 'M') {
    toggleMute();
  }
});

/** Main loop: advance the ferry's turn, paint the scene. */
function frame(ts) {
  const t = ts / 1000;
  const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0);
  lastTime = ts;
  if (state.won && state.ferryTurn < 1) {
    state.ferryTurn = Math.min(1, state.ferryTurn + dt / 2.5);
  }
  drawScene(ctx, state, t, {
    hover,
    focusIdx,
    focusOnLoot: focusIdx >= 0 && focusList()[focusIdx]?.id === 'takeDrawerLoot',
    muted: isMuted(),
  });
  requestAnimationFrame(frame);
}

updateStatus();
requestAnimationFrame(frame);

// Test and tooling hook: state snapshot, hotspot centres, and a programmatic select.
// The play-test drives the real game through this; the game itself never calls it.
window.__tidelamp = {
  state: () => ({
    ...state,
    items: [...state.items],
    dialogue: { ...state.dialogue },
  }),
  hotspots: () => liveHotspots(state).map((h) => ({ id: h.id, x: h.x, y: h.y, label: h.label })),
  select: (item) => {
    state.selected = state.items.includes(item) ? item : state.selected;
    updateStatus();
    return state.selected;
  },
  version: 'wren-tide-lamp-v3',
};
