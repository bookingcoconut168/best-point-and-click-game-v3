// scene.js — the painted bookshop scene of "Wren and the Tide-Lamp".
// Everything is drawn in code on one canvas: the harbour window, the bookshelves,
// the counter with its fish jar, the desk with the map drawer, the brass tide-lamp,
// Wren the bookshop keeper, and Miso the cat. No image files anywhere.

import { drawSatchel, slotRect } from './inventory.js';
import { SPEAKERS } from './dialogue.js';

export const W = 1280;
export const H = 800;
export const SCENE_H = 640;

/** Hotspots: id, centre, radius, label. Order is the Tab-cycle order. */
export const HOTSPOTS = [
  { id: 'window', x: 250, y: 180, r: 95, label: 'Harbour window' },
  { id: 'lamp', x: 578, y: 185, r: 62, label: 'Brass tide-lamp' },
  { id: 'shelf', x: 1060, y: 200, r: 85, label: 'Bookshelf' },
  { id: 'jar', x: 470, y: 440, r: 55, label: 'Jar of dried fish' },
  { id: 'candle', x: 640, y: 452, r: 35, label: 'Candle' },
  { id: 'drawer', x: 868, y: 552, r: 55, label: 'Map drawer' },
  { id: 'cat', x: 1005, y: 545, r: 70, label: 'Miso the cat' },
];

/** The brass key on the floorboards (only after Miso bats it down). */
export const KEY_FLOOR_SPOT = { id: 'keyFloor', x: 930, y: 618, r: 40, label: 'Brass key' };

/** The drawer's take-loot button, shown while the drawer panel is open. */
export const LOOT_BUTTON = { id: 'takeDrawerLoot', x: 490, y: 330, w: 300, h: 54, label: 'Take the lamp oil and flint' };

/** Which hotspots are live right now (the key appears only on the floor). */
export function liveHotspots(s) {
  const list = [...HOTSPOTS];
  if (s.keyOnFloor) list.push(KEY_FLOOR_SPOT);
  if (s.drawerPanel) list.push({ ...LOOT_BUTTON, x: LOOT_BUTTON.x + LOOT_BUTTON.w / 2, y: LOOT_BUTTON.y + LOOT_BUTTON.h / 2, r: 60 });
  return list;
}

/** Hotspot (if any) under canvas point (x, y). The loot button is a rect. */
export function hotspotAt(s, x, y) {
  if (s.drawerPanel) {
    const b = LOOT_BUTTON;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return 'takeDrawerLoot';
  }
  let best = null;
  let bestD = Infinity;
  for (const h of liveHotspots(s)) {
    if (h.id === 'takeDrawerLoot') continue;
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r && d < bestD) {
      best = h.id;
      bestD = d;
    }
  }
  return best;
}

// --- rain: a fixed set of drops, falling forever over the harbour window ---
const RAIN = Array.from({ length: 90 }, (_, i) => ({
  x: 70 + ((i * 137) % 360),
  y: ((i * 89) % 260),
  len: 10 + ((i * 7) % 14),
  speed: 220 + ((i * 53) % 160),
}));

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#2e2620');
  g.addColorStop(0.55, '#3a2f24');
  g.addColorStop(1, '#241c14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
  // Wainscot line and floorboards.
  ctx.fillStyle = '#1d150e';
  ctx.fillRect(0, 600, W, 40);
  ctx.strokeStyle = 'rgba(216, 201, 168, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x - 24, 640);
    ctx.stroke();
  }
  // A braided rug under the desk and the cat.
  ctx.fillStyle = '#6d2f2a';
  ctx.beginPath();
  ctx.ellipse(980, 622, 190, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.beginPath();
  ctx.ellipse(980, 622, 150, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(980, 622, 105, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWindow(ctx, s, t) {
  // Frame.
  ctx.fillStyle = '#171008';
  ctx.fillRect(58, 38, 384, 282);
  // Dusk sky over the harbour.
  const sky = ctx.createLinearGradient(0, 50, 0, 320);
  sky.addColorStop(0, '#1c2a4a');
  sky.addColorStop(0.55, '#4a3a5e');
  sky.addColorStop(1, '#c96a3f');
  ctx.fillStyle = sky;
  ctx.fillRect(70, 50, 360, 258);
  // Moon.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(360, 96, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 234, 208, 0.25)';
  ctx.beginPath();
  ctx.arc(360, 96, 32, 0, Math.PI * 2);
  ctx.fill();
  // Black water with a moon path.
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(70, 210, 360, 98);
  ctx.fillStyle = 'rgba(244, 234, 208, 0.35)';
  for (let i = 0; i < 6; i++) {
    const wob = Math.sin(t * 1.4 + i * 2.1) * 8;
    ctx.fillRect(330 + wob - 26 - i * 2, 222 + i * 13, 52 + i * 6, 3);
  }
  // The ferry: far out at first, turning for home once the beacon burns.
  const turn = s.won ? Math.min(1, s.ferryTurn) : 0;
  const fx = 150 + turn * 90;
  const fy = 252 - turn * 14;
  const fscale = 0.8 + turn * 0.45;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(fscale, fscale);
  ctx.rotate(-turn * 0.12);
  ctx.fillStyle = '#0a0f1c';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-38, -22, 76, 22);
  ctx.fillRect(-14, -36, 26, 14);
  ctx.fillStyle = s.won ? '#ffd76a' : 'rgba(255, 215, 106, 0.55)';
  for (let i = 0; i < 5; i++) ctx.fillRect(-32 + i * 14, -16, 8, 8);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(52, -30, 3.5 + (s.won ? Math.sin(t * 6) * 1 : 0), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Pier, bottom-left of the window.
  ctx.fillStyle = '#0a0f1c';
  ctx.fillRect(70, 288, 120, 20);
  for (let i = 0; i < 4; i++) ctx.fillRect(82 + i * 28, 288, 6, 20);
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.35)';
  ctx.lineWidth = 1;
  for (const d of RAIN) {
    const y = 50 + ((d.y + t * d.speed) % 258);
    ctx.beginPath();
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 3, y + d.len);
    ctx.stroke();
  }
  // Mullions.
  ctx.fillStyle = '#171008';
  ctx.fillRect(246, 50, 8, 258);
  ctx.fillRect(70, 176, 360, 8);
  // Sill.
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(48, 318, 404, 14);
}

function drawLamp(ctx, s, t) {
  // Stand and chain by the window.
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(578, 40);
  ctx.lineTo(578, 118);
  ctx.stroke();
  ctx.strokeStyle = '#5d4a2a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(520, 330);
  ctx.lineTo(578, 150);
  ctx.lineTo(636, 330);
  ctx.stroke();
  // Beacon glow once lit: gold light spilling over the whole shop.
  if (s.lanternLit) {
    const glow = ctx.createRadialGradient(578, 185, 10, 578, 185, 420);
    glow.addColorStop(0, 'rgba(255, 205, 90, 0.55)');
    glow.addColorStop(1, 'rgba(255, 205, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(120, 0, 920, SCENE_H);
    ctx.save();
    ctx.globalAlpha = 0.35 + Math.sin(t * 2.2) * 0.08;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(578, 185);
    ctx.lineTo(300, 50);
    ctx.lineTo(430, 50);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Brass lantern body.
  const flick = s.lanternLit ? Math.sin(t * 7) * 3 : 0;
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.moveTo(548, 150);
  ctx.lineTo(608, 150);
  ctx.lineTo(600, 128);
  ctx.lineTo(556, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = s.lanternLit ? '#ffe9a8' : '#2c2620';
  ctx.beginPath();
  ctx.moveTo(552, 150);
  ctx.lineTo(604, 150);
  ctx.lineTo(600, 232);
  ctx.lineTo(556, 232);
  ctx.closePath();
  ctx.fill();
  if (s.lanternLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(578, 196 + flick, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(552, 150);
  ctx.lineTo(604, 150);
  ctx.lineTo(600, 232);
  ctx.lineTo(556, 232);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(552, 190);
  ctx.lineTo(604, 190);
  ctx.stroke();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath();
  ctx.moveTo(544, 232);
  ctx.lineTo(612, 232);
  ctx.lineTo(600, 246);
  ctx.lineTo(556, 246);
  ctx.closePath();
  ctx.fill();
}

function drawShelves(ctx, s) {
  ctx.fillStyle = '#2a1e12';
  ctx.fillRect(892, 52, 340, 380);
  const rows = [90, 190, 290, 390];
  const palette = ['#7a3b2e', '#2e5d4b', '#3b4a6b', '#8a6d3b', '#5d3a5e', '#a05a2c', '#44606e'];
  rows.forEach((y, ri) => {
    ctx.fillStyle = '#4a3620';
    ctx.fillRect(900, y + 62, 324, 10);
    let x = 906;
    let i = 0;
    while (x < 1210) {
      const w = 14 + ((ri * 31 + i * 17) % 18);
      const lean = (ri + i) % 9 === 4 ? -0.12 : 0;
      ctx.save();
      ctx.translate(x + w / 2, y + 62);
      ctx.rotate(lean);
      ctx.fillStyle = palette[(ri * 3 + i) % palette.length];
      ctx.fillRect(-w / 2, -52, w, 52);
      ctx.fillStyle = 'rgba(255, 235, 190, 0.5)';
      ctx.fillRect(-w / 2 + 2, -40, w - 4, 4);
      ctx.restore();
      x += w + 3;
      i++;
    }
  });
  // Ship in a bottle on the top shelf.
  ctx.fillStyle = 'rgba(200, 225, 240, 0.5)';
  ctx.beginPath();
  ctx.ellipse(1000, 74, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2620';
  ctx.beginPath();
  ctx.moveTo(986, 72);
  ctx.lineTo(1014, 72);
  ctx.lineTo(1000, 58);
  ctx.closePath();
  ctx.stroke();
  // The brass key's hook: empty once Miso has batted it down.
  if (!s.keyTaken && !s.keyOnFloor) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1140, 150, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1140, 159);
    ctx.lineTo(1140, 172);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(1136, 172, 8, 4);
  } else if (!s.keyTaken) {
    // A bare hook, and a small glint where the key used to hang.
    ctx.strokeStyle = '#6b5b40';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1140, 150, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCounter(ctx, s, t) {
  // The counter: warm wood, jars, and the candle.
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(380, 470, 380, 130);
  ctx.fillStyle = '#6d4e2e';
  ctx.fillRect(380, 470, 380, 14);
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(380, 484, 380, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(500, 490);
  ctx.lineTo(500, 600);
  ctx.moveTo(640, 490);
  ctx.lineTo(640, 600);
  ctx.stroke();
  // A stack of books on the counter.
  const bookCols = ['#7a3b2e', '#2e5d4b', '#3b4a6b'];
  bookCols.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(400 + i * 4, 442 - i * 16, 90 - i * 8, 14);
  });
  // The jar of dried fish.
  ctx.fillStyle = 'rgba(210, 225, 235, 0.45)';
  ctx.strokeStyle = '#8fa2b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(448, 408);
  ctx.lineTo(492, 408);
  ctx.lineTo(496, 466);
  ctx.lineTo(444, 466);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(444, 400, 52, 10);
  if (!s.fishTaken) {
    ctx.strokeStyle = '#5d6f7d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(470, 438, 16, 7, -0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(484, 434);
    ctx.lineTo(494, 428);
    ctx.lineTo(494, 442);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#2c3a46';
    ctx.beginPath();
    ctx.arc(458, 436, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The candle, flame flickering.
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(634, 424, 12, 42);
  const fl = 8 + Math.sin(t * 9) * 1.5;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(640, 414, 5, fl, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(640, 417, 2.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 180, 70, 0.18)';
  ctx.beginPath();
  ctx.arc(640, 414, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawDesk(ctx, s) {
  // The desk with the map drawer, right of the counter.
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(800, 500, 160, 100);
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(796, 492, 168, 12);
  // The drawer front: shut, or slid open with charts inside.
  ctx.fillStyle = s.drawerOpen ? '#3a2a16' : '#6d4e2e';
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 2;
  ctx.fillRect(820, 522, 96, 56);
  ctx.strokeRect(820, 522, 96, 56);
  if (s.drawerOpen) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(824, 526, 88, 48);
    ctx.strokeStyle = '#7a5a34';
    ctx.beginPath();
    ctx.moveTo(830, 566);
    ctx.quadraticCurveTo(860, 540, 906, 556);
    ctx.moveTo(836, 548);
    ctx.quadraticCurveTo(868, 572, 900, 536);
    ctx.stroke();
    ctx.fillStyle = '#3b4a6b';
    ctx.beginPath();
    ctx.arc(896, 536, 3, 0, Math.PI * 2);
    ctx.fill();
    // Oil and flint, tucked in the open drawer until taken.
    if (!s.oilTaken) {
      ctx.fillStyle = '#3f7d5a';
      ctx.fillRect(830, 556, 12, 16);
      ctx.fillStyle = '#c89a5a';
      ctx.fillRect(833, 551, 6, 5);
      ctx.fillStyle = '#7d838c';
      ctx.beginPath();
      ctx.moveTo(852, 572);
      ctx.lineTo(858, 556);
      ctx.lineTo(868, 558);
      ctx.lineTo(864, 572);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Brass knob and keyhole.
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(868, 550, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1e10';
    ctx.beginPath();
    ctx.arc(868, 550, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // A rolled chart and an ink pot on the desk top.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.ellipse(828, 490, 26, 7, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e2a3a';
  ctx.fillRect(936, 478, 12, 14);
}

function drawWren(ctx, s, t) {
  // Wren, the bookshop keeper: teal coat, auburn bun, apron — readable by silhouette.
  const bob = Math.sin(t * 1.8) * 1.5;
  const x = 300;
  const y = 430 + bob;
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 168, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat: long teal shape, flaring to the floor.
  ctx.fillStyle = '#2e6b62';
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.quadraticCurveTo(-34, 20, -40, 160);
  ctx.lineTo(40, 160);
  ctx.quadraticCurveTo(34, 20, 14, -58);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#d8c9a8';
  ctx.beginPath();
  ctx.moveTo(-12, -40);
  ctx.lineTo(12, -40);
  ctx.lineTo(22, 120);
  ctx.lineTo(-22, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e6b62';
  ctx.fillRect(-22, 118, 44, 6);
  // Arms: one resting, one gesturing toward the lamp when the beacon is the task.
  ctx.strokeStyle = '#2e6b62';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -44);
  ctx.lineTo(-26, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -44);
  if (s.won) {
    ctx.lineTo(52, -78);
  } else {
    ctx.lineTo(30, 4);
  }
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#e8b98f';
  ctx.beginPath();
  ctx.arc(-26, 10, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s.won ? 54 : 31, s.won ? -80 : 6, 6, 0, Math.PI * 2);
  ctx.fill();
  // Head and auburn bun.
  ctx.fillStyle = '#e8b98f';
  ctx.beginPath();
  ctx.arc(0, -82, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a4a2a';
  ctx.beginPath();
  ctx.arc(0, -88, 20, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -104, 9, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, looking toward the harbour.
  ctx.fillStyle = '#1e2a3a';
  ctx.beginPath();
  ctx.arc(-7, -82, 2, 0, Math.PI * 2);
  ctx.arc(7, -82, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -74, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Brass key on a cord when carried, oil bottle peeking from the satchel pocket.
  if (s.items.includes('key')) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -30, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Name tag under Wren.
  ctx.fillStyle = 'rgba(20, 14, 8, 0.75)';
  ctx.beginPath();
  ctx.roundRect(x - 34, y + 176, 68, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '600 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WREN', x, y + 187);
}

function drawMiso(ctx, s, t) {
  // Miso the cat: orange tabby, curled on the rug by the desk, tail flicking.
  const x = 1005;
  const y = 545;
  const purr = s.fishGiven ? Math.sin(t * 9) * 1.5 : 0;
  ctx.save();
  ctx.translate(x, y + purr);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 52, 58, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail, flicking.
  const wag = Math.sin(t * (s.fishGiven ? 2.2 : 4.5)) * 0.25;
  ctx.strokeStyle = '#d98a3d';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(38, 34);
  ctx.quadraticCurveTo(72, 20 + wag * 30, 66, -18 + wag * 20);
  ctx.stroke();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(66, -18 + wag * 20);
  ctx.lineTo(64, -26 + wag * 20);
  ctx.stroke();
  // Curled body.
  ctx.fillStyle = '#e89a4a';
  ctx.beginPath();
  ctx.ellipse(0, 18, 52, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tabby stripes.
  ctx.strokeStyle = '#b06a28';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16 - 6, -8);
    ctx.quadraticCurveTo(i * 16, 8, i * 16 - 4, 30);
    ctx.stroke();
  }
  // Head, resting on her paws.
  ctx.fillStyle = '#e89a4a';
  ctx.beginPath();
  ctx.arc(-34, -6, 24, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-52, -22);
  ctx.lineTo(-48, -40);
  ctx.lineTo(-38, -26);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-20, -26);
  ctx.lineTo(-14, -40);
  ctx.lineTo(-8, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4c49a';
  ctx.beginPath();
  ctx.moveTo(-49, -25);
  ctx.lineTo(-47, -35);
  ctx.lineTo(-41, -27);
  ctx.closePath();
  ctx.fill();
  // Eyes: green and watchful — half-closed and content once fed.
  ctx.fillStyle = '#3f7d3a';
  if (s.fishGiven) {
    ctx.fillRect(-44, -10, 8, 2);
    ctx.fillRect(-28, -10, 8, 2);
  } else {
    ctx.beginPath();
    ctx.arc(-40, -9, 4, 0, Math.PI * 2);
    ctx.arc(-24, -9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e2a3a';
    ctx.beginPath();
    ctx.arc(-40, -9, 1.8, 0, Math.PI * 2);
    ctx.arc(-24, -9, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nose and whiskers.
  ctx.fillStyle = '#c96a7a';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-28, 0);
  ctx.lineTo(-31, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 234, 208, 0.8)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-52, -2 + i * 4);
    ctx.lineTo(-72, -8 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
  // Name tag.
  ctx.fillStyle = 'rgba(20, 14, 8, 0.75)';
  ctx.beginPath();
  ctx.roundRect(x - 34, y + 66, 68, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffb3c1';
  ctx.font = '600 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MISO', x, y + 77);
}

function drawKeyOnFloor(ctx, t) {
  const glint = 0.6 + Math.sin(t * 3) * 0.4;
  ctx.save();
  ctx.translate(930, 618);
  ctx.rotate(-0.4);
  ctx.strokeStyle = '#e8b64c';
  ctx.fillStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-12, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillRect(-4, -2.5, 26, 5);
  ctx.fillRect(14, 2.5, 4, 8);
  ctx.fillRect(20, 2.5, 4, 6);
  ctx.restore();
  ctx.fillStyle = `rgba(255, 215, 106, ${glint})`;
  ctx.beginPath();
  ctx.arc(930, 618, 26 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHotspotHints(ctx, s, hover, focusIdx, t) {
  const live = liveHotspots(s);
  const pulse = 0.55 + Math.sin(t * 3.2) * 0.3;
  for (let i = 0; i < live.length; i++) {
    const h = live[i];
    if (h.id === 'takeDrawerLoot') continue;
    const isHover = hover === h.id;
    const isFocus = focusIdx === i;
    ctx.save();
    ctx.globalAlpha = isHover || isFocus ? 1 : pulse;
    ctx.strokeStyle = isHover || isFocus ? '#ffd76a' : 'rgba(255, 215, 106, 0.75)';
    ctx.lineWidth = isHover || isFocus ? 3 : 2;
    ctx.setLineDash(isFocus ? [6, 4] : []);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (isHover || isFocus) {
      ctx.fillStyle = 'rgba(20, 14, 8, 0.9)';
      ctx.font = '600 13px Georgia, serif';
      const w = ctx.measureText(h.label).width + 20;
      const lx = Math.max(8, Math.min(W - w - 8, h.x - w / 2));
      const ly = h.y - h.r - 34;
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + w / 2, ly + 13);
    }
  }
}

function drawDialogueBar(ctx, s) {
  ctx.fillStyle = 'rgba(24, 18, 12, 0.95)';
  ctx.fillRect(0, 640, 1280, 76);
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(0, 640, 1280, 3);
  const sp = SPEAKERS[s.dialogue.speaker] || SPEAKERS.wren;
  ctx.fillStyle = sp.color;
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(sp.name.toUpperCase(), 24, 656);
  ctx.fillStyle = '#f4ead0';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, s.dialogue.text, 24, 678, 1232, 22);
  // Hint when an item is in hand.
  if (s.selected) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Holding: ' + s.selected + ' — click a hotspot to use it (Esc to put away)', 1256, 656);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawDrawerPanel(ctx, s) {
  ctx.fillStyle = 'rgba(10, 7, 4, 0.55)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = '#2e2418';
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(400, 180, 480, 220, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Map Drawer', 640, 220);
  ctx.fillStyle = '#f4ead0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Charts of the harbour, smelling of salt and ink.', 640, 252);
  ctx.fillText('Tucked among them: a bottle of lamp oil', 640, 278);
  ctx.fillText('and a flint striker, both still good.', 640, 302);
  const b = LOOT_BUTTON;
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2c1e10';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Take the oil and flint', 640, b.y + 28);
}

function drawFinale(ctx, s, t) {
  if (!s.won) return;
  const glow = ctx.createLinearGradient(0, 0, 0, 200);
  glow.addColorStop(0, 'rgba(255, 205, 90, 0.22)');
  glow.addColorStop(1, 'rgba(255, 205, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 200);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
  ctx.beginPath();
  ctx.roundRect(340, 60, 600, 84, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = '700 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The beacon burns — the ferry turns for home!', 640, 92);
  ctx.fillStyle = '#f4ead0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Tide Street kept its promise to the sea.  Press R to play again.', 640, 122);
}

/** Draw one frame. `ui` carries hover hotspot id and focused hotspot index. */
export function drawScene(ctx, s, t, ui) {
  ctx.clearRect(0, 0, W, H);
  drawWall(ctx);
  drawWindow(ctx, s, t);
  drawShelves(ctx, s);
  drawLamp(ctx, s, t);
  drawCounter(ctx, s, t);
  drawDesk(ctx, s);
  if (s.keyOnFloor) drawKeyOnFloor(ctx, t);
  drawWren(ctx, s, t);
  drawMiso(ctx, s, t);
  drawHotspotHints(ctx, s, ui.hover, ui.focusIdx, t);
  if (s.drawerPanel) drawDrawerPanel(ctx, s);
  drawFinale(ctx, s, t);
  drawDialogueBar(ctx, s);
  drawSatchel(ctx, s.items, s.selected, t);
  // Mute note, top-right corner.
  ctx.fillStyle = 'rgba(244, 234, 208, 0.65)';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(ui.muted ? 'M — sound off' : 'M — mute', 1256, 12);
}
