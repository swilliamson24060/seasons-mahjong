// Keep up steam, on Labor Day's locomotive: the boiler's steam starts full,
// six notches on its gauge. A pair taken with steam up is worth more, for
// points, and burns a notch of it, down to none; but a pair with a tile of
// coal from the tender stokes the fire instead, the steam rising three
// notches, up to full. So the coal has to be rationed: stoked at half or
// below, all of it goes into steam, and stoked above half, some of it goes
// up the stack for nothing. A pair with coal taken with the fire out
// rekindles it, but with no steam up as it's taken, it earns nothing more.
//
// The coal is heaped on the tender, its tiles coming free from the top of
// the heap down as any tiles do; it changes nothing about when a tile can
// be taken, and the deal does nothing special for it. The hints stoke when
// the steam's at half or below and a pair with coal can be had, and leave
// the coal while it's above half and anything else can go. Game keeps the
// steam, and score.js what the pairs taken under steam earn.

// The notches of steam on the gauge when it's full, as the board starts;
// and the notches a pair with coal stokes it.
export const FULL = 6;
export const STOKE = 3;

// Each tile's coal, 1 or 0, by the board's rules' list of the tiles of
// coal heaped on the tender.
export function coalOf(count, coal) {
  const out = new Uint8Array(count);
  for (const t of coal) out[t] = 1;
  return out;
}

// Whether a pair stokes the fire: a tile of coal in it.
export const stokes = (coal, a, b) => coal[a] === 1 || coal[b] === 1;

// The notches of a stoking that go up the stack, the steam already as high
// as `steam`: those it would raise the steam over full.
export const upTheStack = (steam) => Math.max(0, steam + STOKE - FULL);

// The steam after a pair, from the steam before it: stoked, three notches
// up, to full at the most; or burnt, a notch down, to none at the least.
export const steamAfter = (steam, stoked) => (stoked ? Math.min(FULL, steam + STOKE) : Math.max(0, steam - 1));

// The steam after an order of pairs, from `steam`: how much is left, the
// pairs taken with steam up, the pairs with coal, and the notches of coal
// that went up the stack.
export function steamIn(order, coal, steam = FULL) {
  let now = steam;
  let up = 0;
  let stoked = 0;
  let lost = 0;
  for (const [a, b] of order) {
    if (now > 0) up++;
    const stoking = stokes(coal, a, b);
    if (stoking) {
      stoked++;
      lost += upTheStack(now);
    }
    now = steamAfter(now, stoking);
  }
  return { steam: now, up, stoked, lost };
}
