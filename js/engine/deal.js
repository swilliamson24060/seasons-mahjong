import { freeTiles, keyOf } from './layout.js';
import { MATCH } from './tiles.js';
import { chainDelay, layChains } from './chains.js';

// Dealing so that every board can be won. A deal first plays the board with
// blank tiles, taking any two free tiles at a time, and then gives each pair
// it took one pair of faces: taking the pairs in the same order wins.
//
// A board with two sides turns over after turnAt matches. The pairs taken
// before the turn match on both sides, and the pairs taken after it match on
// the second side, their first faces paired at random, so each side on its
// own is a full, normal set. A player who peeks and takes pairs that match on
// both sides before the turn meets no lost souls; the rest is a new board,
// paired up afresh.
//
// A board with ice (ice.js) is played through only ever taking a frozen tile
// once enough pairs have been taken to thaw it, so the order wins through
// the thaw. ice gives each tile the matches still to make before it thaws.
//
// A board can prefer some free tiles to others as it is played through:
// prefer, given the free tiles, the tiles present and the pairs taken so
// far, puts them in the order to try them in, as the board of gold rings
// takes a ring at a time (rings.js), so that a ring's tiles are paired with
// each other, and the board of the swan pairs a tile with its reflection
// now and then (swans.js).
//
// A board whose tiles arrive as it's played, as Independence Day's fire
// engine rolls in a column at a time (rolling.js), is played through with
// each tile off the board until it arrives: arrive gives the matches after
// which it does, 0 for a tile there from the start. Until then it holds
// nothing down and can't be taken.
//
// A board with tiles in chains, as Independence Day's Lady Liberty has
// (chains.js), is played through never taking a tile in chains in its first
// pairs, nor two tiles in chains together, and its faces are laid on its
// order so that each tile in chains is in the second pair of its kind, the
// first coming before it: chains gives the tiles in chains, 1 for each.
// Such a board has one side.
//
// sides holds the pairs of faces for each side. Returns { sides, order }:
// each side's faces, filled in where tiles are present, and the order the
// deal was made in. Null if the places themselves cannot all be taken, as
// with two tiles left one on top of the other.
export function deal(L, sides, r, { present = new Uint8Array(L.count).fill(1), turnAt = Infinity, ice = null, prefer = null, arrive = null, chains = null } = {}) {
  const order = blankOrder(L, present, r, 20000, chains ? chainDelay(L.count, chains, ice) : ice, prefer, arrive, chains);
  if (!order) return null;
  for (const pairs of sides) {
    if (pairs.length !== order.length) throw new Error(`${L.name} needs ${order.length} pairs, not ${pairs.length}`);
  }
  const before = order.slice(0, turnAt);
  const after = order.slice(turnAt);
  const out = sides.map(() => new Int16Array(L.count).fill(-1));
  const pairs = chains ? layChains(order, r.shuffle(sides[0].slice()), chains, r) : r.shuffle(sides[0].slice());
  if (!pairs) return null;
  place(out[0], before.concat(regroup(after, r)), pairs);
  if (sides.length > 1) place(out[1], after.concat(before), r.shuffle(sides[1].slice()));
  return { sides: out, order };
}

function place(faces, places, pairs) {
  pairs.forEach(([a, b], k) => {
    faces[places[k][0]] = a;
    faces[places[k][1]] = b;
  });
}

// Pairs up the tiles of some pairs afresh, at random.
function regroup(pairs, r) {
  const tiles = r.shuffle(pairs.flat());
  const out = [];
  for (let k = 0; k < tiles.length; k += 2) out.push([tiles[k], tiles[k + 1]]);
  return out;
}

// The safe shuffle: deals the tiles still on the board onto the same places
// again, so that the board can be won. side is the side in play, and ahead
// the matches still to come before the tiles turn over. Before the turn both
// sides are dealt again; the second keeps its faces, but for one each of any
// kinds left with an odd number, which are made into pairs. After the turn
// only the side in play is dealt again. ice, on a board with it, gives the
// matches each tile still needs to thaw, prefer, on a board that has it,
// the tiles to deal first, as deal() takes them, arrive, on a board whose
// tiles arrive as it's played, when each still to come does, counted from
// now, those tiles being among the present ones to deal, and chains, on a
// board with tiles in chains, those still in them, which stay where they
// are, each dealt a kind whose other pair is still on the board, to go
// first. Returns { sides, order }, with every side whole.
export function redeal(L, sides, side, ahead, present, r, ice = null, prefer = null, arrive = null, chains = null) {
  const both = sides.length > 1 && side === 0 && ahead > 0;
  const dealt = both
    ? deal(L, [pairsOf(sides[0], present), pairsOf(sides[1], present, true)], r, { present, turnAt: ahead, ice, prefer, arrive })
    : deal(L, [pairsOf(sides[side], present)], r, { present, ice, prefer, arrive, chains });
  if (!dealt) return null;
  const out = sides.map((faces) => Int16Array.from(faces));
  (both ? [0, 1] : [side]).forEach((s, k) => {
    for (let i = 0; i < L.count; i++) if (present[i]) out[s][i] = dealt.sides[k][i];
  });
  return { sides: out, order: dealt.order };
}

// The pairs of faces that one side of the present tiles makes. With odd,
// one each of any kinds left with an odd number are paired with each other,
// the second taking the first one's face.
function pairsOf(faces, present, odd = false) {
  const byKind = new Map();
  for (let i = 0; i < faces.length; i++) {
    if (!present[i]) continue;
    const k = MATCH[faces[i]];
    if (!byKind.has(k)) byKind.set(k, []);
    byKind.get(k).push(faces[i]);
  }
  const pairs = [];
  const spare = [];
  for (const list of byKind.values()) {
    if (list.length % 2) {
      if (!odd) throw new Error('A kind has an odd number of tiles left');
      spare.push(list.pop());
    }
    for (let k = 0; k < list.length; k += 2) pairs.push([list[k], list[k + 1]]);
  }
  for (let k = 0; k < spare.length; k += 2) pairs.push([spare[k], spare[k]]);
  return pairs;
}

// An order for taking every present tile two free tiles at a time, faces
// ignored, and with ice, a frozen tile only once it has thawed. Taking a
// tile never pins another down, and ice only ever thaws, so a random walk
// nearly always gets through, and the search only has to back out of the
// odd dead end. prefer, if given, orders the free tiles to try (deal() says
// how). A prefer that keeps a state of its own along the order, as the
// sandcastle's tide and the footprints' crab do, gives it as prefer.key(m),
// as of the order's m-th pair, so that a dead end is remembered with it: the
// same tiles left with the tide or the crab elsewhere may not be one. With
// arrive, a tile is off the board until it arrives, holding nothing down;
// arriving, it may pin others down, so the search backs out more often. A
// dead end is remembered by the tiles left, which say how many pairs have
// been taken, and so which have arrived. With apart, two of its tiles are
// never taken together, as two tiles in chains aren't. Null if there is no
// such order, or none was found within the budget.
export function blankOrder(L, start, r, budget = 20000, ice = null, prefer = null, arrive = null, apart = null) {
  const present = Uint8Array.from(start);
  const here = arrive ? new Uint8Array(L.count) : present; // the tiles on the board: not yet taken, and arrived
  const order = [];
  const dead = new Set();
  let steps = 0;
  const walk = (left) => {
    if (left === 0) return true;
    if (++steps > budget) return false;
    const stateful = prefer !== null && typeof prefer.key === 'function';
    let key = keyOf(present);
    if (!stateful && dead.has(key)) return false;
    const taken = order.length;
    if (arrive) for (let i = 0; i < L.count; i++) here[i] = present[i] && arrive[i] <= taken ? 1 : 0;
    const shuffled = r.shuffle(freeTiles(L, here).filter((i) => ice === null || ice[i] <= taken));
    const free = prefer ? prefer(shuffled, here, order) : shuffled;
    if (stateful) {
      key += `|${prefer.key(taken)}`;
      if (dead.has(key)) return false;
    }
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        const a = free[i];
        const b = free[j];
        if (apart && apart[a] && apart[b]) continue;
        present[a] = present[b] = 0;
        order.push([a, b]);
        if (walk(left - 2)) return true;
        order.pop();
        present[a] = present[b] = 1;
        if (steps > budget) return false;
      }
    }
    dead.add(key);
    return false;
  };
  let left = 0;
  for (const p of present) left += p;
  return walk(left) ? order : null;
}
