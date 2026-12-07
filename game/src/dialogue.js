// dialogue.js — every spoken line in "Wren and the Tide-Lamp", and what Miso remembers.
// Miso the cat keeps one memory: whether Wren has fed her. Her lines change once she has.
// Wren speaks for the shop; the lamp, the rain, the candle and the ferry answer through her too.

export const SPEAKERS = {
  wren: { name: 'Wren', color: '#ffd9a0' },
  miso: { name: 'Miso', color: '#ffb3c1' },
  lamp: { name: 'The tide-lamp', color: '#ffe9a8' },
  ferry: { name: 'The ferry', color: '#bfe3ff' },
};

/** Opening line, shown the moment the game boots. */
export function openingLine() {
  return {
    speaker: 'wren',
    text: 'Dusk already, and the ferry is out on black water. I must light the tide-lamp before dawn — but the lamp is dry, the map drawer is locked, and only Miso knows where the brass key went.',
  };
}

/** What Miso says. She remembers being fed; a fed cat talks differently. */
export function misoLine(fed) {
  if (fed) {
    return {
      speaker: 'miso',
      text: 'Mrrp. (She bumps your hand with her head, purring like a small engine. The key she batted off the shelf glints on the floorboards — a thank-you, in her own way.)',
    };
  }
  return {
    speaker: 'miso',
    text: 'Mrrp? (Miso watches you with huge green eyes, then looks pointedly at the jar of dried fish on the counter. She knows exactly where the brass key is. She is not telling.)',
  };
}

/** Wren's line when the player looks at or uses something, by hotspot id and game state. */
export function lookLine(id, s) {
  switch (id) {
    case 'window':
      if (s.won) return { speaker: 'ferry', text: 'The ferry turns for home, its lights answering the beacon. Dawn will find the pier.' };
      return { speaker: 'wren', text: 'Rain on the harbour glass. Somewhere out there the ferry is feeling its way home through the dark.' };
    case 'shelf':
      if (s.keyTaken) return { speaker: 'wren', text: 'Old atlases and a ship in a bottle. The brass key is gone from its hook — it is in my pocket now.' };
      if (s.keyOnFloor) return { speaker: 'wren', text: 'The shelf where the brass key hung. Miso batted it down; it is on the floor by the desk.' };
      return { speaker: 'wren', text: 'The brass key used to hang on that shelf, beside the ship in a bottle. Miso has been staring at it all evening.' };
    case 'jar':
      if (s.fishTaken) return { speaker: 'wren', text: 'The empty jar. One dried fish was all it took to buy a cat’s cooperation.' };
      return { speaker: 'wren', text: 'A jar of dried fish on the counter. Miso has been circling it since noon.' };
    case 'cat':
      return misoLine(s.fishGiven);
    case 'drawer':
      if (s.drawerOpen) return { speaker: 'wren', text: 'The map drawer, open at last. Charts of the harbour, and tucked inside them — lamp oil and a flint striker.' };
      if (s.keyTaken) return { speaker: 'wren', text: 'The map drawer is locked. But I have the brass key now.' };
      return { speaker: 'wren', text: 'The map drawer, locked tight. The key hung on the shelf — until Miso took an interest in it.' };
    case 'lamp':
      if (s.won) return { speaker: 'lamp', text: 'The beacon burns gold over Tide Street. The ferry has seen it. Home, at last.' };
      if (s.lanternLit) return { speaker: 'lamp', text: 'The beacon burns! Gold light pours over the harbour.' };
      if (s.lampOiled) return { speaker: 'wren', text: 'The lamp is oiled and ready. One strike of the flint and the beacon will burn.' };
      return { speaker: 'lamp', text: 'The brass tide-lamp hangs dark and dry. No oil, no flame — and a ferry out on black water.' };
    case 'candle':
      return { speaker: 'wren', text: 'One candle against the dusk. It is not enough to guide a ferry home.' };
    case 'keyFloor':
      return { speaker: 'wren', text: 'The brass key, on the floorboards where Miso batted it. Clever cat.' };
    default:
      return { speaker: 'wren', text: 'A quiet bookshop at dusk.' };
  }
}

/** Lines for using an item on a hotspot, or for a failed attempt. */
export function useLine(item, id, s) {
  if (id === 'cat' && item === 'fish') {
    return { speaker: 'miso', text: 'Mrrp! (She eats the dried fish in three neat bites, then stretches, saunters to the shelf — and bats the brass key clean off it. It clatters to the floor.)' };
  }
  if (id === 'drawer' && item === 'key') {
    return { speaker: 'wren', text: 'The brass key turns with a soft click. The map drawer slides open — lamp oil and a flint striker, tucked among the charts.' };
  }
  if (id === 'lamp' && item === 'oil') {
    return { speaker: 'wren', text: 'Oil glugs into the brass reservoir. The wick drinks it up. Now — a spark.' };
  }
  if (id === 'lamp' && item === 'flint') {
    return { speaker: 'lamp', text: 'The flint strikes — a spark catches the wick — and the tide-lamp blooms gold! Out on the water, the ferry turns for home.' };
  }
  if (item === 'fish') return { speaker: 'wren', text: 'The dried fish is for Miso. She is the only one here who eats fish.' };
  if (item === 'key') return { speaker: 'wren', text: 'The brass key fits one lock in this shop: the map drawer.' };
  if (item === 'oil') return { speaker: 'wren', text: 'The oil belongs in the tide-lamp, nowhere else.' };
  if (item === 'flint') return { speaker: 'wren', text: 'The flint needs the oiled lamp to strike against. Dry brass gives no flame.' };
  return { speaker: 'wren', text: 'That does not belong there.' };
}

/** Line when the player clicks a hotspot with empty hands and nothing happens yet. */
export function emptyHandsLine(id, s) {
  if (id === 'cat' && !s.fishGiven) {
    return { speaker: 'wren', text: 'Miso twitches her tail. She wants the dried fish from the jar first — cats drive a hard bargain.' };
  }
  if (id === 'drawer' && !s.drawerOpen) {
    return { speaker: 'wren', text: 'Locked. I need the brass key — and only Miso knows where it went.' };
  }
  if (id === 'lamp' && !s.lampOiled) {
    return { speaker: 'wren', text: 'The lamp is dry as bone. Lamp oil first — it should be in the map drawer.' };
  }
  if (id === 'lamp' && s.lampOiled && !s.lanternLit) {
    return { speaker: 'wren', text: 'Oiled and waiting. Strike the flint against it.' };
  }
  return lookLine(id, s);
}

/** The win banner line, shown over the finale. */
export function winLine() {
  return { speaker: 'ferry', text: 'The beacon burns, the ferry turns for home — and Tide Street’s little bookshop kept its promise to the sea.' };
}
