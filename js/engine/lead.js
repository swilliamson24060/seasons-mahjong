import { seeded } from './rng.js';

// Changing the lead, on the Start of Fall's sixth board, flying south: the
// geese fly south in their V, the lead goose at its point breaking the wind
// for the rest. Every few matches it tires and drops back, and the goose
// next in line takes the point. The geese take their turns at it in a line
// of their own, back along the V's arms, left and right by turns, and round
// to the lead goose again, a goose with no tile left on the board passed
// over. The goose next in line is ringed: a pair with a tile of it, the
// other tile any of its kind, before the lead tires readies it, and the
// lead is handed over smoothly, for points; otherwise it changes anyway,
// raggedly, for nothing. A goose's tiles stand one on another, its wings,
// its body raised on them and its head on that, so only its top one can be
// taken. Which goose is next is open to see, and any tile of a kind will
// do, so no pair is laid for it: the deal keeps every goose's tiles for its
// turns (relaying), taking one in each, at a match of its own, with a free
// tile not a goose's, so that its own order hands every lead over
// smoothly, and the faces go on its pairs as they would on any board. Game
// keeps the lead, and score.js what the handovers earn.
//
// A board's geese are given in the order they take the point, the first
// leading as the board starts, each as its tiles from the bottom up.

export const EVERY = 5; // the matches a goose leads before it tires

// The goose each tile is, by its place in the line, or -1 for a tile not a
// goose's.
export function gooseOf(count, geese) {
  const out = new Int8Array(count).fill(-1);
  geese.forEach((tiles, k) => {
    for (const t of tiles) out[t] = k;
  });
  return out;
}

// Each goose's tiles on the board.
export const geeseLeft = (geese, present) => geese.map((tiles) => tiles.filter((t) => present[t]).length);

// The goose next in line after goose k: the first after it in the line,
// coming round to the front again, with a tile still on the board, other
// than k itself; or -1 with none. `left` gives each goose's tiles still on
// the board.
export function nextAfter(left, k) {
  for (let s = 1; s < left.length; s++) {
    const g = (k + s) % left.length;
    if (left[g] > 0) return g;
  }
  return -1;
}

// The lead as a board starts: the first goose at the point, the goose next
// in line after it ringed, and not yet ready.
export const firstLead = (geese, present) => ({ leader: 0, ringed: nextAfter(geeseLeft(geese, present), 0), ready: false });

// The lead after the pair [a, b] is taken as the board's mth match, from
// `lead`, `left` giving each goose's tiles still on the board after it:
// the goose next in line readied by a tile of it in the pair, while the
// lead has a change to come before the board's last match, its `total`th,
// and every `every` matches the lead changing, smoothly if it was ready
// and raggedly if not, the goose next in line taking the point and the
// next after it ringed. Returns the lead, with `readied`, whether the pair
// readied it, and `change`, 'smooth', 'ragged' or null.
export function leadAfter(lead, goose, left, a, b, m, every = EVERY, total = Infinity) {
  let { leader, ringed, ready } = lead;
  const readied = ringed >= 0 && !ready && Math.ceil(m / every) * every <= total && (goose[a] === ringed || goose[b] === ringed);
  if (readied) ready = true;
  let change = null;
  if (ringed >= 0 && m % every === 0) {
    change = ready ? 'smooth' : 'ragged';
    leader = ringed;
    ringed = nextAfter(left, leader);
    ready = false;
  }
  return { leader, ringed, ready, readied, change };
}

// The lead along an order, from `lead` after `matches` matches with the
// tiles `present`, the board's last match its `total`th: the lead after
// it, each goose's tiles left, and its handovers, smooth and ragged.
export function leadAlong(geese, goose, order, lead, matches = 0, present, every = EVERY, total = Infinity) {
  const left = geeseLeft(geese, present);
  let now = lead;
  let smooth = 0;
  let ragged = 0;
  order.forEach(([a, b], k) => {
    if (goose[a] >= 0) left[goose[a]]--;
    if (goose[b] >= 0) left[goose[b]]--;
    now = leadAfter(now, goose, left, a, b, matches + k + 1, every, total);
    if (now.change === 'smooth') smooth++;
    if (now.change === 'ragged') ragged++;
  });
  return { lead: now, left, smooth, ragged };
}

// The turns at the point each goose has still to take, after `matches`
// matches, from `lead` with `left`, till the board's last change, after
// `total` matches in all: the goose next in line's, if it isn't ready yet,
// and each after it in line, every turn taking one of its tiles, so that a
// goose whose last tile a turn takes is passed over after it.
export function turnsToCome(lead, left, matches, total, every = EVERY) {
  const turns = new Array(left.length).fill(0);
  const l = left.slice();
  let r = lead.ringed;
  let change = matches - (matches % every) + every;
  if (r < 0 || change > total) return turns;
  if (!lead.ready) {
    turns[r]++;
    l[r]--;
  }
  for (change += every; change <= total; change += every) {
    r = nextAfter(l, r);
    if (r < 0) break;
    turns[r]++;
    l[r]--;
  }
  return turns;
}

// The match of each stretch of `every` at the point that the deal takes
// the goose next in line's tile at, or as soon after as it comes free,
// counted from 0, so by the stretch's last at the latest, chosen from the
// board's seed, so that a free partner for it isn't always to be had as
// the stretch begins.
export const momentOf = (seed, stretch, every = EVERY) => seeded((seed ^ 0x2545f491) + stretch * 0x9e3779b1).int(every);

// A deal that relays the lead (deal.js): from `lead` after `matches`
// matches, with the tiles `present` as it starts, and `total` matches in
// all, it tries a free tile of the goose next in line first, from its
// stretch's own match on, so by the last before the lead tires, so that
// each goose readies in its turn, its partner the first free tile in the
// deal's shuffle not a goose's with a turn to come; and with no tile of
// the goose free, the free tiles beside its top tile first, then those in
// its row, to free it. Every goose's tiles are kept till last while it has
// turns at the point to come, but for its tile in its turn, so that it
// still has one free to take in each: its head, then its body.
export function relaying(L, geese, goose, { lead, matches = 0, present, total, every = EVERY, seed = 1 }) {
  return (free, here, order) => {
    const along = leadAlong(geese, goose, order, lead, matches, present, every, total);
    const now = along.lead;
    const m = matches + order.length;
    const turns = turnsToCome(now, along.left, m, total, every);
    const kept = (t) => goose[t] >= 0 && turns[goose[t]] > 0;
    const r = now.ringed;
    const change = m - (m % every) + every;
    if (r < 0 || now.ready || change > total) return [...free.filter((t) => !kept(t)), ...free.filter(kept)];
    const mine = free.filter((t) => goose[t] === r);
    const others = free.filter((t) => goose[t] !== r);
    const rest = [...others.filter((t) => !kept(t)), ...others.filter(kept)];
    if (mine.length) {
      const time = m % every >= momentOf(seed, Math.floor(m / every), every);
      return time ? [mine[0], ...rest, ...mine.slice(1)] : [...rest, ...mine];
    }
    // None of the goose's tiles free: its top tile freed first, by a tile
    // beside it, or failing that one in its row on its layer.
    const top = geese[r].filter((t) => here[t]).pop();
    if (top === undefined) return rest;
    const beside = new Set([...L.left[top], ...L.right[top]]);
    const inRow = (t) => L.z[t] === L.z[top] && L.y[t] === L.y[top];
    const loose = others.filter((t) => !kept(t));
    return [...loose.filter((t) => beside.has(t)), ...loose.filter((t) => !beside.has(t) && inRow(t)), ...loose.filter((t) => !beside.has(t) && !inRow(t)), ...others.filter(kept)];
  };
}
