import { seeded } from './rng.js';

// Scatter the crows, on the Start of Fall's scarecrow: crows land in the
// corn, one on a free tile every two matches, and stay, bold as brass,
// whatever's taken round them; a crow whose tile is taken only hops onto
// another. A pair from the scarecrow himself, both its tiles in him, flaps
// his arms and scatters every crow at once, for points, and a whole flock
// of six more. Let a seventh land, and the crows have eaten their fill and
// fly off on their own, for nothing. The crows change nothing about when a
// tile can be taken.
//
// A crow lands every so many matches whatever is done, so every crow is
// one more to scatter or to lose: scattering them early loses none, and
// the whole flock's bonus is what makes waiting for six worth it.
//
// The deal takes a pair from the scarecrow in its own order as the flock
// is whole, and none before (scaring), so that its own order scatters a
// whole flock each time; a shuffle deals the same, from the flock as it
// is; and the hints scatter a whole flock when they can, and otherwise put
// the scarecrow's pairs off. Where a crow lands or hops to is found from
// the board as it stands and from the board's seed, so that a board played
// the same way sees the same crows. Game keeps the crows, and score.js what
// scattering them earns.

export const EVERY = 2; // a crow lands after every this many matches
export const FLOCK = 6; // a whole flock; one crow more, and they've eaten their fill

// Each tile of the scarecrow himself, 1, by the board's rules' list of his
// tiles.
export function himOf(count, tiles) {
  const out = new Uint8Array(count);
  for (const t of tiles) out[t] = 1;
  return out;
}

// Whether a pair flaps the scarecrow's arms: both its tiles in him.
export const flaps = (him, a, b) => him[a] === 1 && him[b] === 1;

// What a match does to the crows: the crows before it, `n`, the matches
// made with it, `m`, whether it flapped the scarecrow's arms, and whether
// any tiles are left after it, for a crow to land on. A flap scatters them
// first, then a crow lands, every EVERY matches, and a crow past a whole
// flock means they've eaten their fill, all of them flying off. Returns {
// scattered, whole, landed, fed, after }: the crows scattered, whether
// they were a whole flock, whether one landed, the crows that ate their
// fill, and the crows in the corn after it.
export function crowsAfter(n, m, flapped, more = true) {
  const scattered = flapped ? n : 0;
  let after = n - scattered;
  const landed = more && m % EVERY === 0;
  if (landed) after++;
  const fed = after > FLOCK ? after : 0;
  return { scattered, whole: scattered === FLOCK, landed, fed, after: fed ? 0 : after };
}

// What taking the pairs of an order does with the crows, from `crows` in
// the corn after `matches` matches; the order is taken to the board's last
// pair, after which none lands: { scattered, whole, fed, crows }, the crows
// scattered, the whole flocks among them, the crows that ate their fill,
// and the crows left in the corn.
export function flocksIn(order, him, crows = 0, matches = 0) {
  let n = crows;
  let scattered = 0;
  let whole = 0;
  let fed = 0;
  order.forEach(([a, b], k) => {
    const c = crowsAfter(n, matches + k + 1, flaps(him, a, b), k < order.length - 1);
    scattered += c.scattered;
    if (c.whole) whole++;
    fed += c.fed;
    n = c.after;
  });
  return { scattered, whole, fed, crows: n };
}

// The whole flocks a board of so many pairs can have scattered, from
// `crows` in the corn after `matches` matches: each the crows that land
// till the flock is whole, a crow landing after every EVERY matches but
// the board's last.
export function wholeFlocks(pairs, crows = 0, matches = 0) {
  let landings = 0;
  for (let m = matches + 1; m < pairs; m++) if (m % EVERY === 0) landings++;
  return Math.floor((crows + landings) / FLOCK);
}

// Whether an order scatters every whole flock it can, from `crows` in the
// corn after `matches` matches, none of them eating its fill.
export function scattersAll(order, him, crows = 0, matches = 0) {
  const f = flocksIn(order, him, crows, matches);
  return f.fed === 0 && f.whole === wholeFlocks(matches + order.length, crows, matches);
}

// A deal that scatters a whole flock each time: as it plays the board
// through (deal.js), it tries the scarecrow's tiles first while the flock
// is whole, so that a pair from him scatters it, and so too in the board's
// last two pairs, to scatter the crows still there; and otherwise it takes
// care that the first pair it tries isn't both of him, so that no other
// pair of its own order is a flap. `crows` and `matches` are the flock and
// the matches it starts from.
export const scaring = (him, crows = 0, matches = 0) => (free, present, order) => {
  const n = flockBefore(order, him, crows, matches);
  let left = 0;
  for (const p of present) left += p;
  if (n === FLOCK || (n > 0 && left <= 4)) return [...free.filter((t) => him[t]), ...free.filter((t) => !him[t])];
  if (free.length < 2 || !(him[free[0]] && him[free[1]])) return free;
  const k = free.findIndex((t) => !him[t]);
  if (k < 0) return free;
  const out = free.slice();
  [out[1], out[k]] = [out[k], out[1]];
  return out;
};

// The crows in the corn after an order's pairs, from `crows` after
// `matches` matches, the board going on after them.
export function flockBefore(order, him, crows = 0, matches = 0) {
  let n = crows;
  order.forEach(([a, b], k) => (n = crowsAfter(n, matches + k + 1, flaps(him, a, b)).after));
  return n;
}

// A way to win with the pair [x, y] taken as its pair at `at`, and the two
// tiles it had paired them with taken together where the later or the
// earlier of their pairs was, as cupid.js's wayWith() makes one; or null.
// `holds` says whether a way wins from where the tiles lie.
export function wayWithAt(way, [x, y], at, holds) {
  const i = way.findIndex((p) => p.includes(x));
  const j = way.findIndex((p) => p.includes(y));
  if (i < 0 || j < 0) return null;
  if (i === j) {
    const rest = way.filter((_, k) => k !== i);
    const tried = [...rest.slice(0, at), [x, y], ...rest.slice(at)];
    return holds(tried) ? tried : null;
  }
  const c = way[i][0] === x ? way[i][1] : way[i][0];
  const d = way[j][0] === y ? way[j][1] : way[j][0];
  const rest = way.filter((_, k) => k !== i && k !== j);
  for (const there of [Math.max(i, j) - 1, Math.min(i, j)]) {
    const tried = rest.slice();
    tried.splice(there, 0, [c, d]);
    tried.splice(at, 0, [x, y]);
    if (holds(tried)) return tried;
  }
  return null;
}

// The tile the board's kth crow to land or hop lands on, chosen from the
// board's seed among `spots`, or -1 with none.
export const perchOf = (spots, seed, k) => (spots.length ? seeded((seed ^ 0x5bd1e995) + k * 0x9e3779b1).pick(spots) : -1);
