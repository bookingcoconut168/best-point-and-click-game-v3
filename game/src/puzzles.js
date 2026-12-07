// puzzles.js — the puzzle chain of "Wren and the Tide-Lamp", a small state machine.
// One story-driven chain, each beat remembered:
//   fish jar -> feed Miso -> key batted down -> unlock map drawer -> oil + flint -> light the beacon.
// Nothing is solved by combining everything with everything: each item has one true home.

import { lookLine, useLine, emptyHandsLine, misoLine, openingLine, winLine } from './dialogue.js';

/** Fresh game state. Every flag is a fact the story remembers. */
export function freshState() {
  return {
    fishTaken: false,
    fishGiven: false,
    keyOnFloor: false,
    keyTaken: false,
    drawerOpen: false,
    drawerPanel: false,
    oilTaken: false,
    flintTaken: false,
    lampOiled: false,
    lanternLit: false,
    won: false,
    items: [],
    selected: null,
    dialogue: openingLine(),
    ferryTurn: 0,
  };
}

/** Inventory helpers: the satchel holds each object once. */
export function addItem(s, item) {
  if (!s.items.includes(item)) s.items.push(item);
}
export function removeItem(s, item) {
  s.items = s.items.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}

/**
 * Use a hotspot. `item` is the selected inventory item id, or null for empty hands.
 * Returns a short event tag the renderer and audio can react to.
 */
export function useHotspot(s, id, item) {
  // The drawer panel's take button is a hotspot of its own.
  if (id === 'takeDrawerLoot') {
    if (s.drawerOpen && !s.oilTaken) {
      addItem(s, 'oil');
      addItem(s, 'flint');
      s.oilTaken = true;
      s.flintTaken = true;
      s.drawerPanel = false;
      s.dialogue = { speaker: 'wren', text: 'Lamp oil and a flint striker, safe in my satchel. Now — the tide-lamp.' };
      return 'loot';
    }
    return 'noop';
  }

  // The brass key on the floor: picked up with empty hands.
  if (id === 'keyFloor') {
    if (s.keyOnFloor && !s.keyTaken) {
      s.keyTaken = true;
      s.keyOnFloor = false;
      addItem(s, 'key');
      s.dialogue = { speaker: 'wren', text: 'The brass key! Heavy, warm from the shop, and exactly the right shape for the map drawer.' };
      return 'key';
    }
    return 'noop';
  }

  // The fish jar: take the dried fish.
  if (id === 'jar') {
    if (!s.fishTaken) {
      s.fishTaken = true;
      addItem(s, 'fish');
      s.dialogue = { speaker: 'wren', text: 'One dried fish, from the jar. Miso is already watching my hand.' };
      return 'fish';
    }
    s.dialogue = lookLine('jar', s);
    return 'look';
  }

  // Feeding Miso is the heart of the chain: she remembers it, and pays in brass.
  if (id === 'cat') {
    if (item === 'fish' && !s.fishGiven) {
      removeItem(s, 'fish');
      s.fishGiven = true;
      s.keyOnFloor = true;
      s.dialogue = useLine('fish', 'cat', s);
      return 'fed';
    }
    if (item) {
      s.dialogue = { speaker: 'miso', text: 'Mrrp. (Miso sniffs it, unimpressed. She has already had her fish; she is done bargaining.)' };
      return 'look';
    }
    s.dialogue = misoLine(s.fishGiven);
    return 'look';
  }

  // The map drawer: the key opens it, and it opens the panel with the loot.
  if (id === 'drawer') {
    if (s.drawerOpen) {
      s.drawerPanel = true;
      s.dialogue = lookLine('drawer', s);
      return 'look';
    }
    if (item === 'key' && s.keyTaken) {
      removeItem(s, 'key');
      s.drawerOpen = true;
      s.drawerPanel = true;
      s.dialogue = useLine('key', 'drawer', s);
      return 'unlocked';
    }
    s.dialogue = emptyHandsLine('drawer', s);
    return 'locked';
  }

  // The tide-lamp: oil first, then the flint's spark. Order matters; the story says so.
  if (id === 'lamp') {
    if (s.won) {
      s.dialogue = lookLine('lamp', s);
      return 'look';
    }
    if (item === 'oil' && !s.lampOiled) {
      removeItem(s, 'oil');
      s.lampOiled = true;
      s.dialogue = useLine('oil', 'lamp', s);
      return 'oiled';
    }
    if (item === 'flint' && s.lampOiled && !s.lanternLit) {
      removeItem(s, 'flint');
      s.lanternLit = true;
      s.won = true;
      s.dialogue = winLine();
      return 'lit';
    }
    if (item) {
      s.dialogue = useLine(item, 'lamp', s);
      return 'wrong';
    }
    s.dialogue = emptyHandsLine('lamp', s);
    return 'look';
  }

  // Look-only hotspots: the window, the shelf, the candle.
  if (item) {
    s.dialogue = useLine(item, id, s);
    return 'wrong';
  }
  s.dialogue = lookLine(id, s);
  return 'look';
}

/** The ferry's turn toward home, 0..1, driven by the win state. */
export function ferryProgress(s) {
  if (!s.won) return 0;
  return Math.min(1, s.ferryTurn);
}
