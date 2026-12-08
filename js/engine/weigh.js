import { numberOf } from './countoff.js';

// Weigh them in, on the Start of Fall's apple picking: the apples picked go
// into a basket on the scale, a pair of the numbered suits, the eyes, the
// bones and the graves, weighing its number in pounds, one to nine, and
// the winds, the dragons, the flowers and the moons nothing. A basket of
// exactly ten pounds is a peck, for points, and is emptied for the next; a
// pair that would take it over ten spills the apples in it, and starts the
// next basket with its own. The deal lays its pairs along its own order
// (layPecks, below), so that taken so they fill peck after peck, and the
// hints fill a peck when they can and keep from spilling. Game keeps the
// basket; score.js what it earns.

// A peck, in pounds.
export const PECK = 10;

// A pair's weight in pounds, by a face of it: its number, or 0.
export const weightOf = numberOf;

// What a pair of the face given does to a basket of lb pounds: { n, lb,
// peck, spilled }, the pair's weight, the basket's after it, emptied when
// it filled a peck and holding just the pair when it spilled, and whether
// it filled a peck or spilled the basket. A pair that weighs nothing
// leaves the basket as it was.
export function weighed(lb, face) {
  const n = weightOf(face);
  if (n && lb + n === PECK) return { n, lb: 0, peck: true, spilled: false };
  if (lb + n > PECK) return { n, lb: n, peck: false, spilled: true };
  return { n, lb: lb + n, peck: false, spilled: false };
}

// Weights that make t pounds between them, from pairs of the weights
// counted, counts[n] pairs weighing n: the heaviest that can be had first,
// none heavier than most, or null if none do. counts is left as it was.
export function makeUp(counts, t, most = PECK - 1) {
  if (t === 0) return [];
  for (let n = Math.min(t, most); n >= 1; n--) {
    if (!counts[n]) continue;
    counts[n]--;
    const rest = makeUp(counts, t - n, n);
    counts[n]++;
    if (rest) return [n, ...rest];
  }
  return null;
}

// A deal's faces laid along its own order so that, taken in that order,
// it fills as many pecks as it can. The pairs are packed into pecks first,
// the heaviest that's left with the heaviest that make it up to ten, the
// basket's own first, if it has apples in it already, filled as it can
// be; then laid along the order a peck after another, in an order chosen
// from r, the pairs of a peck in any order, those that make up none last,
// and the pairs that weigh nothing put in among them anywhere. Whole pairs
// of faces are moved from one place in the order to another, so that the
// order still wins. lb is the basket's weight to start with. Returns the
// faces.
export function layPecks(order, faces, lb, r) {
  const out = Int16Array.from(faces);
  const pairs = Array.from({ length: PECK }, () => []);
  for (const [a, b] of order) pairs[weightOf(faces[a])].push([faces[a], faces[b]]);
  pairs.forEach((p) => r.shuffle(p));
  const counts = pairs.map((p) => p.length);
  const use = (ns) => ns.forEach((n) => counts[n]--);
  // The basket's own peck: what's left to fill it, heaviest first, so that
  // with nothing to fill it the basket spills at once, on the heaviest.
  const own = lb ? makeUp(counts, PECK - lb) : null;
  if (own) use(own);
  const pecks = [];
  const over = [];
  for (let n = PECK - 1; n >= 1; n--) {
    while (counts[n]) {
      counts[n]--;
      const rest = makeUp(counts, PECK - n);
      if (rest) {
        use(rest);
        pecks.push(r.shuffle([n, ...rest]));
      } else over.push(n);
    }
  }
  const weights = [...(own ? r.shuffle(own) : []), ...r.shuffle(pecks).flat(), ...r.shuffle(over)];
  let rests = pairs[0].length;
  let k = 0;
  for (const [a, b] of order) {
    const left = weights.length - k + rests;
    const n = rests && r.int(left) < rests ? 0 : weights[k++];
    if (!n) rests--;
    const [f, g] = pairs[n].pop();
    out[a] = f;
    out[b] = g;
  }
  return out;
}

// What taking the pairs of an order fills, from a basket of lb pounds:
// { pecks, spills, lb }, the pecks filled, the times the basket spilled,
// and its weight at the end.
export function pecksIn(order, faces, lb = 0) {
  let pecks = 0;
  let spills = 0;
  for (const [a] of order) {
    const w = weighed(lb, faces[a]);
    if (w.peck) pecks++;
    if (w.spilled) spills++;
    lb = w.lb;
  }
  return { pecks, spills, lb };
}
