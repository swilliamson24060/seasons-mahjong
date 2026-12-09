import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { MOON } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { EVERY, moonRowAt, rising, inMoonlight, broughtIn, broughtInBy, moonlit, forTheMoon } from '../js/engine/moonlight.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const SEVENTH = FALL[6];
const OPTIONS = dayOptions(SEVENTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'By moonlight');
const tilesAt = (L, y) => [...L.x.keys()].filter((i) => L.y[i] === y * 2);

// Two rows of three tiles apart, all free: the top row's tiles first, then
// the foot's.
const ROWS = parseLayout('rows', ['#.#.#\n#.#.#']);

test('the moon lights the foot of the board first, and rises a row every four matches to the top, then sets again, back down; a tile is in its light when its middle is, and a pair is brought in with both its tiles in it', () => {
  equal([0, 3, 4, 8, 39, 40, 43, 44, 48, 64].map((m) => moonRowAt(MOON, m)).join(), '10,10,9,8,1,0,0,1,2,6', 'the moonlit row after so many matches, of eleven');
  equal([0, 1, 2, 3].map((m) => moonRowAt(ROWS, m, 1)).join(), '1,0,1,0', 'two rows, every match');
  check(rising(MOON, 0) && rising(MOON, 39) && !rising(MOON, 40) && !rising(MOON, 44), 'rising, and then setting, from the top');
  const second = tilesAt(MOON, 2);
  check(second.length > 0 && second.every((t) => inMoonlight(MOON, t, 2) && !inMoonlight(MOON, t, 1) && !inMoonlight(MOON, t, 3)), "the third row's tiles not in its light alone");
  const [a, b] = tilesAt(MOON, 10);
  const [c] = tilesAt(MOON, 9);
  check(broughtIn(MOON, a, b, 10) && !broughtIn(MOON, a, c, 10) && !broughtIn(MOON, a, b, 9), 'a pair brought in but for both its tiles in the moonlit row');
  equal(broughtInBy(MOON, [[a, b], [a, c], [a, b]]), 2, 'pairs brought in in an order');
  equal(broughtInBy(MOON, [[a, b]], 4), 0, 'from four matches on, the moon a row up');
});

test("a pair brought in by moonlight scores, any other pair nothing; the moon moving is heard, and an undo takes back the pair and the moon's move", () => {
  // The foot's first two tiles a pair; the foot's last and the top's
  // first; and the top's last two.
  const g = new Game(ROWS, { faces: facesOf('eyes-2', 'eyes-3', 'eyes-3', 'eyes-1', 'eyes-1', 'eyes-2'), moonlight: 2 });
  const heard = [];
  g.on('moonlight', (e) => heard.push(`${e.a}+${e.b}${e.moonlight ? ' in' : ''}${e.moonMoved ? ` ${e.moonMoved}` : ''}`));
  equal(`${g.moonRow} ${g.untilMoonMoves} ${g.moonRising}`, '1 2 true', 'the moon at the foot, rising in two matches');
  equal([0, 1, 2, 3, 4, 5].map((t) => (g.inMoonlit(t) ? 1 : 0)).join(''), '000111', 'the tiles in the moonlight');
  check(g.match(3, 4).moonlight, 'a pair in the moonlit row not brought in');
  check(!g.match(5, 0).moonlight, 'a pair with a tile out of it brought in');
  equal(`${g.moonRow} ${g.untilMoonMoves}`, '0 2', 'the moon a row up, after two matches');
  check(g.match(1, 2).moonlight, 'the top row, risen to, not brought in');
  equal(`${g.harvest} ${row(g)[1]} ${row(g)[2]}`, `2 2 pairs brought in ${2 * POINTS.moonlight}`, 'the pairs brought in, and what they score');
  equal(heard.join(' '), '3+4 in 5+0 rises 1+2 in', 'the pairs brought in, and the moon rising, heard; nothing once the board is clear');
  g.undo();
  g.undo();
  equal(`${g.harvest} ${g.moonRow} ${g.untilMoonMoves}`, '1 1 1', 'two undone, the moon back down at the foot');
  const plain = new Game(ROWS, { faces: facesOf('eyes-2', 'eyes-3', 'eyes-3', 'eyes-1', 'eyes-1', 'eyes-2') });
  check(!plain.match(3, 4).moonlight && plain.moonRow === -1 && !plain.inMoonlit(5) && !row(plain), 'a board without the moon bringing a pair in');
});

test("the deal tries two free tiles in the moonlit row together first, bringing in two pairs each time the moon moves, and keeps the tiles of the rows it's coming to; its own order wins; and a shuffle deals what's left from where the moon is", () => {
  const foot = tilesAt(MOON, 10);
  const next = tilesAt(MOON, 9);
  const top = tilesAt(MOON, 0);
  const all = new Uint8Array(MOON.count).fill(1);
  const tried = moonlit(MOON)([top[0], next[0], foot[0], foot[1]], all, []);
  equal(tried.join(), [foot[0], foot[1], top[0], next[0]].join(), 'the moonlit tiles first, and the next row kept till after the rest');
  const done = moonlit(MOON)([top[0], next[0], foot[0], foot[1]], all, [[foot[2], foot[3]], [foot[4], foot[5]]]);
  equal(done.join(), [top[0], next[0], foot[0], foot[1]].join(), 'two pairs brought in already, the moonlit tiles last');
  equal(moonlit(MOON, EVERY, 40)([foot[0], top[0], top[1]], all, []).join(), [top[0], top[1], foot[0]].join(), 'from forty matches on, the top lit');
  let most = Infinity;
  let all30 = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const g = new Game(MOON, { seed, ...OPTIONS });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: the deal's own order not winning`);
    most = Math.min(most, g.harvest);
    all30 += g.harvest;
  }
  check(most >= 20, `a deal's own order bringing in only ${most} pairs by moonlight`);
  for (const seed of [5, 9]) {
    const g = new Game(MOON, { seed, ...OPTIONS });
    for (const [a, b] of g.plan.slice(0, 10)) g.match(a, b);
    check(g.shuffle(), `seed ${seed}: the shuffle`);
    const before = g.harvest;
    const planned = broughtInBy(MOON, g.line, g.matches);
    for (const [a, b] of g.line.slice()) check(g.match(a, b), `seed ${seed}: a pair of the shuffle's new deal cannot be taken`);
    check(g.won && g.harvest - before === planned && planned >= 15, `seed ${seed}: the shuffle's new deal bringing in ${planned} pairs`);
  }
  return `${(all30 / 30).toFixed(1)} pairs brought in by a deal's own order, at least ${most}, over 30 deals`;
});

test("following the hints from the deal's own order brings in as many pairs as it does, and from a way of their own most of them; after pairs taken anyhow, many still; and a player taking pairs at random brings in few", () => {
  let own = 0;
  for (let seed = 1; seed <= 3; seed++) {
    for (const plan of [true, false]) {
      const g = new Game(MOON, { seed, ...OPTIONS });
      const planned = broughtInBy(MOON, g.plan);
      if (!plan) g.line = null;
      while (!g.won) {
        const pair = g.hint();
        check(pair && g.match(...pair), `seed ${seed}: the hint from the start with ${g.left} tiles left`);
        if (!pair) break;
      }
      check(g.won, `seed ${seed}: the hints from the start not winning`);
      if (plan) check(g.harvest >= planned, `seed ${seed}: the hints following the deal's own order bringing in ${g.harvest} of its ${planned}`);
      else own += g.harvest;
    }
  }
  check(own >= 3 * 18, `the hints from a way of their own bringing in ${own} pairs in 3 boards`);
  let after = 0;
  let played = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const g = new Game(MOON, { seed, ...OPTIONS });
    const r = seeded(seed * 7919 + 1);
    for (let k = 0; k < 8; k++) {
      const pairs = g.pairs().filter(([a, b]) => !broughtIn(MOON, a, b, g.moonRow));
      if (!pairs.length) break;
      g.match(...r.pick(pairs));
    }
    if (g.outlook === 'lost' || !g.wayAhead()) continue;
    played++;
    const before = g.harvest;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won, `seed ${seed}: the hints not winning`);
    after += g.harvest - before;
  }
  check(played >= 3 && after >= played * 10, `the hints bringing in ${after} pairs after pairs taken anyhow, in ${played} boards`);
  let random = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(MOON, { seed, ...OPTIONS });
    const r = seeded(seed * 41);
    while (g.left && g.pairs().length) g.match(...r.pick(g.pairs()));
    random += g.harvest;
  }
  check(random < 12 * 8, `pairs at random bringing in ${random} pairs in 12 boards`);
  // The tiles worth keeping for the moon: two of a kind in a row it comes
  // to, and not a lone one.
  const g = new Game(MOON, { seed: 3, ...OPTIONS });
  const keep = forTheMoon(MOON, g.faces, g.present, 0);
  check([...MOON.x.keys()].every((t) => !keep[t] || [10, 9, 8, 7].some((q) => inMoonlight(MOON, t, q))), 'a tile kept from a row the moon is not coming to soon');
  return `${(own / 3).toFixed(1)} pairs brought in following the hints from a way of their own; ${(after / played).toFixed(1)} after pairs taken anyhow; pairs at random ${(random / 12).toFixed(1)}`;
});
