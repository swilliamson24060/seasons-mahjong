import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { GEESE } from '../js/engine/layouts.js';
import { FACE, MATCH } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { EVERY, gooseOf, geeseLeft, nextAfter, firstLead, leadAfter, leadAlong, turnsToCome, momentOf, relaying } from '../js/engine/lead.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const SIXTH = FALL[5];
const OPTIONS = dayOptions(SIXTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Changes of lead');

// Eight tiles apart in a row, all free: three geese of a tile each, in
// line, and five tiles of the sky; the lead changing every two matches.
const LINE = parseLayout('line', ['#.#.#.#.#.#.#.#']);
const LINE_GEESE = [[0], [1], [2]];
const LINE_OPTIONS = { lead: { geese: LINE_GEESE, every: 2 } };
const ALL = new Uint8Array(8).fill(1);

test('the geese take the point in their line, the goose next in line the first after the leader with a tile still on the board, coming round to the front again; a pair with a tile of it readies it, and every few matches the lead changes, smoothly if it was ready and raggedly if not', () => {
  equal(EVERY, 5, 'the matches a goose leads before it tires');
  equal(Array.from(gooseOf(8, LINE_GEESE)).join(), '0,1,2,-1,-1,-1,-1,-1', 'the goose each tile is');
  equal(geeseLeft(LINE_GEESE, [1, 0, 1, 1, 1, 1, 1, 1]).join(), '1,0,1', "each goose's tiles on the board");
  equal(`${nextAfter([1, 1, 1], 0)} ${nextAfter([1, 0, 1], 0)} ${nextAfter([0, 1, 1], 2)} ${nextAfter([1, 0, 0], 0)}`, '1 2 1 -1', 'the goose next in line: the next, one passed over, coming round, and none but the leader');
  equal(JSON.stringify(firstLead(LINE_GEESE, ALL)), JSON.stringify({ leader: 0, ringed: 1, ready: false }), 'the lead as the board starts');
  const goose = gooseOf(8, LINE_GEESE);
  const start = firstLead(LINE_GEESE, ALL);
  const readied = leadAfter(start, goose, [1, 0, 1], 1, 5, 1, 2);
  check(readied.readied && readied.ready && readied.change === null && readied.ringed === 1, 'a pair with a tile of the goose next in line not readying it');
  const smooth = leadAfter(readied, goose, [1, 0, 1], 3, 7, 2, 2);
  equal(`${smooth.change} ${smooth.leader} ${smooth.ringed} ${smooth.ready}`, 'smooth 1 2 false', 'the lead handed over smoothly, and the next goose in line ringed');
  const ragged = leadAfter(start, goose, [0, 1, 1], 0, 4, 2, 2);
  equal(`${ragged.readied} ${ragged.change} ${ragged.leader} ${ragged.ringed}`, 'false ragged 1 2', "the lead changing raggedly, a pair with the leader's tile readying nothing");
  check(!leadAfter(start, goose, [1, 0, 1], 1, 5, 3, 2, 3).readied, 'a goose readied with no change still to come before the board is cleared');
  const along = leadAlong(LINE_GEESE, goose, [[1, 5], [3, 7], [0, 4], [2, 6]], start, 0, ALL, 2, 4);
  equal(`${along.smooth} ${along.ragged} ${along.lead.leader} ${along.lead.ringed} ${along.left.join('')}`, '2 0 2 -1 000', 'the lead along an order');
  equal(leadAlong(LINE_GEESE, goose, [[0, 4], [3, 7], [1, 5], [2, 6]], start, 0, ALL, 2, 4).ragged, 1, 'a ragged change along an order');
  equal(turnsToCome(start, [1, 1, 1], 0, 4, 2).join(), '0,1,1', "each goose's turns at the point to come");
  equal(turnsToCome({ ...start, ready: true }, [1, 1, 1], 0, 6, 2).join(), '1,0,1', 'a goose already ready, its turn taken, and the line coming round');
  equal(turnsToCome(start, [1, 1, 1], 0, 1, 2).join(), '0,0,0', 'no change to come');
});

test('a smooth handover scores and a ragged one nothing, an undo takes either back, and the goose next in line and the one at the point are shown', () => {
  const faces = facesOf('eyes-1', 'eyes-2', 'eyes-3', 'eyes-4', 'eyes-1', 'eyes-2', 'eyes-3', 'eyes-4');
  const g = new Game(LINE, { faces, ...LINE_OPTIONS });
  const heard = [];
  g.on('lead', (e) => heard.push([`${e.a}+${e.b}`, e.lead.readied && 'ready', e.lead.change].filter(Boolean).join(' ')));
  check(g.isNextInLine(1) && !g.isNextInLine(0) && !g.isNextInLine(2), 'the goose next in line');
  check(g.isLeading(0) && !g.isLeading(1), 'the goose at the point');
  equal(`${g.untilLeadTires} ${g.leadChanges}`, '2 true', 'the matches until the lead tires');
  check(g.match(1, 5).lead.readied && g.leading.ready && g.leadSmooth === 0, 'the goose next in line not readied');
  check(g.match(3, 7).lead.change === 'smooth', 'the lead not handed over smoothly');
  check(g.leading.leader === 1 && !g.isLeading(0) && g.isNextInLine(2) && !g.leading.ready, 'the goose readied not at the point, its tile gone, the next in line ringed');
  const other = g.match(0, 4).lead;
  check(!other.readied && !other.change && !g.leading.ready, "a pair with a goose's tile not next in line doing something");
  const last = g.match(2, 6).lead;
  check(last.readied && last.change === 'smooth', 'readied and handed over in one match');
  equal(`${g.leadSmooth} ${g.leadRagged} ${row(g)[1]} ${row(g)[2]} ${g.leadChanges}`, `2 0 2 smooth ${2 * POINTS.handover} false`, 'the handovers, and what they score');
  equal(heard.join(' | '), '1+5 ready | 3+7 smooth | 2+6 ready smooth', 'the handovers heard');
  g.undo();
  equal(`${g.leadSmooth} ${g.leading.leader} ${g.leading.ringed} ${g.leading.ready}`, '1 1 2 false', 'an undo, the handover not taken back');
  const k = new Game(LINE, { faces, ...LINE_OPTIONS });
  k.on('lead', (e) => heard.push(e.lead.change));
  k.match(0, 4);
  check(k.match(3, 7).lead.change === 'ragged' && k.isLeading(1) && k.isNextInLine(2), 'the lead not changing raggedly');
  equal(`${k.leadSmooth} ${k.leadRagged} ${row(k)[1]} ${row(k)[2]}`, '0 1 0 smooth, 1 ragged 0', 'the ragged change, and what it scores');
  equal(heard.slice(3).join(), 'ragged', 'the ragged change heard');
  k.undo();
  equal(`${k.leadRagged} ${k.leading.leader} ${k.leading.ringed}`, '0 0 1', 'an undo, the ragged change not taken back');
  const plain = new Game(LINE, { faces });
  check(plain.match(1, 5).lead === null && !row(plain) && !plain.isNextInLine(1) && !plain.leadChanges, 'a board without the geese changing the lead');
});

test("the deal tries the goose next in line's free tile first from its stretch's own match on, with a tile not a goose's; and keeps the tiles of geese with turns to come till last", () => {
  const goose = gooseOf(8, LINE_GEESE);
  const lead = firstLead(LINE_GEESE, ALL);
  const free = [5, 2, 0, 1, 3, 4, 6, 7];
  const early = [...Array(40).keys()].find((seed) => momentOf(seed, 0, 2) === 0);
  const late = [...Array(40).keys()].find((seed) => momentOf(seed, 0, 2) === 1 && momentOf(seed, 1, 2) === 0);
  const prefer = (seed) => relaying(LINE, LINE_GEESE, goose, { lead, present: ALL, total: 4, every: 2, seed });
  equal(prefer(early)(free, ALL, []).join(), '1,5,0,3,4,6,7,2', "the goose next in line first at its moment, the third goose, with a turn to come, last, and the leader's tile, with none, as it came");
  equal(prefer(late)(free, ALL, []).join(), '5,0,3,4,6,7,2,1', 'the goose next in line kept till its moment');
  equal(prefer(late)(free.filter((t) => t !== 0 && t !== 4), Uint8Array.from([0, 1, 1, 1, 0, 1, 1, 1]), [[0, 4]]).join(), '1,5,3,6,7,2', 'at its moment, the last match before the lead tires');
  equal(prefer(late)([2, 3, 6, 7], Uint8Array.from([0, 0, 1, 1, 0, 0, 1, 1]), [[1, 5], [0, 4]]).join(), '2,3,6,7', 'the third goose in its turn, after a smooth handover');
  // On the geese: the deal's own order hands every lead over, and the
  // geese's faces are dealt as any are: their heads match each other no
  // more than other tiles do.
  let heads = 0;
  let others = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    const tops = g.geese.map((tiles) => tiles[tiles.length - 1]);
    const r = seeded(seed * 13);
    const sky = r.shuffle([...GEESE.x.keys()].filter((t) => g.gooseAt(t) < 0)).slice(0, tops.length);
    const pairsIn = (tiles) => tiles.reduce((n, t, i) => n + tiles.slice(i + 1).filter((u) => MATCH[g.faces[u]] === MATCH[g.faces[t]]).length, 0);
    heads += pairsIn(tops);
    others += pairsIn(sky);
    equal(leadAlong(g.geese, g.goose, g.plan, firstLead(g.geese, new Uint8Array(GEESE.count).fill(1)), 0, new Uint8Array(GEESE.count).fill(1), EVERY, GEESE.count / 2).smooth, 12, `seed ${seed}: the deal's own order's smooth handovers`);
  }
  check(heads <= others, `the geese's heads matching each other ${heads} times in 100 deals, as many other tiles ${others}`);
  return `the geese's heads matching each other ${(heads / 100).toFixed(2)} times a deal, as many other tiles ${(others / 100).toFixed(2)}`;
});

test("following the hints from the deal's own order hands every lead over smoothly, and from a way of their own most of them; after pairs taken anyhow, most still to come; a shuffle deals what's left to hand every lead over; and a player taking pairs at random hands over few", () => {
  // The hints, following the deal's own order, and from a way of their
  // own.
  let own = 0;
  let ownBoards = 0;
  for (let seed = 1; seed <= 6; seed++) {
    for (const plan of seed <= 3 ? [true, false] : [false]) {
      const g = new Game(GEESE, { seed, ...OPTIONS });
      if (!plan) g.line = null;
      while (!g.won) {
        const pair = g.hint();
        check(pair && g.match(...pair), `seed ${seed}: the hint from the start with ${g.left} tiles left`);
        if (!pair) break;
      }
      check(g.won, `seed ${seed}: the hints from the start not winning`);
      if (plan) check(g.leadSmooth === 12 && g.leadRagged === 0, `seed ${seed}: the hints following the deal's own order handing ${g.leadSmooth} leads over smoothly`);
      else {
        own += g.leadSmooth;
        ownBoards++;
      }
    }
  }
  check(own >= 9 * ownBoards, `the hints from a way of their own handing ${own} leads over smoothly in ${ownBoards} boards`);
  // Pairs taken at random for a while, and then the hints followed
  // through.
  let handed = 0;
  let toCome = 0;
  let played = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    const r = seeded(seed * 7919 + 1);
    for (let k = 0; k < 8; k++) {
      const pairs = g.pairs();
      if (!pairs.length) break;
      g.match(...r.pick(pairs));
    }
    if (g.outlook === 'lost' || !g.wayAhead()) continue;
    played++;
    const before = g.leadSmooth;
    toCome += Math.floor(GEESE.count / 2 / EVERY) - Math.floor(g.matches / EVERY);
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won, `seed ${seed}: the hints not winning`);
    handed += g.leadSmooth - before;
  }
  check(played >= 5 && handed >= toCome * 0.7, `the hints handing ${handed} leads over smoothly of ${toCome} still to come, in ${played} boards`);
  // A shuffle deals what's left the same way, its own order handing every
  // lead still to change over smoothly.
  for (const seed of [5, 9]) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    for (const [a, b] of g.plan.slice(0, 12)) g.match(a, b);
    check(g.shuffle(), `seed ${seed}: the shuffle`);
    const before = g.leadSmooth;
    for (const [a, b] of g.line.slice()) check(g.match(a, b), `seed ${seed}: a pair of the shuffle's new deal cannot be taken`);
    check(g.won && g.leadRagged === 0 && g.leadSmooth - before === 12 - 2, `seed ${seed}: the shuffle's new deal not won handing every lead over, ${g.leadSmooth - before} smooth and ${g.leadRagged} ragged`);
  }
  // A player taking pairs at random.
  let random = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(GEESE, { seed, ...OPTIONS });
    const r = seeded(seed * 41);
    while (g.left && g.pairs().length) g.match(...r.pick(g.pairs()));
    random += g.leadSmooth;
  }
  check(random < 12 * 6, `pairs at random handing ${random} leads over smoothly in 12 boards`);
  return `${(own / ownBoards).toFixed(1)} of 12 leads handed over smoothly following the hints from a way of their own; ${handed} of ${toCome} after pairs taken anyhow, in ${played} boards; pairs at random ${(random / 12).toFixed(1)}`;
});
