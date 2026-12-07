// inventory.js — the satchel strip: slots, selection, and canvas-drawn icons.
// Every icon is painted in code; no image files exist in this game.

export const ITEMS = {
  fish: { name: 'Dried fish', key: '1' },
  key: { name: 'Brass key', key: '2' },
  oil: { name: 'Lamp oil', key: '3' },
  flint: { name: 'Flint striker', key: '4' },
};

/** Satchel strip geometry, in canvas coordinates (canvas is 1280x800). */
export const SATCHEL = { x: 880, y: 726, slot: 76, gap: 12, h: 64 };

/** Screen rect of slot i (0-based) in the satchel strip. */
export function slotRect(i) {
  return { x: SATCHEL.x + i * (SATCHEL.slot + SATCHEL.gap), y: SATCHEL.y, w: SATCHEL.slot, h: SATCHEL.h };
}

/** Which slot, if any, holds canvas point (x, y). Returns the item id or null. */
export function itemAt(items, x, y) {
  for (let i = 0; i < items.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return items[i];
  }
  return null;
}

/** Draw one item's icon into the given rect. All shapes are canvas paths. */
export function drawIcon(ctx, id, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  if (id === 'fish') {
    // A dried fish: silver body, tail, eye, gill lines.
    ctx.fillStyle = '#c9d4de';
    ctx.strokeStyle = '#5d6f7d';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 18, cy + 2);
    ctx.lineTo(cx + 32, cy - 8);
    ctx.lineTo(cx + 32, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2c3a46';
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8fa2b0';
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 7);
    ctx.lineTo(cx - 2, cy + 7);
    ctx.moveTo(cx + 4, cy - 7);
    ctx.lineTo(cx + 4, cy + 7);
    ctx.stroke();
  } else if (id === 'key') {
    // A brass key: ring bow, shaft, two teeth.
    ctx.fillStyle = '#e8b64c';
    ctx.strokeStyle = '#8a6420';
    ctx.beginPath();
    ctx.arc(cx - 14, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 14, cy, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(cx - 5, cy - 3, 30, 6);
    ctx.strokeRect(cx - 5, cy - 3, 30, 6);
    ctx.fillRect(cx + 16, cy + 3, 5, 10);
    ctx.fillRect(cx + 24, cy + 3, 5, 7);
  } else if (id === 'oil') {
    // A lamp-oil bottle: green glass, cork, amber oil.
    ctx.fillStyle = '#3f7d5a';
    ctx.strokeStyle = '#1e4d33';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 6);
    ctx.quadraticCurveTo(cx - 15, cy + 16, cx - 8, cy + 18);
    ctx.lineTo(cx + 8, cy + 18);
    ctx.quadraticCurveTo(cx + 15, cy + 16, cx + 13, cy - 6);
    ctx.lineTo(cx + 6, cy - 14);
    ctx.lineTo(cx - 6, cy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(cx - 9, cy + 2, 18, 14);
    ctx.fillStyle = '#c89a5a';
    ctx.fillRect(cx - 6, cy - 20, 12, 7);
    ctx.strokeRect(cx - 6, cy - 20, 12, 7);
  } else if (id === 'flint') {
    // A flint striker: grey knapped stone and a steel striker bar.
    ctx.fillStyle = '#7d838c';
    ctx.strokeStyle = '#3c4048';
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 12);
    ctx.lineTo(cx - 14, cy - 12);
    ctx.lineTo(cx + 2, cy - 18);
    ctx.lineTo(cx + 14, cy - 4);
    ctx.lineTo(cx + 8, cy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy + 20);
    ctx.lineTo(cx + 22, cy + 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx + 24, cy + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the whole satchel strip: label, slots, icons, selection ring. */
export function drawSatchel(ctx, items, selected, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 12, 0.92)';
  ctx.fillRect(0, 716, 1280, 84);
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(0, 716, 1280, 3);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL  —  click an object, then click where to use it  ·  1–4 select · Tab cycles · Esc puts away', 24, 758);
  ctx.fillStyle = '#8a7a5c';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Wren and the Tide-Lamp', 24, 780);
  for (let i = 0; i < 4; i++) {
    const r = slotRect(i);
    ctx.fillStyle = 'rgba(216, 201, 168, 0.10)';
    ctx.strokeStyle = selected && items[i] === selected ? '#ffd76a' : '#6b5b40';
    ctx.lineWidth = selected && items[i] === selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    if (items[i]) {
      drawIcon(ctx, items[i], r.x, r.y, r.w, r.h);
      ctx.fillStyle = '#d8c9a8';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[items[i]].name, r.x + r.w / 2, r.y + r.h - 6);
      if (items[i] === selected) {
        ctx.fillStyle = '#ffd76a';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText('IN HAND', r.x + r.w / 2, r.y - 8);
      }
    } else {
      ctx.fillStyle = 'rgba(216, 201, 168, 0.35)';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', r.x + r.w / 2, r.y + r.h / 2 + 4);
    }
  }
  ctx.restore();
}
