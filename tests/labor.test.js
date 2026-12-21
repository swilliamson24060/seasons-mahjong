import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { TIMECLOCK, HARDHAT, HAMMER, LUNCHPAIL, TRACTOR, GEARS, LOCOMOTIVE, FACTORY } from '../js/engine/layouts.js';
import { rowOf, isFree } from '../js/engine/layout.js';
import { MATCH, LOST } from '../js/engine/tiles.js';
import { hazardsOf } from '../js/engine/hazards.js';
import { UP, strike } from '../js/engine/nails.js';
import { plowingIn } from '../js/engine/furrows.js';
import { gearsOf } from '../js/engine/gears.js';
import { FULL, STOKE } from '../js/engine/steam.js';
import { Game } from '../js/engine/game.js';
import { seeded } from '../js/engine/rng.js';
import { dayOptions } from '../js/thanksgiving.js';
import { LABOR_DAY, laborOf, clockPart, hardHatPart, hammerPart, lunchPailPart, tractorPart, gearsPart, GEAR_RIMS, locoPart, COAL, factoryPart } from '../js/labor.js';
import { theme } from '../js/themes.js';
import { scoreOf, POINTS } from '../js/score.js';
import { TURNS } from '../js/words.js';
import { Sound } from '../js/ui/sound.js';

const FIRST = LABOR_DAY[0];
const SECOND = LABOR_DAY[1];
const THIRD = LABOR_DAY[2];
const FOURTH = LABOR_DAY[3];
const FIFTH = LABOR_DAY[4];
const SIXTH = LABOR_DAY[5];
const SEVENTH = LABOR_DAY[6];
const EIGHTH = LABOR_DAY[7];

// Its hours, in turn, from punching in to quitting time.
const HOURS = ['9 am', '10 am', '11 am', 'Noon', '1 pm', '2 pm', '3 pm', '4 pm'];

// The tiles on a layer in a row, given in half tiles, by where each starts
// across.
const at = (L, z, y) => [...L.x.keys()].filter((i) => L.z[i] === z && L.y[i] === y).map((i) => L.x[i]).join();

// The time cards pulled up at the tops of the racks, out on their own.
const pulledUp = () => [...TIMECLOCK.x.keys()].filter((i) => clockPart(TIMECLOCK, i) === 'card-up');

test('Labor Day is told by the hour from 9 am, an eight-hour day, each hour its own board, none more than eight tiles across, and ready to play, all eight made', () => {
  for (const d of LABOR_DAY) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 8, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(LABOR_DAY.map((d) => d.layout)).size, LABOR_DAY.length, 'boards, one an hour');
  equal(LABOR_DAY.map((d) => d.name).join(', '), HOURS.join(', '), 'its hours, in turn');
  check(theme('labor').ready, 'Labor Day not ready, with all eight of its boards made');
});

test('9 am is punching in, the gentle start: the time clock, 80 tiles on three layers, eight across and nine down, and no twist', () => {
  equal(FIRST.name, '9 am', "the first hour's name");
  equal(FIRST.title, 'Punching in', "the first hour's title");
  equal(laborOf(TIMECLOCK), FIRST, "the time clock's hour");
  check(Object.keys(layouts).includes('TIMECLOCK'), 'the time clock plays by its address, #play/timeclock');
  equal(TIMECLOCK.count, 80, 'tiles');
  equal(TIMECLOCK.width / 2, 8, 'tiles across');
  equal(TIMECLOCK.height / 2, 9, 'tiles down');
  equal(TIMECLOCK.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
  check(!FIRST.twist, 'the gentle start has a twist to tell');
});

test('the time clock reads as one: its case rounded at its crown and its foot, its dial raised on its head with the hands on it, the plate of its card slot, and a rack of time cards either side, the cards standing out of its pockets, a row of cards and a row of its steel by turns, the top card at each edge pulled up', () => {
  equal([0, 2].map((y) => at(TIMECLOCK, 0, y)).join(' | '), '6,8 | 4,6,8,10', 'its crown, and its head');
  for (let y = 4; y <= 14; y += 2) equal(at(TIMECLOCK, 0, y), '0,2,4,6,8,10,12,14', `its case's row ${y / 2}, between the racks`);
  equal(at(TIMECLOCK, 0, 16), '4,6,8,10', 'its foot');
  equal([2, 4, 6].map((y) => at(TIMECLOCK, 1, y).replace(/^0,2,|,12,14$/g, '')).join(' | '), '7 | 5,7,9 | 7', 'the dial, raised on its head');
  equal(at(TIMECLOCK, 2, 4), '7', 'the hands, raised on the dial');
  equal(at(TIMECLOCK, 1, 10).replace(/^0,2,|,12,14$/g, ''), '6,8', "the plate of its card slot, raised on its case");
  for (const y of [6, 10, 14]) equal(at(TIMECLOCK, 1, y).replace(/,[5-9]/g, ''), '0,2,12,14', `the cards standing out of the racks, row ${y / 2}`);
  equal(at(TIMECLOCK, 2, 6), '0,14', 'a card pulled up at the top of each rack, at its edge');
  const parts = {};
  for (let i = 0; i < TIMECLOCK.count; i++) {
    const p = clockPart(TIMECLOCK, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['clock-crown', 'clock-case', 'clock-foot', 'clock-bezel', 'clock-dial', 'clock-hands', 'clock-slot', 'rack', 'time-card', 'card-up'].map((p) => `${p} ${parts[p]}`).join(', '), 'clock-crown 2, clock-case 22, clock-foot 4, clock-bezel 6, clock-dial 5, clock-hands 1, clock-slot 2, rack 24, time-card 12, card-up 2', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), TIMECLOCK.count, 'every tile a part');
  equal(FIRST.look, clockPart, 'the time clock not tinted as its parts are');
});

test("the time clock's deals can be won in the order they were dealt, with the cards pulled up at the tops of the racks free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(TIMECLOCK, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  const g = new Game(TIMECLOCK, { seed: 1, ...options });
  equal(pulledUp().length, 2, 'the cards pulled up');
  for (const i of pulledUp()) check(g.isFree(i), 'a card pulled up at the top of a rack is not free at the start');
  check(FIRST.text.includes('as the cards pulled up at the tops of the racks are'), "the card doesn't tell the free-tile rule by the cards pulled up");
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

// The hard hat's hazards, by their tiles.
const HAZARDS = hazardsOf(HARDHAT);
const where = (i) => `${HARDHAT.x[i]},${HARDHAT.y[i]},${HARDHAT.z[i]}`;

test('10 am is the hard hat: 88 tiles on three layers, eight across and seven down, and safety first, eight of its tiles hazards, no two in a row', () => {
  equal(SECOND.name, '10 am', "the second hour's name");
  equal(SECOND.title, 'The hard hat', "the second hour's title");
  equal(laborOf(HARDHAT), SECOND, "the hard hat's hour");
  check(Object.keys(layouts).includes('HARDHAT'), 'the hard hat plays by its address, #play/hardhat');
  equal(HARDHAT.count, 88, 'tiles');
  equal(HARDHAT.width / 2, 8, 'tiles across');
  equal(HARDHAT.height / 2, 7, 'tiles down');
  equal(HARDHAT.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(SECOND)), JSON.stringify({ treats: false, ghostsFloat: false }), "rules beyond the hazards, which are the board's own");
  equal(HAZARDS.length, 8, 'hazards');
  equal(new Set(HAZARDS.map((h) => rowOf(HARDHAT, h).sort((a, b) => a - b).join())).size, 8, 'two hazards in a row');
  check(HAZARDS.every((h) => rowOf(HARDHAT, h).length > 1), 'a hazard on its own in its row, where the rule would change nothing');
  check(['safety first', 'hazard sign ⚠️', 'both its sides are open', 'nothing lying on it', "one side clear isn't clear enough", 'safe job', '20 points'].every((w) => SECOND.text.includes(w)), "the card doesn't tell the hazards");
  check(['Safety first ⚠️', 'both its sides are open', 'safe job', '20 points'].every((w) => SECOND.twist.includes(w)), "the twist doesn't tell the hazards");
  equal(POINTS.safe, 20, 'the points for a safe job');
});

test('the hard hat reads as one: its crown domed, rising in layers to the ridge raised down its middle, its brim raised across the front of it, and the brim\'s front edge curving under; its hazards four either side of the ridge, every one showing from the start', () => {
  equal([0, 2, 4, 10, 12].map((y) => at(HARDHAT, 0, y)).join(' | '), '4,6,8,10 | 2,4,6,8,10,12 | 1,3,5,7,9,11,13 | 0,2,4,6,8,10,12,14 | 1,3,5,7,9,11,13', 'its crown, rounded at its top, its brim and its front edge');
  equal([0, 2, 4, 10].map((y) => at(HARDHAT, 1, y)).join(' | '), '6,8 | 3,5,7,9,11 | 3,5,7,9,11 | 0,2,4,6,8,10,12,14', 'the crown raised in it, and the brim raised across it');
  for (const y of [2, 4, 6, 8]) equal(at(HARDHAT, 2, y), '5,7,9', `the crown raised again, row ${y / 2}`);
  equal([...HARDHAT.x.keys()].filter((i) => hardHatPart(HARDHAT, i) === 'hat-ridge').map(where).join(' '), '7,2,2 7,4,2 7,6,2 7,8,2', 'the ridge, down the middle of the crown raised again');
  for (let i = 0; i < HARDHAT.count; i++) {
    const mirror = [...HARDHAT.x.keys()].find((j) => HARDHAT.y[j] === HARDHAT.y[i] && HARDHAT.z[j] === HARDHAT.z[i] && HARDHAT.x[j] === 14 - HARDHAT.x[i]);
    check(mirror !== undefined, `the hard hat lopsided at ${where(i)}`);
  }
  const parts = {};
  for (let i = 0; i < HARDHAT.count; i++) {
    const p = hardHatPart(HARDHAT, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['hat-crown', 'hat-ridge', 'hat-brim', 'hat-brim-edge'].map((p) => `${p} ${parts[p]}`).join(', '), 'hat-crown 61, hat-ridge 4, hat-brim 8, hat-brim-edge 15', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), HARDHAT.count, 'every tile a part');
  equal(SECOND.look, hardHatPart, 'the hard hat not tinted as its parts are');
  equal(HAZARDS.map(where).join(' '), '10,0,0 1,4,0 13,8,0 9,12,0 6,0,1 3,4,1 11,8,1 6,10,1', 'the hazards, layer by layer');
  check(HAZARDS.every((h) => HARDHAT.above[h].length === 0), 'a hazard with a tile lying on it at the start, its sign hidden');
  const onParts = {};
  for (const h of HAZARDS) onParts[hardHatPart(HARDHAT, h)] = (onParts[hardHatPart(HARDHAT, h)] || 0) + 1;
  equal(Object.entries(onParts).map(([p, n]) => `${p} ${n}`).join(', '), 'hat-crown 6, hat-brim-edge 1, hat-brim 1', 'the hazards, by part: six on the crown and two on the brim');
  const left = HAZARDS.filter((h) => HARDHAT.x[h] + 1 < 8).length;
  equal(`${left} ${HAZARDS.length - left}`, '4 4', 'the hazards, left of the ridge and right of it');
});

test("the hard hat's deals can be won in their own order, each hazard taken only with both its sides open; following the hints wins, and so does a shuffle's new deal; and every hazard taken is a safe job, 20 points each", () => {
  const options = dayOptions(SECOND);
  const open = (g, side) => side.every((j) => !g.present[j]);
  let free = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(HARDHAT, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) {
      for (const t of [a, b]) if (HARDHAT.hazards[t]) check(open(g, HARDHAT.left[t]) && open(g, HARDHAT.right[t]), `seed ${seed}: a hazard taken with a side not open`);
      check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    }
    check(g.won && g.safeJobs === 8 && g.hazardsLeft === 0, `seed ${seed}: the deal's own order not winning, every hazard dealt with`);
  }
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(HARDHAT, { seed, ...options });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
  }
  const g = new Game(HARDHAT, { seed: 4, ...options });
  for (const [a, b] of g.plan.slice(0, 20)) g.match(a, b);
  check(g.shuffle(), 'the shuffle');
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won, "the shuffle's new deal not won");
  const h = new Game(HARDHAT, { seed: 3, ...options });
  for (const [a, b] of h.plan) {
    if (h.safeJobs === 3) break;
    h.match(a, b);
  }
  const row = scoreOf(h, 0).rows.find(([what]) => what === 'Safe jobs');
  equal(row && row.join(' | '), 'Safe jobs | 3 of 8 hazards | 60', "the score's row for the safe jobs");
  check(!scoreOf(new Game(TIMECLOCK, { seed: 3, ...dayOptions(FIRST) }), 0).rows.some(([what]) => what === 'Safe jobs'), 'safe jobs scored on a board with no hazards');
  let won = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(HARDHAT, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      r.match(...pairs[Math.floor(pick() * pairs.length)]);
    }
    if (r.won) won++;
  }
  return `${(free / 100).toFixed(0)} tiles free at the start; ${won} of 100 boards won taking pairs at random`;
});

// Whether a pair would bend a nail of a game still up: a tile right beside
// it, with its own tile left on the board.
const glances = (g, a, b) => strike(g.layout, g.nails, g.nailState, g.present, a, b).bent.length > 0;

test('11 am is the hammer: 92 tiles on three layers, eight across and nine down, and hit the nail on the head, eight nails standing up from its tiles, chosen afresh with each deal, each at the end of its row, no two in a row', () => {
  equal(THIRD.name, '11 am', "the third hour's name");
  equal(THIRD.title, 'The hammer', "the third hour's title");
  equal(laborOf(HAMMER), THIRD, "the hammer's hour");
  check(Object.keys(layouts).includes('HAMMER'), 'the hammer plays by its address, #play/hammer');
  equal(HAMMER.count, 92, 'tiles');
  equal(HAMMER.width / 2, 8, 'tiles across');
  equal(HAMMER.height / 2, 9, 'tiles down');
  equal(HAMMER.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(THIRD)), JSON.stringify({ treats: false, ghostsFloat: false, nails: 8 }), 'its rules, eight nails');
  const seen = new Set();
  for (let seed = 1; seed <= 50; seed++) {
    const g = new Game(HAMMER, { seed, ...dayOptions(THIRD) });
    equal(g.nails.length, 8, `seed ${seed}: nails`);
    equal(new Set(g.nails.map((t) => rowOf(HAMMER, t).sort((a, b) => a - b).join())).size, 8, `seed ${seed}: two nails in a row`);
    for (const t of g.nails) {
      check(HAMMER.above[t].length === 0 || HAMMER.above[t].every((j) => !g.present[j]), `seed ${seed}: a tile lying on a nail`);
      check((HAMMER.left[t].length > 0) !== (HAMMER.right[t].length > 0), `seed ${seed}: a nail not at the end of a row, a tile beside it on one side only`);
    }
    seen.add(g.nails.slice().sort((a, b) => a - b).join());
  }
  check(seen.size > 40, `the nails not chosen afresh with each deal: ${seen.size} ways in 50 deals`);
  check(['hit the nail on the head', 'eight tiles', 'end of its row', 'before the tile beside it', '20 points', 'glancing blow', 'the nail bends', 'just a tile'].every((w) => THIRD.text.includes(w)), "the card doesn't tell the nails");
  check(['Hit the nail on the head 🔨', "take a nail's tile before the tile beside it", '20 points', 'a glancing blow bends the nail'].every((w) => THIRD.twist.includes(w)), "the twist doesn't tell the nails");
  equal(POINTS.nail, 20, 'the points for a nail hit on the head');
});

test("the hammer reads as one: its steel head across the top, the striking face at its left and the claw curving down at its right, raised round the eye; its handle two tiles wide down the board to the grip, the handle and the grip raised along their middle, and the cap", () => {
  equal([0, 2, 4].map((y) => at(HAMMER, 0, y)).join(' | '), '0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 0,2,6,8,14', 'its head, the face hanging down at its left and the claw at its right');
  equal([0, 2].map((y) => at(HAMMER, 1, y)).join(' | '), '2,4,6,8,10,12 | 2,4,6,8,10,12,14', 'its head raised, thinning to the claw');
  equal([0, 2].map((y) => at(HAMMER, 2, y)).join(' | '), '3,5,7,9,11 | 3,5,7,9,11', 'raised again round the eye, over the handle');
  for (let y = 4; y <= 8; y += 2) for (const z of [0, 1, 2]) equal(at(HAMMER, z, y).replace(/^0,2,|,14$/g, ''), '6,8', `the handle, two tiles wide, in row ${y / 2} of layer ${z}`);
  for (let y = 10; y <= 14; y += 2) for (const z of [0, 1]) equal(at(HAMMER, z, y), '4,6,8,10', `the grip, in row ${y / 2} of layer ${z}`);
  equal([10, 12, 14].map((y) => at(HAMMER, 2, y)).join(' | '), '6,8 | 6,8 | 6,8', 'the grip raised along its middle');
  equal(at(HAMMER, 0, 16), '6,8', 'the cap at its foot');
  for (let i = 0; i < HAMMER.count; i++) {
    if (HAMMER.y[i] < 6) continue;
    const mirror = [...HAMMER.x.keys()].find((j) => HAMMER.y[j] === HAMMER.y[i] && HAMMER.z[j] === HAMMER.z[i] && HAMMER.x[j] === 14 - HAMMER.x[i]);
    check(mirror !== undefined, `the handle lopsided at ${HAMMER.x[i]},${HAMMER.y[i]},${HAMMER.z[i]}`);
  }
  const parts = {};
  for (let i = 0; i < HAMMER.count; i++) {
    const p = hammerPart(HAMMER, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['hammer-face', 'hammer-head', 'hammer-eye', 'hammer-claw', 'hammer-handle', 'hammer-grip', 'hammer-cap'].map((p) => `${p} ${parts[p]}`).join(', '), 'hammer-face 8, hammer-head 20, hammer-eye 10, hammer-claw 4, hammer-handle 18, hammer-grip 30, hammer-cap 2', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), HAMMER.count, 'every tile a part');
  equal(THIRD.look, hammerPart, 'the hammer not tinted as its parts are');
});

test("the hammer's deals can be won in their own order, every nail hit on the head; following the hints wins, hitting them, and so does a shuffle's new deal; and each nail hit is 20 points, and one bent none", () => {
  const options = dayOptions(THIRD);
  let free = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(HAMMER, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) {
      check(!glances(g, a, b), `seed ${seed}: a pair of the deal's own order bending a nail`);
      check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    }
    check(g.won && g.nailsHit === 8 && g.nailsBent === 0, `seed ${seed}: the deal's own order not winning, every nail hit on the head`);
  }
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(HAMMER, { seed, ...options });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    equal(g.nailsHit, 8, `seed ${seed}: the hints followed, nails hit on the head`);
  }
  const g = new Game(HAMMER, { seed: 4, ...options });
  for (const [a, b] of g.plan.slice(0, 20)) g.match(a, b);
  const up = g.nailsUp;
  check(up > 0 && g.shuffle(), `the shuffle, with ${up} nails still up`);
  for (const [a, b] of g.line.slice()) {
    check(!glances(g, a, b), "a pair of the shuffle's new deal bending a nail");
    check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  }
  check(g.won && g.nailsHit === 8, "the shuffle's new deal not won, every nail hit");
  const h = new Game(HAMMER, { seed: 2, ...options });
  for (const [a, b] of h.plan) {
    if (h.nailsHit === 3) break;
    h.match(a, b);
  }
  const row = (game) => scoreOf(game, 0).rows.find(([what]) => what === 'Nails hit on the head');
  equal(row(h) && row(h).join(' | '), 'Nails hit on the head | 3 of 8 | 60', "the score's row for the nails");
  const pair = h.pairs().find(([a, b]) => glances(h, a, b));
  check(pair && h.match(...pair), 'a pair beside a nail still up');
  equal(row(h) && row(h).join(' | '), `Nails hit on the head | ${h.nailsHit} of 8, ${h.nailsBent} bent | ${h.nailsHit * 20}`, "the score's row, with a nail bent");
  check(h.nailsBent > 0 && h.nails.filter((t, k) => h.nailState[k] !== UP && h.present[t]).every((t) => h.nailBent(t)), 'the nail bent by the glancing blow');
  check(!row(new Game(TIMECLOCK, { seed: 3, ...dayOptions(FIRST) })), 'nails scored on a board with none');
  let won = 0;
  let hit = 0;
  let bent = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(HAMMER, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      r.match(...pairs[Math.floor(pick() * pairs.length)]);
    }
    if (r.won) won++;
    hit += r.nailsHit;
    bent += r.nailsBent;
  }
  return `${(free / 100).toFixed(0)} tiles free at the start; taking pairs at random, ${won} of 100 boards won, ${(hit / 100).toFixed(1)} nails hit and ${(bent / 100).toFixed(1)} bent a board`;
});

test('noon is the lunch pail: 96 tiles on three layers, eight across and nine down, its deals taking both pairs of every kind they take, and make a sandwich, a pair taken from either side of one tile, in its row, eight of them in the deal', () => {
  equal(FOURTH.name, 'Noon', "the fourth hour's name");
  equal(FOURTH.title, 'The lunch pail', "the fourth hour's title");
  equal(laborOf(LUNCHPAIL), FOURTH, "the lunch pail's hour");
  check(Object.keys(layouts).includes('LUNCHPAIL'), 'the lunch pail plays by its address, #play/lunchpail');
  equal(LUNCHPAIL.count, 96, 'tiles');
  equal(LUNCHPAIL.width / 2, 8, 'tiles across');
  equal(LUNCHPAIL.height / 2, 9, 'tiles down');
  equal(LUNCHPAIL.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FOURTH)), JSON.stringify({ treats: false, ghostsFloat: false, wholeKinds: true, sandwiches: 8 }), 'its rules, both pairs of every kind dealt, and eight sandwiches');
  check(['make a sandwich', 'either side of one tile', 'in its row', 'its filling', '20 points', 'one tile between them', 'cleared down to the three of them'].every((w) => FOURTH.text.includes(w)), "the card doesn't tell the sandwiches");
  check(['Make a sandwich 🥪', 'take a pair from either side of one tile, in its row', 'the tile between them its filling', '20 points'].every((w) => FOURTH.twist.includes(w)), "the twist doesn't tell the sandwiches");
  equal(POINTS.sandwich, 20, 'the points for a sandwich');
});

test("the lunch pail reads as one: its handle's grip on its wire over the lid, the lid domed, rising in layers to its crown, the lid's edge with the two latches raised on it, and the box below, its front raised in a panel down to its foot, the same either side of its middle", () => {
  equal([0, 2, 4, 6, 8].map((y) => at(LUNCHPAIL, 0, y)).join(' | '), '5,7,9 | 3,11 | 2,4,6,8,10,12 | 0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14', 'its handle, its grip on its wire, and its lid, domed');
  for (let y = 10; y <= 16; y += 2) equal(at(LUNCHPAIL, 0, y), '0,2,4,6,8,10,12,14', `its box, row ${y / 2}`);
  equal([4, 6, 8].map((y) => at(LUNCHPAIL, 1, y)).join(' | '), '4,6,8,10 | 2,4,6,8,10,12 | 2,12', 'its lid raised in its dome, and its latches');
  for (let y = 10; y <= 14; y += 2) equal(at(LUNCHPAIL, 1, y), '2,4,6,8,10,12', `its box's front raised in a panel, row ${y / 2}`);
  equal(at(LUNCHPAIL, 1, 16), '4,6,8,10', 'the panel narrowing at the foot of the box');
  equal(`${at(LUNCHPAIL, 2, 5)} ${LUNCHPAIL.z.filter((z) => z === 2).length}`, '5,7,9 3', 'the crown of the dome, raised again');
  for (let i = 0; i < LUNCHPAIL.count; i++) {
    const mirror = [...LUNCHPAIL.x.keys()].find((j) => LUNCHPAIL.y[j] === LUNCHPAIL.y[i] && LUNCHPAIL.z[j] === LUNCHPAIL.z[i] && LUNCHPAIL.x[j] === 14 - LUNCHPAIL.x[i]);
    check(mirror !== undefined, `the pail lopsided at ${LUNCHPAIL.x[i]},${LUNCHPAIL.y[i]},${LUNCHPAIL.z[i]}`);
  }
  const parts = {};
  for (let i = 0; i < LUNCHPAIL.count; i++) {
    const p = lunchPailPart(LUNCHPAIL, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['lunch-grip', 'lunch-wire', 'lunch-lid', 'lunch-dome', 'lunch-crown', 'lunch-rim', 'lunch-latch', 'lunch-box', 'lunch-panel'].map((p) => `${p} ${parts[p]}`).join(', '), 'lunch-grip 3, lunch-wire 2, lunch-lid 14, lunch-dome 10, lunch-crown 3, lunch-rim 8, lunch-latch 2, lunch-box 32, lunch-panel 22', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), LUNCHPAIL.count, 'every tile a part');
  equal(FOURTH.look, lunchPailPart, 'the lunch pail not tinted as its parts are');
});

test("the lunch pail's deals are won in their own order, making eight sandwiches; following the hints makes them too, and a shuffle's new deal makes the rest of them; and each sandwich is 20 points", () => {
  const options = dayOptions(FOURTH);
  let free = 0;
  let own = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(LUNCHPAIL, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.sandwiches >= 8, `seed ${seed}: the deal's own order not won, making eight sandwiches: ${g.sandwiches}`);
    own += g.sandwiches;
  }
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(LUNCHPAIL, { seed, ...options });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.sandwiches >= 8, `seed ${seed}: the hints followed, ${g.sandwiches} sandwiches made`);
  }
  const g = new Game(LUNCHPAIL, { seed: 4, ...options });
  for (const [a, b] of g.plan.slice(0, 16)) g.match(a, b);
  const before = g.sandwiches;
  check(before < 8 && g.shuffle(), `the shuffle, with ${before} sandwiches made`);
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won && g.sandwiches >= 8, `the shuffle's new deal not won, making the rest of the sandwiches: ${g.sandwiches} made`);
  const h = new Game(LUNCHPAIL, { seed: 2, ...options });
  for (const [a, b] of h.plan) {
    if (h.sandwiches === 3) break;
    h.match(a, b);
  }
  const row = (game) => scoreOf(game, 0).rows.find(([what]) => what === 'Sandwiches made');
  equal(row(h) && row(h).join(' | '), 'Sandwiches made | 3 | 60', "the score's row for the sandwiches");
  check(!row(new Game(TIMECLOCK, { seed: 3, ...dayOptions(FIRST) })), 'sandwiches scored on a board with none');
  let won = 0;
  let made = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(LUNCHPAIL, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      r.match(...pairs[Math.floor(pick() * pairs.length)]);
    }
    if (r.won) won++;
    made += r.sandwiches;
  }
  return `${(free / 100).toFixed(0)} tiles free at the start; its own order makes ${(own / 100).toFixed(1)} sandwiches; taking pairs at random, ${won} of 100 boards won, ${(made / 100).toFixed(1)} sandwiches a board`;
});

test('1 pm is the tractor: 98 tiles on three layers, eight across and nine down, every one in a row of its own, its deals taking both pairs of every kind they take, and straight furrows, a pair in one row plowing a furrow there and each next pair from that row plowing it on, three furrows four pairs long in the deal', () => {
  equal(FIFTH.name, '1 pm', "the fifth hour's name");
  equal(FIFTH.title, 'The tractor', "the fifth hour's title");
  equal(laborOf(TRACTOR), FIFTH, "the tractor's hour");
  check(Object.keys(layouts).includes('TRACTOR'), 'the tractor plays by its address, #play/tractor');
  equal(TRACTOR.count, 98, 'tiles');
  equal(TRACTOR.width / 2, 8, 'tiles across');
  equal(TRACTOR.height / 2, 9, 'tiles down');
  equal(TRACTOR.depth, 3, 'layers');
  check(TRACTOR.y.every((y) => y % 2 === 0), 'a tile half a row down, between two rows');
  equal(JSON.stringify(dayOptions(FIFTH)), JSON.stringify({ treats: false, ghostsFloat: false, wholeKinds: true, furrows: 3 }), 'its rules, both pairs of every kind dealt, and three furrows');
  check(['straight furrows', 'both its tiles in one row', 'plows a furrow there', 'its row lights up', 'plows the furrow on, for 10 points', 'the one after for 20', 'starts a new furrow', 'lifts the plow'].every((w) => FIFTH.text.includes(w)), "the card doesn't tell the furrows");
  check(['Straight furrows 🚜', 'a pair in one row plows a furrow', 'its row lit', 'plows it on, for 10 points, then 20, 30'].every((w) => FIFTH.twist.includes(w)), "the twist doesn't tell the furrows");
  equal(POINTS.furrow, 10, "the points for a step of a furrow's");
});

test('the tractor reads as one, side on and facing right: its exhaust stack up from the hood, the seat and the steering wheel behind it; its body, the fender raised over the back tire and the hood raised out over the engine to the grille at its front; its big back tire raised on it, its rim and its hub raised on that, and the little front tire, its hub raised; and the field under it', () => {
  equal([0, 2].map((y) => at(TRACTOR, 0, y)).join(' | '), '2,12 | 2,4,6,12', 'its exhaust stack, its seat and its steering wheel');
  for (let y = 4; y <= 16; y += 2) equal(at(TRACTOR, 0, y), '0,2,4,6,8,10,12,14', `its body, and the field under it, row ${y / 2}`);
  equal([4, 6].map((y) => at(TRACTOR, 1, y)).join(' | '), '8,10,12,14 | 1,3,5,7,12,14', 'the hood raised to the grille, and the fender raised over the back tire');
  equal([8, 10, 12].map((y) => at(TRACTOR, 1, y)).join(' | '), '0,2,4,6,8 | 0,2,4,6,8,11,13 | 1,3,5,7,11,13', 'its two tires, raised on it, the back one rounded at its foot');
  equal([8, 10, 12].map((y) => at(TRACTOR, 2, y)).join(' | '), '2,4,6 | 2,4,6,12 | 12', "the back tire's rim and hub, raised again, and the front tire's hub");
  equal([...TRACTOR.x.keys()].filter((i) => tractorPart(TRACTOR, i) === 'tractor-hub').map((i) => `${TRACTOR.x[i]},${TRACTOR.y[i]}`).join(' '), '4,8 4,10 12,10 12,12', 'the hubs, in the middle of each tire');
  const parts = {};
  for (let i = 0; i < TRACTOR.count; i++) {
    const p = tractorPart(TRACTOR, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['tractor-stack', 'tractor-seat', 'tractor-steering', 'tractor-dash', 'tractor-hood', 'tractor-fender', 'tractor-grille', 'tractor-engine', 'tractor-frame', 'tractor-tire', 'tractor-rim', 'tractor-hub', 'tractor-field'].map((p) => `${p} ${parts[p]}`).join(', '), 'tractor-stack 2, tractor-seat 3, tractor-steering 2, tractor-dash 2, tractor-hood 8, tractor-fender 10, tractor-grille 5, tractor-engine 3, tractor-frame 21, tractor-tire 18, tractor-rim 4, tractor-hub 4, tractor-field 16', 'its parts, for its look');
  equal([...TRACTOR.x.keys()].filter((i) => tractorPart(TRACTOR, i) === 'tractor-grille').map((i) => `${TRACTOR.x[i]},${TRACTOR.y[i]},${TRACTOR.z[i]}`).join(' '), '14,4,0 14,6,0 14,8,0 14,4,1 14,6,1', 'the grille, at its front, the right, raised with the hood');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), TRACTOR.count, 'every tile a part');
  equal(FIFTH.look, tractorPart, 'the tractor not tinted as its parts are');
});

test("the tractor's deals are won in their own order, plowing three furrows four pairs long; following the hints wins, plowing on wherever it can, and so does a shuffle's new deal, plowing the furrows still to plow; and the pairs that plow a furrow on are 10 points, then 20, 30 and on", () => {
  const options = dayOptions(FIFTH);
  let free = 0;
  let on = 0;
  let steps = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(TRACTOR, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.fullFurrows >= 3, `seed ${seed}: the deal's own order not won, plowing three furrows four pairs long: ${g.fullFurrows}`);
    on += g.plowedOn;
    steps += g.plowSteps;
  }
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(TRACTOR, { seed, ...options });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.plowSteps >= 3 * (1 + 2 + 3), `seed ${seed}: the hints followed, plowing ${g.plowSteps} steps, fewer than three furrows four pairs long`);
  }
  const g = new Game(TRACTOR, { seed: 4, ...options });
  for (const [a, b] of g.plan.slice(0, 6)) g.match(a, b);
  const before = g.fullFurrows;
  check(before < 3 && g.shuffle(), `the shuffle, with ${before} furrows plowed`);
  check(plowingIn(TRACTOR, g.line, g.furrow).full >= 3 - before, "the shuffle's new deal not plowing the furrows still to plow");
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won && g.fullFurrows >= 3, `the shuffle's new deal not won, plowing the rest of the furrows: ${g.fullFurrows} plowed`);
  const h = new Game(TRACTOR, { seed: 2, ...options });
  for (const [a, b] of h.plan) {
    if (h.plowedOn === 3) break;
    h.match(a, b);
  }
  const row = (game) => scoreOf(game, 0).rows.find(([what]) => what === 'Straight furrows');
  equal(row(h) && row(h).join(' | '), 'Straight furrows | 3 pairs plowed on, the longest 4 pairs | 60', "the score's row for the furrows");
  check(!row(new Game(TIMECLOCK, { seed: 3, ...dayOptions(FIRST) })), 'furrows scored on a board with none');
  let won = 0;
  let plowed = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(TRACTOR, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      r.match(...pairs[Math.floor(pick() * pairs.length)]);
    }
    if (r.won) won++;
    plowed += r.plowSteps;
  }
  return `${(free / 100).toFixed(0)} tiles free at the start; its own order plows ${(on / 100).toFixed(1)} pairs on, ${(steps / 100).toFixed(1)} steps; taking pairs at random, ${won} of 100 boards won, ${(plowed / 100).toFixed(1)} steps a board`;
});

test("2 pm is the gears: 100 tiles on three layers, eight across and nine down, a small brass gear above a big steel one, its deals taking both pairs of every kind they take, and meshing the gears, a pair with a tile from each gear's rim, for 20 points, turning them a notch", () => {
  equal(SIXTH.name, '2 pm', "the sixth hour's name");
  equal(SIXTH.title, 'The gears', "the sixth hour's title");
  equal(laborOf(GEARS), SIXTH, "the gears' hour");
  check(Object.keys(layouts).includes('GEARS'), 'the gears play by their address, #play/gears');
  equal(GEARS.count, 100, 'tiles');
  equal(GEARS.width / 2, 8, 'tiles across');
  equal(GEARS.height / 2, 9, 'tiles down');
  equal(GEARS.depth, 3, 'layers');
  equal(Object.keys(dayOptions(SIXTH)).join(), 'treats,ghostsFloat,wholeKinds,gears', 'its rules');
  equal(dayOptions(SIXTH).wholeKinds, true, 'both pairs of every kind dealt');
  equal(dayOptions(SIXTH).gears, GEAR_RIMS, 'its gears, as their look has them');
  check(['a small brass gear driving a big steel one', 'its teeth and the ring raised inside them', 'a tile from each gear\'s rim meshes the gears, for 20 points', 'turn a notch', 'the small one one way and the big one the other', 'carrying the tiles round their rims a place', "never leave a board that can't be won", 'they stick'].every((w) => SIXTH.text.includes(w)), "the card doesn't tell the gears");
  check(['Mesh the gears ⚙️', "a tile from each gear's bright rim meshes them, for 20 points", 'turn a notch', 'carrying the tiles round their rims a place'].every((w) => SIXTH.twist.includes(w)), "the twist doesn't tell the gears");
  equal(POINTS.mesh, 20, 'the points for a mesh');
});

test("the gears read as two, the small one above the big one, their teeth meshing in the row between them, half a tile in: the small gear's teeth round its edge, three at its top and those at its sides half a row down, its rim raised over its plate and its hub raised on the rim; the big one's teeth round its edge, its rim raised round its spokes and its hub on them; and each gear's rings, its teeth and its rim, in order round it", () => {
  equal([0, 2, 3, 4].map((y) => at(GEARS, 0, y)).join(' | '), '5,7,9 | 2,4,6,8,10,12 | 0,14 | 2,4,6,8,10,12', "the small gear's teeth round its plate, three at its top, half a tile in, and those at its sides half a row down");
  equal([...GEARS.x.keys()].filter((i) => GEARS.y[i] === 6).map((i) => `${GEARS.x[i]} ${gearsPart(GEARS, i)}`).join(', '), '3 gear-big-tooth, 5 gear-small-tooth, 7 gear-big-tooth, 9 gear-small-tooth, 11 gear-big-tooth', "the gears' teeth meshing, half a tile in, the small one's two between the big one's three");
  equal([8, 10, 12, 14, 16].map((y) => at(GEARS, 0, y)).join(' | '), '0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 2,4,6,8,10,12', "the big gear's plate and its teeth round it");
  for (const y of [2, 4, 8, 10, 12, 14]) equal(at(GEARS, 1, y), '2,4,6,8,10,12', `their rims and spokes raised on them, row ${y / 2}`);
  equal(`${at(GEARS, 2, 3)} ${at(GEARS, 2, 11)} ${GEARS.z.filter((z) => z === 2).length}`, '6,8 6,8 4', 'their hubs, raised on top');
  const parts = {};
  for (let i = 0; i < GEARS.count; i++) {
    const p = gearsPart(GEARS, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['gear-small-tooth', 'gear-small-rim', 'gear-small-plate', 'gear-small-hub', 'gear-big-tooth', 'gear-big-rim', 'gear-big-spoke', 'gear-big-plate', 'gear-big-hub'].map((p) => `${p} ${parts[p]}`).join(', '), 'gear-small-tooth 7, gear-small-rim 12, gear-small-plate 12, gear-small-hub 2, gear-big-tooth 17, gear-big-rim 16, gear-big-spoke 8, gear-big-plate 24, gear-big-hub 2', 'their parts, for their look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), GEARS.count, 'every tile a part');
  equal(SIXTH.look, gearsPart, 'the gears not tinted as their parts are');
  const placed = (ring) => ring.map((t) => `${GEARS.x[t]},${GEARS.y[t]}`).join(' ');
  const [small, big] = gearsOf(GEARS, GEAR_RIMS);
  equal(small.map(placed).join(' / '), '7,0 9,0 14,3 9,6 5,6 0,3 5,0 / 8,2 10,2 12,2 12,4 10,4 8,4 6,4 4,4 2,4 2,2 4,2 6,2', "the small gear's teeth and its rim, each in order clockwise round it from its top");
  equal(big.map(placed).join(' / '), '7,6 11,6 14,8 14,10 14,12 14,14 12,16 10,16 8,16 6,16 4,16 2,16 0,14 0,12 0,10 0,8 3,6 / 8,8 10,8 12,8 12,10 12,12 12,14 10,14 8,14 6,14 4,14 2,14 2,12 2,10 2,8 4,8 6,8', "the big gear's teeth and its rim, each in order clockwise round it from its top");
});

test("the gears' deals are won following the hints, which mesh them wherever they can, every turn leaving a board that can still be won, and so is a shuffle's new deal; and each mesh is 20 points", () => {
  const options = dayOptions(SIXTH);
  let free = 0;
  let meshed = 0;
  let turned = 0;
  let stuck = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(GEARS, { seed, ...options });
    free += g.freeTiles().length;
    g.on('mesh', ({ gears }) => {
      if (!gears) return;
      check(g.outlook === 'win' && g.line && g.line.length && g.holds(g.line), `seed ${seed}: no way to win after the gears turned`);
      check(gears.tiles.flat(2).every((t) => g.rimOf[t] >= 0), `seed ${seed}: the gears carrying a tile off their rims`);
    });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.meshes >= 4, `seed ${seed}: the hints followed, meshing the gears ${g.meshes} times`);
    meshed += g.meshes;
    turned += g.gearTurns;
    stuck += g.gearsStuck;
  }
  const g = new Game(GEARS, { seed: 4, ...options });
  for (let k = 0; k < 10; k++) g.match(...g.hint());
  const before = g.meshes;
  check(before > 0 && g.shuffle(), `the shuffle, with ${before} meshes made`);
  while (!g.won) {
    const pair = g.hint();
    check(pair && g.match(...pair), `after the shuffle, the hint with ${g.left} tiles left`);
    if (!pair) break;
  }
  check(g.won && g.meshes > before, `the shuffle's new deal not won, meshing the gears: ${g.meshes} meshes`);
  const h = new Game(GEARS, { seed: 2, ...options });
  while (h.meshes < 2) h.match(...h.hint());
  const row = (game) => scoreOf(game, 0).rows.find(([what]) => what === 'Gears meshed');
  equal(row(h) && row(h).join(' | '), 'Gears meshed | 2, turning 2 notches | 40', "the score's row for the gears");
  check(!row(new Game(TIMECLOCK, { seed: 3, ...dayOptions(FIRST) })), 'gears scored on a board with none');
  let won = 0;
  let random = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(GEARS, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      r.match(...pairs[Math.floor(pick() * pairs.length)]);
    }
    if (r.won) won++;
    random += r.meshes;
  }
  return `${(free / 12).toFixed(0)} tiles free at the start; the hints mesh the gears ${(meshed / 12).toFixed(1)} times a board, turning them ${(turned / 12).toFixed(1)} notches, stuck ${stuck} times in 12 boards; taking pairs at random, ${won} of 100 boards won, ${(random / 100).toFixed(1)} meshes a board`;
});

test("3 pm is the locomotive: 108 tiles on three layers, eight across and nine down, the steam locomotive and its tender heaped with coal, its deals taking both pairs of every kind they take, and keeping up steam: each pair burns a notch of it and is worth 5 points more while there's any, and a pair with coal from the tender stokes it three notches instead", () => {
  equal(SEVENTH.name, '3 pm', "the seventh hour's name");
  equal(SEVENTH.title, 'The locomotive', "the seventh hour's title");
  equal(laborOf(LOCOMOTIVE), SEVENTH, "the locomotive's hour");
  check(Object.keys(layouts).includes('LOCOMOTIVE'), 'the locomotive plays by its address, #play/locomotive');
  equal(LOCOMOTIVE.count, 108, 'tiles');
  equal(LOCOMOTIVE.width / 2, 8, 'tiles across');
  equal(LOCOMOTIVE.height / 2, 9, 'tiles down');
  equal(LOCOMOTIVE.depth, 3, 'layers');
  equal(Object.keys(dayOptions(SEVENTH)).join(), 'treats,ghostsFloat,wholeKinds,steam', 'its rules');
  equal(dayOptions(SEVENTH).wholeKinds, true, 'both pairs of every kind dealt');
  equal(dayOptions(SEVENTH).steam.coal, COAL, 'its coal, as its look has it');
  check(['keeping up steam', 'The boiler starts full, six notches on its gauge', 'worth 5 points more, and burns a notch of it', 'a pair with coal from the tender stokes the fire instead, three notches up, to full', 'Stoke at half or below, or the coal goes up the stack'].every((w) => SEVENTH.text.includes(w)), "the card doesn't tell the steam");
  check(['Keep up steam ♨️', 'each pair burns a notch of steam', "worth 5 points more while there's any", 'A pair with coal from the tender stokes it three notches instead, up to full'].every((w) => SEVENTH.twist.includes(w)), "the twist doesn't tell the steam");
  equal(`${FULL} ${STOKE} ${POINTS.steam}`, '6 3 5', 'the gauge full, a stoking, and the points for a pair under steam');
});

test("the locomotive reads as one, side on and facing right on the rails: the steam rising from its stack and drifting back over the cab, billowing up in layers, the cab with its roof and its lit window, standing out and out again, the boiler, the domes, the headlamp and the smokebox, the frame, the drivers with their hubs raised on them, and the cowcatcher; and behind it the tender, the coal heaped on it in layers, over its two wheels", () => {
  equal([0, 2].map((y) => at(LOCOMOTIVE, 0, y)).join(' | '), '4,6,8,10 | 4,6,8,12', 'the steam, drifting back from the stack');
  for (let y = 4; y <= 16; y += 2) equal(at(LOCOMOTIVE, 0, y), '0,2,4,6,8,10,12,14', `the tender, the cab, the boiler and the smokebox, the wheels and the rails, row ${y / 2}`);
  equal([0, 2].map((y) => `${at(LOCOMOTIVE, 1, y)} ${at(LOCOMOTIVE, 2, y)}`).join(' | '), '6,8 6,8 | 6,8 ', 'the steam billowing up in layers');
  equal([5, 7, 13].map((y) => at(LOCOMOTIVE, 1, y)).join(' | '), '0,2 | 0,2 | 7,11', 'the coal heaped on the tender, and the drivers\' hubs');
  equal(`${at(LOCOMOTIVE, 2, 5)} ${at(LOCOMOTIVE, 2, 7)} ${at(LOCOMOTIVE, 2, 6)} ${at(LOCOMOTIVE, 2, 8)} ${at(LOCOMOTIVE, 2, 10)}`, '1 1 8,10,12 4,6 4,6', 'the top of the heap, the boiler rounded on top, and the cab standing out again');
  const parts = {};
  for (let i = 0; i < LOCOMOTIVE.count; i++) {
    const p = locoPart(LOCOMOTIVE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['loco-steam', 'loco-stack', 'loco-roof', 'loco-window', 'loco-cab', 'loco-boiler', 'loco-dome', 'loco-lamp', 'loco-smokebox', 'loco-frame', 'loco-wheel', 'loco-hub', 'loco-pilot', 'loco-tender', 'loco-coal', 'loco-rail'].map((p) => `${p} ${parts[p]}`).join(', '), 'loco-steam 13, loco-stack 3, loco-roof 4, loco-window 2, loco-cab 12, loco-boiler 15, loco-dome 2, loco-lamp 1, loco-smokebox 6, loco-frame 6, loco-wheel 12, loco-hub 2, loco-pilot 4, loco-tender 6, loco-coal 12, loco-rail 8', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), LOCOMOTIVE.count, 'every tile a part');
  equal(SEVENTH.look, locoPart, 'the locomotive not tinted as its parts are');
  equal([0, 1, 2].map((z) => COAL.filter((t) => LOCOMOTIVE.z[t] === z).length).join(), '6,4,2', 'the coal heaped in layers');
  check(COAL.every((t) => LOCOMOTIVE.x[t] <= 2 && LOCOMOTIVE.y[t] <= 9), 'coal off the tender');
});

test("the locomotive's deals are won following the hints, which stoke the fire at half steam or below and leave the coal above it, and so is a shuffle's new deal; and each pair taken under steam is 5 points more", () => {
  const options = dayOptions(SEVENTH);
  let free = 0;
  let up = 0;
  let stoked = 0;
  let lost = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(LOCOMOTIVE, { seed, ...options });
    free += g.freeTiles().length;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.underSteam >= 32, `seed ${seed}: the hints followed, only ${g.underSteam} pairs taken under steam`);
    up += g.underSteam;
    stoked += g.stokings;
    lost += g.coalLost;
  }
  const g = new Game(LOCOMOTIVE, { seed: 4, ...options });
  for (let k = 0; k < 10; k++) g.match(...g.hint());
  const before = g.underSteam;
  check(g.shuffle(), 'the shuffle');
  while (!g.won) {
    const pair = g.hint();
    check(pair && g.match(...pair), `after the shuffle, the hint with ${g.left} tiles left`);
    if (!pair) break;
  }
  check(g.won && g.underSteam > before + 30, `the shuffle's new deal not won under steam: ${g.underSteam} pairs`);
  const h = new Game(LOCOMOTIVE, { seed: 2, ...options });
  for (let k = 0; k < 10; k++) h.match(...h.hint());
  const row = (game) => scoreOf(game, 0).rows.find(([what]) => what === 'Under steam');
  equal(row(h) && row(h).join(' | '), `Under steam | ${h.underSteam} of 10 pairs, stoked ${h.stokings} times | ${h.underSteam * 5}`, "the score's row for the steam");
  equal(`${h.underSteam} ${h.stokings}`, '10 2', 'the hints, ten pairs taken under steam, stoking twice');
  check(!row(new Game(TIMECLOCK, { seed: 3, ...dayOptions(FIRST) })), 'steam scored on a board with none');
  let won = 0;
  let random = 0;
  let wasted = 0;
  let matches = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(LOCOMOTIVE, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      r.match(...pairs[Math.floor(pick() * pairs.length)]);
    }
    if (r.won) won++;
    random += r.underSteam;
    wasted += r.coalLost;
    matches += r.matches;
  }
  check(lost / 12 < wasted / 100, `the hints losing as much coal up the stack as pairs taken at random: ${(lost / 12).toFixed(1)} notches a board, against ${(wasted / 100).toFixed(1)}`);
  return `${(free / 12).toFixed(0)} tiles free at the start; the hints take ${(up / 12).toFixed(1)} of 54 pairs under steam, stoking ${(stoked / 12).toFixed(1)} times and losing ${(lost / 12).toFixed(1)} notches of coal up the stack; taking pairs at random, ${won} of 100 boards won, ${(random / 100).toFixed(1)} of ${(matches / 100).toFixed(1)} pairs under steam, ${(wasted / 100).toFixed(1)} notches lost`;
});

test("4 pm is quitting time: the factory at the end of the day, the full set of 144 tiles on three layers, eight across and nine down, the most of the eight, turning over halfway as the whistle blows, a tile left without a partner kept on overtime", () => {
  equal(EIGHTH.name, '4 pm', "the eighth hour's name");
  equal(EIGHTH.title, 'Quitting time', "the eighth hour's title");
  equal(laborOf(FACTORY), EIGHTH, "the factory's hour");
  check(Object.keys(layouts).includes('FACTORY'), 'the factory plays by its address, #play/factory');
  equal(FACTORY.count, 144, 'tiles');
  equal(FACTORY.width / 2, 8, 'tiles across');
  equal(FACTORY.height / 2, 9, 'tiles down');
  equal(FACTORY.depth, 3, 'layers');
  const options = dayOptions(EIGHTH);
  equal(Object.keys(options).join(), 'treats,ghostsFloat,turnAt', 'its rules');
  equal(options.turnAt, 36, 'the matches before the whistle blows');
  equal(new Game(FACTORY, { seed: 1, ...options }).sideName, 'day', 'the side it starts on, the day');
  equal(EIGHTH.words, 'quitting', 'told as the whistle blowing at quitting time');
  check(LABOR_DAY.every((d, k) => k === 0 || d.layout.count > LABOR_DAY[k - 1].layout.count), 'the boards not growing through the day');
  check(['the whistle blows for quitting time', 'turns over', 'match on both sides', 'kept on overtime', 'stay where they were left'].every((w) => EIGHTH.text.includes(w)), "the card doesn't tell the whistle, or what a tile left alone becomes");
  check(['Quitting time 🏭', 'the whistle blows', 'match on both sides', 'kept on overtime ⏰'].every((w) => EIGHTH.twist.includes(w)), "the twist doesn't tell the whistle");
});

test("the factory reads as one: its tall chimney at the left, three layers deep, its cap at its top, the smoke drifting from it; the sawtooth roof's two teeth rising in half steps to their peaks, the peaks raised and the glass under each; the whistle at the roof's right end, its steam going up; the cornice, the clock raised on it; the brick front, two layers deep, the upper floor's tall windows, the band between the floors with the arch over the gate and the sign raised on it, and the gate between the lower windows; the piers standing out either side; and the yard along its foot, the fence raised on it, open at the gate, a lamp on the post under each pier", () => {
  equal([0, 2, 3, 4, 5, 6].map((y) => at(FACTORY, 0, y)).join(' | '), '0,2,4,6,14 | 0,6,12,14 | 4,10 | 0,2,6,8,12,14 | 4,10 | 0,2,6,8,12,14', 'the chimney, its smoke, the whistle and its steam, and the two teeth rising in half steps to their peaks');
  check([8, 10, 12, 14, 16].every((y) => at(FACTORY, 0, y) === '0,2,4,6,8,10,12,14'), 'the cornice, the front, and the yard, not across the board');
  check([2, 3, 4, 5, 6].every((y) => at(FACTORY, 1, y) === at(FACTORY, 0, y)), 'the chimney and the roof not two layers deep');
  equal(at(FACTORY, 1, 0), '0,2,14', 'the chimney, its smoke and the steam, raised');
  equal([8, 10, 12, 14, 16].map((y) => at(FACTORY, 1, y)).join(' | '), '0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14 | 0,2,4,10,12,14', 'the cornice, the front two layers deep, and the fence, open at the gate');
  equal([0, 2, 4, 6, 8].map((y) => at(FACTORY, 2, y)).join(' | '), '0 | 0,6,12,14 | 0 | 0 | 7', "the chimney three deep, the peaks and the whistle, and the clock");
  equal([10, 12, 14, 16].map((y) => at(FACTORY, 2, y)).join(' | '), '2,12 | 2,6,8,12 | 2,12 | 2,12', 'the piers either side, the sign between them, and the lamps under them');
  const parts = {};
  for (let i = 0; i < FACTORY.count; i++) {
    const p = factoryPart(FACTORY, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['chimney', 'cap', 'smoke', 'steam', 'whistle', 'roof', 'glass', 'cornice', 'clock', 'pier', 'brick', 'window', 'arch', 'sign', 'gate', 'fence', 'lamp', 'yard'].map((p) => `${p} ${parts[`factory-${p}`]}`).join(', '), 'chimney 11, cap 1, smoke 4, steam 2, whistle 3, roof 30, glass 4, cornice 16, clock 1, pier 6, brick 30, window 12, arch 2, sign 2, gate 4, fence 6, lamp 2, yard 8', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), FACTORY.count, 'every tile a part');
  equal(EIGHTH.look, factoryPart, 'the factory not tinted as its parts are');
});

test("the factory's deals can be won through the turn, and a player who takes pairs that match on both sides keeps no tile on overtime", () => {
  const options = dayOptions(EIGHTH);
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(FACTORY, { seed, ...options });
    let late = null;
    for (const [a, b] of g.plan) {
      const m = g.match(a, b);
      check(m, `seed ${seed}: a pair of the deal's own order cannot be taken`);
      if (!m) break;
      if (m.turned) late = m.souls.length;
    }
    check(g.won, `seed ${seed}: not cleared`);
    equal(`${late} ${g.sideName}`, '0 night', `seed ${seed}: the tiles kept on overtime as the whistle blew, and the side it ended on`);
  }
  let free = 0;
  let won = 0;
  let late = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(FACTORY, { seed, ...options });
    free += r.freeTiles().length;
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      const m = r.match(...pairs[Math.floor(pick() * pairs.length)]);
      if (m.turned) late += m.souls.length;
    }
    if (r.won) won++;
  }
  return `100 deals; ${(free / 100).toFixed(0)} tiles free at the start; taking pairs at random, ${won} of 100 boards won, ${(late / 100).toFixed(1)} tiles kept on overtime a board`;
});

test('a tile kept on overtime stays where it was left, held down as any tile is, and matches only another; and the score counts them', () => {
  const options = dayOptions(EIGHTH);
  let late = 0;
  let held = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(FACTORY, { seed, ...options });
    // Pairs that don't match on the evening's side, taken before the
    // whistle blows, leave their partners alone there.
    while (g.turnAhead && g.pairs().length) {
      const pairs = g.pairs();
      g.match(...(pairs.find(([a, b]) => MATCH[g.sides[1][a]] !== MATCH[g.sides[1][b]]) || pairs[0]));
    }
    if (g.turnAhead) continue; // stuck before the whistle blew
    const kept = [...FACTORY.x.keys()].filter((i) => g.present[i] && g.faces[i] === LOST);
    late += kept.length;
    const down = kept.filter((i) => !isFree(FACTORY, g.present, i));
    held += down.length;
    for (const t of down) check(!g.isFree(t), `seed ${seed}: a tile on overtime held down, free`);
    check(g.pairs().every(([a, b]) => (g.faces[a] === LOST) === (g.faces[b] === LOST)), `seed ${seed}: a tile on overtime paired with a tile of another kind`);
    const row = scoreOf(g, 0, TURNS.quitting.score).rows.find(([what]) => what === 'Overtime');
    equal(row && `${row[1]} | ${row[2]}`, `${kept.length} × 10 | ${kept.length * POINTS.soul}`, `seed ${seed}: the score's row for the tiles kept on overtime`);
  }
  check(late > 0 && held > 0, `${late} kept on overtime, ${held} of them held down: none to show held`);
  return `12 deals: ${late} tiles kept on overtime, ${held} of them covered or hemmed in`;
});

// Tiles kept on overtime held down, a careless pair before the whistle can
// leave one under its partner, and the board lost.
test('the hints find a way through quitting time, from a move of your own, wherever one is still there', () => {
  const options = dayOptions(EIGHTH);
  let tried = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const g = new Game(FACTORY, { seed, ...options });
    const own = g.pairs().find(([a, b]) => MATCH[g.sides[1][a]] !== MATCH[g.sides[1][b]]) || g.pairs()[0];
    g.match(...own);
    g.suggest();
    if (g.outlook !== 'win') continue;
    tried++;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
  }
  check(tried >= 6, `only ${tried} of 10 boards stayed winnable`);
  return `${tried} of 10 boards stayed winnable, and the hints won them all`;
});

test("quitting time's score is told in its own words, quitting time with no overtime, and the whistle blowing rings out", () => {
  const g = new Game(FACTORY, { seed: 4, ...dayOptions(EIGHTH) });
  for (const [a, b] of g.plan) g.match(a, b);
  const rows = scoreOf(g, 0, TURNS.quitting.score).rows.map((r) => r[0]);
  check(rows.includes('Quitting time with no overtime'), `the rows: ${rows.join(', ')}`);
  const w = TURNS.quitting;
  equal(`${w.ahead(3)} | ${w.after()} | ${w.soul}`, '🕓 <b>3</b> to the whistle | 🏭 quitting time | ⏰', 'the top bar, before and after');
  check(w.woke(2).includes('2 tiles are kept on overtime') && w.woke(1).includes('1 tile is kept on overtime') && w.woke(0) === 'Everyone clocks out on time.', 'the turn, told');
  equal(w.ring(), 'quittingTime', 'the sound of the turn');
  check(typeof Sound.prototype.quittingTime === 'function', 'no sound of the whistle blowing');
});
