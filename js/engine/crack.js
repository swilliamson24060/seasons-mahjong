import { seeded } from './rng.js';

// The crack, on Independence Day's Liberty Bell: the bell's famous crack
// creeps up it from its lip, a place every `every` matches, a row up at a
// time, zigzagging a tile one way and then the other as a crack runs, to
// its crown. The tile at its tip, the topmost still standing at the place
// it has reached, is the one to take: a pair with it drills the crack
// there, stopping it, as the bell's founders drilled its crack to stop it
// spreading, for points. A crack that climbs past the crown before it's
// drilled cracks the bell through, for nothing. Either way, a new hairline
// crack starts at the lip `every` matches later, at a place there chosen
// from the board's seed. A place with nothing left standing on it the
// crack runs through at once, so that its tip is always a tile, until
// nothing is left at the lip to crack.
//
// The crack changes nothing about which tiles can be taken, so the solver
// and a shuffle's new deal need know nothing of it to win. The deal is
// played through with it on the bell (drilling, below), so that its own
// order drills the cracks it can, and the hints drill one when they can.
//
// The shape of the bell, { every, lip, crown }: the matches a crack stays
// at a place, and the rows, in half tiles, of the bell's lip, where cracks
// start, and of its crown, the last a crack climbs.
//
// The bell: { crack, waitIn, begun }: the crack climbing it, or null while
// there's none; the matches until the next starts, while there's none, or
// 0 with nothing left at the lip for another; and the cracks begun so far. A crack: { line, at, tip, since }: the
// places it climbs, each [x, y] in half tiles, from the lip up; the one
// its tip has reached; the tile there; and the matches since it got there.

// The tiles at each place on the board, by [x, y] in half tiles, the
// topmost first.
const PLACES = new WeakMap();
function placesOf(L) {
  let places = PLACES.get(L);
  if (!places) {
    places = new Map();
    for (let i = 0; i < L.count; i++) {
      const key = `${L.x[i]},${L.y[i]}`;
      if (!places.has(key)) places.set(key, []);
      places.get(key).push(i);
    }
    for (const tiles of places.values()) tiles.sort((a, b) => L.z[b] - L.z[a]);
    PLACES.set(L, places);
  }
  return places;
}

// The topmost tile still standing at a place, or -1.
export function topAt(L, present, [x, y]) {
  for (const i of placesOf(L).get(`${x},${y}`) || []) if (present[i]) return i;
  return -1;
}

// The line a crack climbs from [x, lip] up to the crown's row: a row up at
// a time, to a place a tile to one side, or else straight up, or else a
// tile to the other side, wherever the board has one, the side it goes to
// first changing with every row, as a crack zigzags.
export function lineFrom(L, x, lip, crown, dir) {
  const places = placesOf(L);
  const line = [[x, lip]];
  for (let y = lip - 2; y >= crown; y -= 2) {
    const next = [x + 2 * dir, x, x - 2 * dir].find((nx) => places.has(`${nx},${y}`));
    if (next === undefined) break;
    x = next;
    dir = -dir;
    line.push([x, y]);
  }
  return line;
}

// A crack's tip run on from place `at`, through any with nothing left
// standing on it, to the first with a tile: { at, tip }; or null, past the
// crown.
function reach(L, present, line, at) {
  for (; at < line.length; at++) {
    const tip = topAt(L, present, line[at]);
    if (tip >= 0) return { at, tip };
  }
  return null;
}

// The n-th crack, starting at the lip, at a place with a tile still
// standing on it, chosen from the board's seed, and the way it zigzags
// first; or null, with nothing left at the lip.
export function startCrack(L, present, { lip, crown }, n, seed) {
  const starts = [];
  for (const key of placesOf(L).keys()) {
    const [x, y] = key.split(',').map(Number);
    if (y === lip && topAt(L, present, [x, y]) >= 0) starts.push(x);
  }
  if (!starts.length) return null;
  starts.sort((a, b) => a - b);
  const r = seeded((seed ^ 0x3c6ef372 ^ Math.imul(n, 0x9e3779b1)) >>> 0);
  const x = starts[Math.floor(r() * starts.length)];
  const line = lineFrom(L, x, lip, crown, r() < 0.5 ? 1 : -1);
  const got = reach(L, present, line, 0);
  return got && { line, at: got.at, tip: got.tip, since: 0 };
}

// The bell as the board starts, its first crack starting at the lip.
export function firstBell(L, present, shape, seed) {
  const crack = startCrack(L, present, shape, 1, seed);
  return { crack, waitIn: 0, begun: crack ? 1 : 0 };
}

// The bell after a pair is taken, `present` as it is once the pair is gone:
// its crack drilled, if the pair took the tile at its tip; or else, once
// the crack has been at its place `every` matches, crept on to the next,
// past the crown cracking the bell through; or else with no crack, a match
// nearer the next, which starts at the lip, unless nothing is left there.
// Returns { bell, drilled, through, started, crept }.
export function crackAfter(L, present, bell, a, b, { every, lip, crown }, seed) {
  const { crack, waitIn, begun } = bell;
  const told = { drilled: false, through: false, started: false, crept: false };
  if (crack && (crack.tip === a || crack.tip === b)) return { ...told, bell: { crack: null, waitIn: every, begun }, drilled: true };
  if (crack) {
    if (crack.since + 1 < every) return { ...told, bell: { ...bell, crack: { ...crack, since: crack.since + 1 } } };
    const got = reach(L, present, crack.line, crack.at + 1);
    if (!got) return { ...told, bell: { crack: null, waitIn: every, begun }, through: true };
    return { ...told, bell: { ...bell, crack: { ...crack, at: got.at, tip: got.tip, since: 0 } }, crept: true };
  }
  if (waitIn === 0) return { ...told, bell };
  if (waitIn > 1) return { ...told, bell: { ...bell, waitIn: waitIn - 1 } };
  const next = startCrack(L, present, { lip, crown }, begun + 1, seed);
  if (!next) return { ...told, bell: { ...bell, waitIn: 0 } };
  return { ...told, bell: { crack: next, waitIn: 0, begun: begun + 1 }, started: true };
}

// The tiles a crack has cracked, behind its tip: the topmost still
// standing at each place it has climbed through.
export function crackedTiles(L, present, crack) {
  const out = [];
  if (!crack) return out;
  for (let k = 0; k < crack.at; k++) {
    const t = topAt(L, present, crack.line[k]);
    if (t >= 0) out.push(t);
  }
  return out;
}

// The places a crack has still to climb, its tip's counted, to the crown.
export const placesLeft = (crack) => (crack ? crack.line.length - crack.at : 0);

// A deal played through with the crack on the bell (deal.js's prefer): at
// each match of the order being made, the tile at the crack's tip, if it's
// free, is tried first, so that the order drills the crack; or else the
// free tiles in its row on its layer, nearest it first, that open the way
// to it. `start` is the bell as the dealing starts, for a shuffle, or null
// for a new board's.
export function drilling(L, shape, seed, start = null) {
  const bells = []; // the bell as of each match of the order made so far
  return (free, present, order) => {
    const m = order.length;
    if (m === 0) bells[0] = start || firstBell(L, present, shape, seed);
    else {
      const [a, b] = order[m - 1];
      bells[m] = crackAfter(L, present, bells[m - 1], a, b, shape, seed).bell;
    }
    const crack = bells[m].crack;
    if (!crack) return free;
    const tip = crack.tip;
    if (free.includes(tip)) return [tip, ...free.filter((t) => t !== tip)];
    const near = free.filter((t) => L.y[t] === L.y[tip] && L.z[t] === L.z[tip]).sort((s, t) => Math.abs(L.x[s] - L.x[tip]) - Math.abs(L.x[t] - L.x[tip]));
    return [...near, ...free.filter((t) => !near.includes(t))];
  };
}
