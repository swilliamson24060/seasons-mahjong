import { isFree, keyOf, freeTiles } from './layout.js';
import { KINDS, MATCH, GHOST, LOST } from './tiles.js';
import { soulsAt } from './midnight.js';
import { seeded } from './rng.js';
import { WINDS, windAt, inWind, acrossOf } from './wind.js';
import { tideAt, covered } from './tide.js';
import { afterPair, goBack } from './crab.js';

// Tuned on a few thousand turtle deals: how much more a pair counts for when
// it frees a tile whose match is already free, how widely ties are broken,
// and the length of the shortest go, in steps. Before midnight a pair that
// will match on the other side too counts for a little more, as taking it
// leaves no tile to wake as a lost soul.
const MATES = 6;
const NOISE = 10;
const UNIT = 500;
const BOTH = 3;
// And how far down the moves a kept tile taken anyway goes: below the rest.
const WRONG = 1000;

// Finds a way to win from a position: the pairs to take, in order.
//
// Once the faces are settled for good, when every tile left of one kind is
// free, it takes them all without searching: they can only go with each
// other, and taking a tile never pins another down, so taking them can never
// hurt. It also gives up on a position at once when even a generous
// reckoning cannot clear it (see hopeless below). Before midnight neither
// holds, since the tiles will turn over. Otherwise it tries first the pairs
// that free the most tiles, above all tiles whose match is already free.
//
// A search that wanders into a hopeless corner can take a long time to see
// it, so the solver searches in short goes, now and then a longer one,
// breaking ties another way each time and remembering the positions it has
// already proved lost.
//
// The position: faces, the faces showing; present; unlocked, the tiles
// opened with a skeleton key; ghostsFloat; soulsFloat, lost souls free
// wherever they lie, as on April Showers' May Day; turn, while the tiles
// have still to turn over: { after, faces }, the matches until they do and
// the faces they turn over to; ice, on a board with frozen tiles, the
// matches each tile still needs to thaw, which the pairs taken in the
// search count down; and wind, on the Start of Spring's kite, the March
// wind: { every, at, upwind }, how often it turns, the matches made so far,
// and each tile's upwind tiles (wind.js), the tiles on the edge it blows on
// loose as the pairs taken in the search turn it. With the wind blowing,
// nothing is taken without searching: a kind's tiles all free now may not
// all be once the wind turns. And tide, on the beach season's sandcastle:
// { every, high, phase, rows }, how often it moves a row and how far it
// comes in, the matches it is into its coming and going, and each tile's
// row up from the foot (tide.js), the rows under the water not to be taken
// from, and the tide going out at once with nothing else to take. With the
// tide moving, too, nothing is taken without searching, and a position is
// remembered with the tide's place in its coming and going. And crab, on
// its footprints in the sand: the sand crab, { tile, dir, outIn, count,
// every, seed } (crab.js), its tile not to be taken from, carried along as
// the pairs are taken, startled, scuttling and coming out as it would, and
// going back into its burrow at once with nothing else to take; a position
// is remembered with where the crab is. And roll, on Independence Day's
// fire engine: { every, wait, cols }, how often a column rolls in, the
// matches until the next does, and the columns still to come, in turn,
// each its tiles (rolling.js), off the board until the pairs taken in the
// search bring them, and the next rolling in at once with nothing to take.
// While columns are still to come, nothing is taken without searching, and
// no position is given up on by reckoning: the tiles still to come may
// pair with those on the board, and hem them in. A position is remembered
// with the columns in and the wait for the next. And chains, on its Lady
// Liberty: the tiles in chains, 1 for each (chains.js), each of a kind with
// all its tiles still on the board, not to be taken until a pair of its
// kind has gone, which the tiles left say. And keep, on its big balloon:
// { tile, until }, a handler kept back, not to be taken while the top of
// the hat is still on the board (ropes.js), so that the way found brings the
// balloon down while a rope still holds it; or a list of them, as on Labor
// Day's hammer, the tiles beside each nail still up kept back until it's
// been hit on the head (nails.js). Its until may be a list, the tile kept
// back while any of them is still on the board, and along lets it be taken
// with the last of them, as its partner: on the Start of Fall's corn maze,
// each tile of the way kept back while one before it is still there, but
// for the one just before it, the two taken together two steps (maze.js).
// And slack, there: so many kept tiles that may be taken anyway, a wrong
// turn each, the search trying them last. And apart, on its scarecrow: {
// tiles, until }, tiles, 1 for each, two of which are not to be taken
// together until so many pairs have been taken, though any of them may go
// with another tile: the scarecrow's, a pair from him kept till the flock
// in the corn is whole (crows.js).
//
// Returns { result, line, steps }, where result is 'win', 'lost', or
// 'unknown' when the budget of steps ran out first.
export function solve(L, position, { budget = 200000 } = {}) {
  const { faces, unlocked = null, ghostsFloat = false, soulsFloat = false, turn = null, ice = null, wind = null, tide = null, crab = null, roll = null, chains = null, keep = null, slack = 0, apart = null } = position;
  const n = L.count;
  const K = KINDS.length;
  const present = Uint8Array.from(position.present);
  const next = turn && Int16Array.from(turn.faces); // lost souls are written in as they wake
  let cur = faces; // the faces showing at this point of the search
  let settled = !turn; // no turning over still to come
  let souls = ''; // which tiles woke as lost souls: part of every position after midnight
  const kindOf = (i) => MATCH[cur[i]];
  const loose = (i) => (unlocked !== null && unlocked[i] === 1) || (ghostsFloat && cur[i] === GHOST) || (soulsFloat && cur[i] === LOST);
  let taken = 0; // the pairs taken so far at this point of the search, which thaw the ice and turn the wind
  const windy = (i) => wind !== null && inWind(wind.upwind, windAt(wind.at + taken, wind.every), present, i);
  let ebbed = tide ? -tide.phase : 0; // the pairs taken when the tide last went out, counted from this position
  const level = () => (tide ? tideAt(taken - ebbed, tide.every, tide.high) : 0);
  const wet = (i) => tide !== null && covered(tide.rows, level(), i);
  let crabNow = crab && { tile: crab.tile, dir: crab.dir, outIn: crab.outIn, count: crab.count }; // the crab at this point of the search
  let rolledIn = 0; // the columns still to come that have rolled in at this point of the search
  let rollWait = roll ? roll.wait : 0; // and the matches until the next does
  const coming = () => roll !== null && rolledIn < roll.cols.length;
  const rollIn = () => {
    for (const t of roll.cols[rolledIn]) present[t] = 1;
    rolledIn++;
    rollWait = coming() ? roll.every : 0;
  };
  const rollOut = (wait) => {
    rolledIn--;
    for (const t of roll.cols[rolledIn]) present[t] = 0;
    rollWait = wait;
  };
  // The tiles of each kind still to take, and as many as there were to
  // begin with: a tile in chains stays in them until its kind has fewer.
  // And the tiles of each kind in chains.
  const count = new Int16Array(K);
  const full = new Int16Array(K);
  const inChains = Array.from({ length: K }, () => []);
  for (let i = 0; i < n; i++) if (present[i]) count[kindOf(i)]++;
  if (roll) for (const col of roll.cols) for (const t of col) count[kindOf(t)]++;
  full.set(count);
  if (chains) for (let i = 0; i < n; i++) if (chains[i] && present[i]) inChains[kindOf(i)].push(i);
  const chained = (i) => chains !== null && chains[i] === 1 && count[kindOf(i)] === full[kindOf(i)];
  // The tiles each tile is kept back for, and whether it may go along with
  // the last of them; and the kept tiles taken anyway so far.
  const keptFor = new Array(n).fill(null);
  const along = new Uint8Array(n);
  const keptTiles = [];
  for (const k of keep === null ? [] : [keep].flat()) {
    if (keptFor[k.tile] === null) keptTiles.push(k.tile);
    keptFor[k.tile] = [k.until].flat();
    along[k.tile] = k.along ? 1 : 0;
  }
  const keeps = new Array(n).fill(null); // the tiles each tile keeps back
  for (const t of keptTiles) for (const u of keptFor[t]) (keeps[u] ??= []).push(t);
  let used = 0;
  // Whether a tile is kept back by any but the tile taken with it.
  const keptBut = (i, other) => keptFor[i] !== null && keptFor[i].some((u) => u !== other && present[u] === 1);
  const kept = (i) => keptBut(i, -1);
  const unblocked = (i) => (ice === null || ice[i] <= taken) && !wet(i) && (crabNow === null || crabNow.tile !== i) && !chained(i) && (loose(i) || windy(i) || isFree(L, present, i));
  const free = (i) => !kept(i) && unblocked(i);
  // Whether two tiles are kept apart yet.
  const parted = (a, b) => apart !== null && taken < apart.until && apart.tiles[a] === 1 && apart.tiles[b] === 1;
  // What taking a kept tile with another costs: nothing if it goes along
  // with the last it's kept for, or else a wrong turn.
  const cost = (i, other) => (freeNow[i] || (along[i] && !keptBut(i, other)) ? 0 : 1);
  const cycle = tide ? 2 * tide.high * tide.every : 1;
  const r = seeded(7);
  const line = [];
  const dead = new Map(); // a lost position, and the slack used when it was
  const freeNow = new Uint8Array(n);
  const seen = new Int32Array(n);
  const rest = new Uint8Array(n);
  let stamp = 0;
  let steps = 0;
  let limit = 0;
  let cut = false; // this go ran out of steps

  // Remembers a lost position, unless this go was cut short: lost too with
  // as much slack used or more.
  const lost = (key) => {
    if (!cut && !(dead.get(key) <= used)) dead.set(key, used);
    return false;
  };

  // The tiles turn over: the next faces show from here on, with any tiles
  // left without a partner awake as lost souls, as the game wakes them.
  const wake = () => {
    const woke = soulsAt(L, next, present).map((t) => [t, next[t]]);
    for (const [t] of woke) next[t] = LOST;
    cur = next;
    settled = true;
    souls = `|${woke.map(([t]) => t).join(',')}`;
    return woke;
  };

  const sleep = (woke) => {
    for (const [t, had] of woke) next[t] = had;
    cur = faces;
    settled = false;
    souls = '';
  };

  // Plays on as if a kind with more than two tiles left could be taken a tile
  // at a time, and a kind down to its last two only as a pair, as if any
  // ice had thawed, and as if the wind blew from every side at once; a kept
  // tile waiting as it must once there's no slack left. If even that cannot
  // clear the board, nothing can. Taking tiles only ever frees others, so
  // the order this plays in makes no difference.
  const across = wind ? acrossOf(L) : null; // the tiles a tile's going may put in the wind
  const hopeless = (tiles, left) => {
    rest.set(present);
    const queue = [];
    for (let i = 0; i < n; i++) if (rest[i]) queue.push(i);
    const strict = used >= slack;
    const take = (t) => {
      rest[t] = 0;
      left--;
      for (const near of [L.below[t], L.opens[t]]) for (const u of near) if (rest[u]) queue.push(u);
      if (across) for (const u of across[t]) if (rest[u]) queue.push(u);
      if (strict && keeps[t] !== null) for (const u of keeps[t]) if (rest[u]) queue.push(u);
    };
    // Kept back by a tile still there, but for a partner it may go along with.
    const held = (t, mate) => strict && keptFor[t] !== null && keptFor[t].some((u) => rest[u] === 1 && !(along[t] && u === mate));
    const freeRest = (t) => loose(t) || isFree(L, rest, t) || (wind !== null && WINDS.some((_, w) => inWind(wind.upwind, w, rest, t)));
    while (queue.length && left > 0) {
      const t = queue.pop();
      if (!rest[t] || !freeRest(t)) continue;
      const own = tiles[kindOf(t)];
      if (own.length !== 2) {
        if (!held(t, -1)) take(t);
      } else {
        const mate = own[0] === t ? own[1] : own[0];
        if (rest[mate] && freeRest(mate) && !held(t, mate) && !held(mate, t)) {
          take(t);
          take(mate);
        }
      }
    }
    return left > 0;
  };

  // How much taking a and b would free: four for each tile that is not free
  // now and would be, and more again when that tile's match is already free.
  const frees = (a, b, open) => {
    stamp++;
    present[a] = present[b] = 0;
    count[kindOf(a)] -= 2;
    let score = 0;
    for (const near of [L.below[a], L.below[b], L.opens[a], L.opens[b]]) {
      for (const t of near) {
        if (!present[t] || freeNow[t] || seen[t] === stamp) continue;
        seen[t] = stamp;
        if (free(t)) score += 4 + (open[kindOf(t)].some((m) => m !== a && m !== b) ? MATES : 0);
      }
    }
    // and the first pair of a kind breaks the chains of its tiles in them
    const k = kindOf(a);
    if (chains !== null && count[k] === full[k] - 2) {
      for (const t of inChains[k]) {
        if (seen[t] === stamp || !free(t)) continue;
        seen[t] = stamp;
        score += 4 + (open[k].some((m) => m !== a && m !== b) ? MATES : 0);
      }
    }
    count[k] += 2;
    present[a] = present[b] = 1;
    return score;
  };

  let turnLeft = -1; // the tiles left at the stroke of midnight

  let total = 0; // the tiles there were to begin with
  // A position searched, the tide put back as it was on the way out of it,
  // for one that went out at once in it.
  const search = (left) => {
    const before = ebbed;
    const crabBefore = crabNow;
    const won = node(left);
    ebbed = before;
    crabNow = crabBefore;
    return won;
  };
  const node = (left) => {
    if (left === 0) return true;
    taken = (total - left) / 2;
    if (++steps > limit) {
      cut = true;
      return false;
    }
    const key = keyOf(present) + souls + (tide ? `~${(taken - ebbed) % cycle}` : '') + (crabNow ? `^${crabNow.tile},${crabNow.dir},${crabNow.outIn},${crabNow.count}` : '') + (roll ? `#${rolledIn},${rollWait}` : '');
    if (dead.get(key) <= used) return false;

    const tiles = [];
    const open = [];
    for (let k = 0; k < K; k++) {
      tiles.push([]);
      open.push([]);
    }
    for (let i = 0; i < n; i++) {
      if (!present[i]) continue;
      const k = kindOf(i);
      tiles[k].push(i);
      freeNow[i] = free(i) ? 1 : 0;
      if (freeNow[i]) open[k].push(i);
    }

    if (settled && !coming()) {
      if (hopeless(tiles, left)) return lost(key);
      // A kind's tiles all free are taken a pair at a time, each of those
      // kept apart with one that isn't, if there are enough of those.
      const pairable = (o) => apart === null || taken >= apart.until || 2 * o.filter((t) => apart.tiles[t]).length <= o.length;
      const forced = wind || tide || crab ? -1 : open.findIndex((o, k) => o.length > 0 && o.length === tiles[k].length && pairable(o));
      if (forced >= 0) {
        const o = apart === null || taken >= apart.until ? open[forced] : interleave(open[forced], apart.tiles);
        for (const i of o) present[i] = 0;
        count[forced] -= o.length;
        for (let m = 0; m < o.length; m += 2) line.push([o[m], o[m + 1]]);
        if (search(left - o.length)) return true;
        line.length -= o.length / 2;
        count[forced] += o.length;
        for (const i of o) present[i] = 1;
        return lost(key);
      }
    }

    const moves = [];
    for (const o of open) {
      for (let p = 0; p < o.length; p++) {
        for (let q = p + 1; q < o.length; q++) {
          const a = o[p];
          const b = o[q];
          if (parted(a, b)) continue;
          const both = !settled && MATCH[next[a]] === MATCH[next[b]] ? BOTH : 0;
          moves.push({ a, b, score: frees(a, b, open) + both + L.z[a] + L.z[b] + r() * NOISE });
        }
      }
    }
    // A kept tile free but for being kept, taken with a partner free or
    // kept too: along with the last it's kept for, or else anyway while
    // there's slack, as a wrong turn, tried last.
    for (const i of keptTiles) {
      if (!present[i] || freeNow[i] || (!along[i] && used >= slack) || !unblocked(i)) continue;
      for (const j of tiles[kindOf(i)]) {
        if (j === i || (!freeNow[j] && (j < i || keptFor[j] === null || !unblocked(j))) || parted(i, j)) continue;
        const paid = cost(i, j) + cost(j, i);
        if (used + paid > slack) continue;
        const both = !settled && MATCH[next[i]] === MATCH[next[j]] ? BOTH : 0;
        moves.push({ a: j, b: i, paid, score: frees(j, i, open) + both + L.z[i] + L.z[j] + r() * NOISE - WRONG * paid });
      }
    }
    // With nothing to take but what the water covers, the tide goes out at
    // once, and the same tiles are looked at again, dry.
    if (!moves.length && level() > 0) {
      ebbed = taken;
      return node(left);
    }
    // With nothing to take but the crab's tile, the crab goes back into its
    // burrow at once.
    if (!moves.length && crabNow && crabNow.tile >= 0) {
      crabNow = goBack(crabNow, crab.every);
      return node(left);
    }
    // With nothing to take while columns are still to come, the next rolls
    // in at once.
    if (!moves.length && coming()) {
      const wait = rollWait;
      rollIn();
      if (node(left)) return true;
      rollOut(wait);
      return false;
    }
    moves.sort((m1, m2) => m2.score - m1.score);
    for (const { a, b, paid = 0 } of moves) {
      present[a] = present[b] = 0;
      count[kindOf(a)] -= 2;
      used += paid;
      line.push([a, b]);
      const crabHere = crabNow;
      if (crabNow) crabNow = afterPair(L, present, crabNow, a, b, crab.every, crab.seed, () => freeTiles(L, present)).crab;
      // A match nearer the next column, which rolls in once it's due.
      const wait = rollWait;
      const rolling = coming() && rollWait <= 1;
      if (rolling) rollIn();
      else if (coming()) rollWait--;
      const turning = !settled && left - 2 === turnLeft;
      const woke = turning ? wake() : null;
      if (search(left - 2)) return true;
      if (turning) sleep(woke);
      if (rolling) rollOut(wait);
      else rollWait = wait;
      crabNow = crabHere;
      line.pop();
      used -= paid;
      count[kindOf(a)] += 2;
      present[a] = present[b] = 1;
      if (cut) return false;
    }
    return lost(key);
  };

  let left = 0;
  for (let i = 0; i < n; i++) left += present[i];
  if (roll) for (const col of roll.cols) left += col.length;
  total = left;
  if (turn) turnLeft = left - 2 * turn.after;
  for (let go = 1; ; go++) {
    limit = Math.min(steps + UNIT * luby(go), budget);
    cut = false;
    line.length = 0;
    if (search(left)) return { result: 'win', line, steps };
    if (!cut) return { result: 'lost', line: [], steps };
    if (steps >= budget) return { result: 'unknown', line: [], steps };
  }
}

// A kind's free tiles put in order to be taken two at a time with no two of
// `tiles` together: each of those followed by one that isn't, and the rest
// after them. There must be no more of those than of the rest.
function interleave(o, tiles) {
  const mine = o.filter((t) => tiles[t]);
  const rest = o.filter((t) => !tiles[t]);
  return [...mine.flatMap((t, k) => [t, rest[k]]), ...rest.slice(mine.length)];
}

// The lengths of the goes, in units: 1, 1, 2, 1, 1, 2, 4, 1, 1, 2, ... Long
// goes come round now and then, but the search keeps going back to short ones.
function luby(i) {
  for (let k = 1; ; k++) {
    if (i === 2 ** k - 1) return 2 ** (k - 1);
    if (i < 2 ** k - 1) return luby(i - 2 ** (k - 1) + 1);
  }
}
