// shots.js — stage the game into a real playable state for each screenshot.
// `?shot=cover|fish|drawer|finale` sets up the state machine exactly as if the player
// had played to that beat, so a screenshot is a true render of the game's own code.
// The game stays fully playable from any staged state: nothing is faked, only the
// state is advanced.

import { freshState, addItem } from './puzzles.js';

/** The four staged states, by shot name. */
export const SHOTS = {
  // Cover: the full scene — Wren, Miso, hotspots, a dialogue line, and two objects
  // (lamp oil and flint) sitting in the satchel strip.
  cover: (s) => {
    s.fishTaken = true;
    s.fishGiven = true;
    s.keyTaken = true;
    s.drawerOpen = true;
    s.oilTaken = true;
    s.flintTaken = true;
    addItem(s, 'oil');
    addItem(s, 'flint');
    s.dialogue = {
      speaker: 'wren',
      text: 'Lamp oil and a flint striker, safe in my satchel. Now — the tide-lamp.',
    };
    return s;
  },
  // Fish: the moment Miso has been fed and bats the brass key off the shelf.
  fish: (s) => {
    s.fishTaken = true;
    s.fishGiven = true;
    s.keyOnFloor = true;
    s.dialogue = {
      speaker: 'miso',
      text: 'Mrrp! (She eats the dried fish in three neat bites, then stretches, saunters to the shelf — and bats the brass key clean off it. It clatters to the floor.)',
    };
    return s;
  },
  // Drawer: the map drawer unlocked and open, oil and flint waiting inside.
  drawer: (s) => {
    s.fishTaken = true;
    s.fishGiven = true;
    s.keyTaken = true;
    s.drawerOpen = true;
    s.drawerPanel = true;
    addItem(s, 'key');
    // The key is spent unlocking; keep it in the satchel for the shot's story.
    s.dialogue = {
      speaker: 'wren',
      text: 'The brass key turns with a soft click. The map drawer slides open — lamp oil and a flint striker, tucked among the charts.',
    };
    return s;
  },
  // Finale: the beacon lit, the ferry turning for home.
  finale: (s) => {
    s.fishTaken = true;
    s.fishGiven = true;
    s.keyTaken = true;
    s.drawerOpen = true;
    s.oilTaken = true;
    s.flintTaken = true;
    s.lampOiled = true;
    s.lanternLit = true;
    s.won = true;
    s.ferryTurn = 1;
    s.dialogue = {
      speaker: 'ferry',
      text: 'The beacon burns, the ferry turns for home — and Tide Street’s little bookshop kept its promise to the sea.',
    };
    return s;
  },
};

/** Read ?shot= from the page URL and stage a fresh state for it. Returns null when absent/unknown. */
export function stagedState() {
  let name = null;
  try {
    // Primary: ?shot= in the URL. Fallback: window.__shot, for contexts with no
    // query string (a data: URL in the sandboxed play-test rig sets it via CDP
    // before the page loads). Either way the staged state is identical.
    name = new URLSearchParams(window.location.search).get('shot') || window.__shot || null;
  } catch {
    name = null;
  }
  if (!name || !SHOTS[name]) return null;
  return SHOTS[name](freshState());
}
