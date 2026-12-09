import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { GEESE } from '../js/engine/layouts.js';
import { FACE, MATCH } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { inFormation, outOfFormation, formationIn, mostInFormation, flying, layFormation } from '../js/engine/formation.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const SIXTH = FALL[5];
const OPTIONS = dayOptions(SIXTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'In formation');

// Six tiles apart in a row, all free: a small V, flattened, its left arm
// the second goose back and the first, the lead goose at its point, a
// cloud, and its right arm the first goose back and the second.
const LINE = parseLayout('line', ['#.#.#.#.#.#']);
const PLACES = [-2, -1, 0, 0, 1, 2];
const LINE_OPTIONS = { formation: { places: PLACES, lead: [2] } };

// The tiles of the other pair of a pair's kind, when every tile of the
// kind is still on the board and both of them are free.
const rivalsFree = (g, a, b) => {
  const others = [...g.layout.x.keys()].filter((t) => t !== a && t !== b && g.present[t] && MATCH[g.faces[t]] === MATCH[g.faces[a]]);
  return others.length === 2 && others.every((t) => g.isFree(t));
};

test("a pair with a tile from each arm of the V, from the two geese the same place back from the point, flies in formation; a goose's tile on an arm taken with any other is out of it, and the lead goose is on neither arm", () => {
  check(inFormation(PLACES, 1, 4) && inFormation(PLACES, 5, 0), 'wingmates, the same place back on each arm, not in formation');
  check(!inFormation(PLACES, 0, 4) && !inFormation(PLACES, 0, 1) && !inFormation(PLACES, 1, 2) && !inFormation(PLACES, 2, 3), 'geese not the same place back, from one arm, the lead, or a cloud, in formation');
  check(outOfFormation(PLACES, 0, 4) && outOfFormation(PLACES, 1, 3) && outOfFormation(PLACES, 2, 5), "a goose's tile taken with any but its wingmate's not out of formation");
  check(!outOfFormation(PLACES, 1, 4) && !outOfFormation(PLACES, 2, 3), 'a pair in formation, or of the lead and a cloud, out of formation');
  equal(formationIn(PLACES, [[1, 4], [0, 5], [2, 3]]), 2, 'pairs in formation in an order');
  equal(formationIn(PLACES, [[1, 0], [4, 5], [2, 3]]), 0, 'pairs along each arm in an order');
  equal(mostInFormation(PLACES, [1, 1, 1, 1, 1, 1]), 2, 'the most that could fly, all there');
  equal(mostInFormation(PLACES, [1, 1, 1, 1, 1, 0]), 1, 'with the second goose back gone from the right arm');
  equal(mostInFormation([-1, -1, 1, 0, 0, 0], [1, 1, 1, 1, 1, 1]), 1, 'two tiles of a goose and one of its wingmate');
});

test('a pair in formation scores, a pair out of it nothing, and an undo takes either back; a chosen goose shows its wingmate\'s free tiles of its kind', () => {
  const g = new Game(LINE, { faces: facesOf('eyes-2', 'eyes-1', 'eyes-3', 'eyes-3', 'eyes-1', 'eyes-2'), ...LINE_OPTIONS });
  const heard = [];
  g.on('formation', (e) => heard.push(`${e.a}+${e.b}${e.formation ? '' : ' out'}`));
  equal(g.wingmatesOf(1).join(), '4', "the first goose back's wingmate, of its kind");
  equal(`${g.wingmatesOf(2).join()}|${g.wingmatesOf(3).join()}`, '|', 'the lead and a cloud with wingmates');
  check(g.isLead(2) && !g.isLead(1) && !g.isLead(3), 'the lead goose');
  check(g.match(1, 4).formation && g.match(0, 5).formation, 'wingmates not flying in formation');
  check(!g.match(2, 3).formation, 'the lead and a cloud flying in formation');
  equal(`${g.formations} ${g.strays} ${row(g)[1]} ${row(g)[2]}`, `2 0 2 pairs ${2 * POINTS.formation}`, 'the pairs in formation, and what they score');
  equal(heard.join(' '), '1+4 0+5', 'the pairs in formation heard, and nothing for the lead');
  g.undo();
  g.undo();
  equal(`${g.formations} ${g.strays}`, '1 0', 'an undo, the pair in formation not taken back');
  const k = new Game(LINE, { faces: facesOf('eyes-1', 'eyes-2', 'eyes-3', 'eyes-3', 'eyes-1', 'eyes-2'), ...LINE_OPTIONS });
  k.on('formation', (e) => heard.push(`${e.a}+${e.b}${e.formation ? '' : ' out'}`));
  check(k.match(0, 4).outOfFormation && !k.match(1, 5).formation, 'geese not the same place back flying in formation');
  equal(`${k.formations} ${k.strays} ${row(k)[1]} ${row(k)[2]}`, '0 2 0 pairs, 2 out of formation 0', 'the pairs out of formation, and what they score');
  equal(heard.slice(2).join(' '), '0+4 out 1+5 out', 'the pairs out of formation heard');
  k.undo();
  equal(k.strays, 1, 'an undo, the pair out of formation not taken back');
  const plain = new Game(LINE, { faces: facesOf('eyes-2', 'eyes-1', 'eyes-3', 'eyes-3', 'eyes-1', 'eyes-2') });
  check(!plain.match(1, 4).formation && !row(plain) && plain.wingmatesOf(1).length === 0, 'a board without the geese flying in formation');
});

test("the deal tries a free tile of a goose with a free tile of its wingmate first, and keeps a goose's tile whose wingmate has none free yet till last; and the faces are laid so that each pair of its own in formation has the other pair of its kind free beside it", () => {
  const all = [1, 1, 1, 1, 1, 1];
  equal(flying(PLACES)([2, 1, 3, 4, 0, 5], all).join(), '1,4,2,3,0,5', 'wingmates first, the first goose of the shuffle with its wingmate');
  equal(flying(PLACES)([0, 1, 2, 3], all).join(), '2,3,0,1', "the geese waiting for their wingmates, still on the board but held, till last");
  equal(flying(PLACES)([0, 1, 2, 3], [1, 1, 1, 1, 0, 1]).join(), '1,2,3,0', "the first goose back's wingmate gone, nothing for it to wait for");
  equal(flying(PLACES)([0, 1, 2, 3], [1, 1, 1, 1, 0, 0]).join(), '0,1,2,3', 'both wingmates gone, nothing to wait for');
  // On the geese, the faces laid on the deal's own order: each pair in
  // formation, as it's taken, with the other pair of its kind free.
  let rivals = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    for (const [a, b] of g.plan) {
      if (inFormation(g.places, a, b) && rivalsFree(g, a, b)) rivals++;
      g.match(a, b);
    }
    check(g.won && g.formations === 12, `seed ${seed}: the deal's own order with its faces laid, not winning in formation`);
  }
  check(rivals >= 30 * 9, `${(rivals / 30).toFixed(1)} of the 12 pairs in formation with the other pair of their kind free`);
  // Laid again, whole pairs of faces moved, every pair of the order still
  // a pair.
  const g = new Game(GEESE, { seed: 7, ...OPTIONS });
  const laid = layFormation(g.layout, g.plan, g.sides[0], g.places, g.present, seeded(3));
  check(g.plan.every(([a, b]) => MATCH[laid[a]] === MATCH[laid[b]]), 'a pair of the order no longer a pair');
  equal(Array.from(laid).sort((a, b) => a - b).join(), Array.from(g.sides[0]).sort((a, b) => a - b).join(), 'the faces not the same faces');
  return `${(rivals / 30).toFixed(1)} of 12 pairs in formation with the other pair of their kind free as they're taken, over 30 deals`;
});

test("following the hints from the deal's own order flies every goose in formation, and from a way of their own nearly every one; after pairs taken anyhow, most of what it still can; a shuffle deals what's left in formation; and a player taking pairs at random flies fewer", () => {
  // The hints, following the deal's own order, and from a way of their
  // own.
  let own = 0;
  let ownBoards = 0;
  for (let seed = 1; seed <= 3; seed++) {
    for (const plan of [true, false]) {
      const g = new Game(GEESE, { seed, ...OPTIONS });
      if (!plan) g.line = null;
      while (!g.won) {
        const pair = g.hint();
        check(pair && g.match(...pair), `seed ${seed}: the hint from the start with ${g.left} tiles left`);
        if (!pair) break;
      }
      check(g.won, `seed ${seed}: the hints from the start not winning`);
      if (plan) check(g.formations === 12 && g.strays === 0, `seed ${seed}: the hints following the deal's own order flying ${g.formations} pairs in formation`);
      else {
        own += g.formations;
        ownBoards++;
      }
    }
  }
  check(own >= 10 * ownBoards, `the hints from a way of their own flying ${own} pairs in formation in ${ownBoards} boards`);
  // Pairs taken at random, never in formation, for a while, and then the
  // hints followed through.
  let flown = 0;
  let most = 0;
  let played = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    const r = seeded(seed * 7919 + 1);
    for (let k = 0; k < 8; k++) {
      const pairs = g.pairs().filter(([a, b]) => !inFormation(g.places, a, b));
      if (!pairs.length) break;
      g.match(...r.pick(pairs));
    }
    if (g.outlook === 'lost' || !g.wayAhead()) continue;
    played++;
    const before = g.formations;
    most += mostInFormation(g.places, g.present);
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won, `seed ${seed}: the hints not winning`);
    flown += g.formations - before;
  }
  check(played >= 5 && flown >= most * 0.75, `the hints flying ${flown} pairs in formation of ${most}, in ${played} boards`);
  // A shuffle deals what's left the same way, its own order flying all it
  // can.
  for (const seed of [5, 9]) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    for (const [a, b] of g.plan.slice(0, 10)) g.match(a, b);
    check(g.shuffle(), `seed ${seed}: the shuffle`);
    equal(formationIn(g.places, g.line), mostInFormation(g.places, g.present), `seed ${seed}: the shuffle's new deal's pairs in formation`);
    const before = g.formations;
    const still = mostInFormation(g.places, g.present);
    for (const [a, b] of g.line.slice()) check(g.match(a, b), `seed ${seed}: a pair of the shuffle's new deal cannot be taken`);
    check(g.won && g.formations - before === still, `seed ${seed}: the shuffle's new deal not won flying all it could in formation`);
  }
  // A player taking pairs at random.
  let random = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    const r = seeded(seed * 41);
    while (g.left && g.pairs().length) g.match(...r.pick(g.pairs()));
    random += g.formations;
  }
  check(random < 12 * 8, `pairs at random flying ${random} pairs in formation in 12 boards`);
  return `${(own / ownBoards).toFixed(1)} of 12 pairs in formation following the hints from a way of their own; ${flown} of ${most} after pairs taken anyhow, in ${played} boards; pairs at random ${(random / 12).toFixed(1)}`;
});
