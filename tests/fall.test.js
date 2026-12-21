import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { SCHOOLBUS, APPLE, FAIR, MAZE, SCARECROW, GEESE, MOON, MAPLE } from '../js/engine/layouts.js';
import { isFree } from '../js/engine/layout.js';
import { MATCH, LOST } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { seeded } from '../js/engine/rng.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL, fallOf, busPart, applePart, fairPart, CARS, mazePart, WAY, scarecrowPart, HIM, geesePart, LINE, moonPart, maplePart } from '../js/fall.js';
import { firstLead, leadAlong } from '../js/engine/lead.js';
import { EVERY, broughtInBy } from '../js/engine/moonlight.js';
import { theme } from '../js/themes.js';
import { scoreOf, POINTS } from '../js/score.js';
import { TURNS, GIFTS, wordsOf } from '../js/words.js';
import { Sound } from '../js/ui/sound.js';

const FIRST = FALL[0];
const SECOND = FALL[1];
const THIRD = FALL[2];
const FOURTH = FALL[3];
const FIFTH = FALL[4];
const SIXTH = FALL[5];
const SEVENTH = FALL[6];
const EIGHTH = FALL[7];

// Its chapters, in turn, from back to school to the leaves turning.
const CHAPTERS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'].map((n) => `The ${n} chapter`);

// The tiles on a layer in a row, given in half tiles, by where each starts
// across.
const at = (L, z, y) => [...L.x.keys()].filter((i) => L.z[i] === z && L.y[i] === y).map((i) => L.x[i]).join();

// The school bus's tiles of a part.
const partOf = (part) => [...SCHOOLBUS.x.keys()].filter((i) => busPart(SCHOOLBUS, i) === part);

// The apple's tiles of a part.
const applePartOf = (part) => [...APPLE.x.keys()].filter((i) => applePart(APPLE, i) === part);

// The Ferris wheel's tiles of a part.
const fairPartOf = (part) => [...FAIR.x.keys()].filter((i) => fairPart(FAIR, i) === part);

test('the Start of Fall is told in eight chapters, each its own board, none more than eight tiles across, and ready to play, all eight made', () => {
  for (const d of FALL) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 8, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(FALL.map((d) => d.layout)).size, FALL.length, 'boards, one a chapter');
  equal(FALL.map((d) => d.name).join(', '), CHAPTERS.join(', '), 'its chapters, in turn');
  check(theme('fall').ready, 'the Start of Fall not ready, with all eight of its boards made');
});

test('the first chapter is back to school, the gentle start: the school bus, 80 tiles on three layers, eight across and nine down, and no twist', () => {
  equal(FIRST.name, 'The first chapter', "the first chapter's name");
  equal(FIRST.title, 'Back to school', "the first chapter's title");
  equal(fallOf(SCHOOLBUS), FIRST, "the school bus's chapter");
  check(Object.keys(layouts).includes('SCHOOLBUS'), 'the school bus plays by its address, #play/schoolbus');
  equal(SCHOOLBUS.count, 80, 'tiles');
  equal(SCHOOLBUS.width / 2, 8, 'tiles across');
  equal(SCHOOLBUS.height / 2, 9, 'tiles down');
  equal(SCHOOLBUS.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
  check(!FIRST.twist, 'the gentle start has a twist to tell');
});

test('the school bus reads as one, seen from the front: the lights and the sign across its roof, the red raised at the corners; its windshield, its post raised between the panes; the mirrors out on their arms, the stop arm swung out at its side, its hood raised, the grille on it, and the bumper raised across its foot, half a tile out either side, over its tires', () => {
  const six = '2,4,6,8,10,12';
  equal([0, 2, 4, 6, 8].map((y) => at(SCHOOLBUS, 0, y)).join(' | '), `${six} | ${six} | 0,${six},14 | ${six} | ${six},14`, 'its roof, its windshield with the mirrors out either side, and the stop arm out at its side');
  for (let y = 10; y <= 14; y += 2) equal(at(SCHOOLBUS, 0, y), six, `its front's row ${y / 2}`);
  equal(at(SCHOOLBUS, 0, 16), '2,4,10,12', 'its tires');
  equal([0, 2, 4].map((y) => at(SCHOOLBUS, 1, y)).join(' | '), '2,12 | 7 | 7', 'the red lights raised at the corners, and the post raised between the panes');
  equal([8, 10, 12, 14].map((y) => at(SCHOOLBUS, 1, y)).join(' | '), '5,7,9 | 3,5,7,9,11 | 5,7,9 | 1,3,5,7,9,11,13', 'the hood, the headlights either side of it, and the bumper, raised, half a tile out either side');
  equal([8, 10, 12].map((y) => at(SCHOOLBUS, 2, y)).join(' | '), '7 | 7 | 7', 'the grille, raised on the hood');
  const parts = {};
  for (let i = 0; i < SCHOOLBUS.count; i++) {
    const p = busPart(SCHOOLBUS, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['bus-light-red', 'bus-light-amber', 'bus-sign', 'bus-glass', 'bus-post', 'bus-mirror', 'bus-stop', 'bus-body', 'bus-fender', 'bus-shadow', 'bus-tire', 'bus-hood', 'bus-headlight', 'bus-bumper', 'bus-grille'].map((p) => `${p} ${parts[p]}`).join(', '), 'bus-light-red 4, bus-light-amber 2, bus-sign 2, bus-glass 12, bus-post 2, bus-mirror 2, bus-stop 1, bus-body 20, bus-fender 4, bus-shadow 6, bus-tire 4, bus-hood 9, bus-headlight 2, bus-bumper 7, bus-grille 3', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), SCHOOLBUS.count, 'every tile a part');
  equal(partOf('bus-light-red').map((i) => `${SCHOOLBUS.x[i]},${SCHOOLBUS.y[i]},${SCHOOLBUS.z[i]}`).join(' '), '2,0,0 12,0,0 2,0,1 12,0,1', 'the red lights at the corners of its roof, and raised on them');
  equal(partOf('bus-stop').map((i) => `${SCHOOLBUS.x[i]},${SCHOOLBUS.y[i]}`).join(), '14,8', 'the stop arm, swung out at the side of the bus the driver sits on, at the right as it faces us');
  equal(FIRST.look, busPart, 'the school bus not tinted as its parts are');
});

test("the school bus's deals can be won in the order they were dealt, with the stop arm and the mirrors free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(SCHOOLBUS, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  const g = new Game(SCHOOLBUS, { seed: 1, ...options });
  const out = [...partOf('bus-stop'), ...partOf('bus-mirror')];
  equal(out.length, 3, 'the stop arm and the mirrors');
  for (const i of out) check(g.isFree(i), `${busPart(SCHOOLBUS, i)} is not free at the start`);
  check(FIRST.text.includes("as the stop arm swung out at the bus's side is, and the mirrors out on their arms"), "the card doesn't tell the free-tile rule by the stop arm and the mirrors");
  check(free / 200 >= 26 && free / 200 <= 35, `${(free / 200).toFixed(0)} tiles free at the start, where the gentle starts have 26 to 35`);
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test('the second chapter is apple picking: the apple on its branch, 88 tiles on three layers, eight across and nine down, its apples weighed in', () => {
  equal(SECOND.name, 'The second chapter', "the second chapter's name");
  equal(SECOND.title, 'Apple picking', "the second chapter's title");
  equal(fallOf(APPLE), SECOND, "the apple's chapter");
  check(Object.keys(layouts).includes('APPLE'), 'the apple plays by its address, #play/apple');
  equal(APPLE.count, 88, 'tiles');
  equal(APPLE.width / 2, 8, 'tiles across');
  equal(APPLE.height / 2, 9, 'tiles down');
  equal(APPLE.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(SECOND)), JSON.stringify({ treats: false, ghostsFloat: false, weighIn: true }), 'its apples weighed in');
  check(SECOND.twist.startsWith('Weigh them in 🧺') && SECOND.text.includes('exactly ten pounds'), 'the weigh-in not told');
});

test('the apple reads as one, hanging from its branch: the branch along the top, the stem from its end, a leaf beside it and another raised on it, and the apple round below, its dome raised over its middle, its top on that and the shine at its upper left', () => {
  equal([0, 2, 4].map((y) => at(APPLE, 0, y)).join(' | '), '0,2,4,6 | 7,9,11 | 2,4,10,12', "the branch, the stem from its end and the leaf beside it, and the apple's shoulders, the stem hanging into the dip between them");
  for (let y = 6; y <= 14; y += 2) equal(at(APPLE, 0, y), '0,2,4,6,8,10,12,14', `the apple's row ${y / 2}, at its widest`);
  equal(at(APPLE, 0, 16), '2,4,6,8,10,12', 'its foot, narrowing');
  const dome = '3,5,7,9,11';
  equal([2, 7, 9, 11, 13].map((y) => at(APPLE, 1, y)).join(' | '), `10 | ${dome} | ${dome} | ${dome} | ${dome}`, 'the leaf raised on the leaf, and the dome');
  equal([8, 10, 12].map((y) => at(APPLE, 2, y)).join(' | '), '5,7,9 | 4,6,8,10 | 5,7,9', 'its top, raised on the dome');
  const parts = {};
  for (let i = 0; i < APPLE.count; i++) {
    const p = applePart(APPLE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['apple-branch', 'apple-stem', 'apple-leaf', 'apple-skin', 'apple-round', 'apple-top', 'apple-shine'].map((p) => `${p} ${parts[p]}`).join(', '), 'apple-branch 4, apple-stem 1, apple-leaf 3, apple-skin 50, apple-round 19, apple-top 9, apple-shine 2', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), APPLE.count, 'every tile a part');
  equal(applePartOf('apple-shine').map((i) => `${APPLE.x[i]},${APPLE.y[i]},${APPLE.z[i]}`).join(' '), '3,7,1 5,8,2', 'the shine, at the upper left of the dome and of its top');
  equal(SECOND.look, applePart, 'the apple not tinted as its parts are');
});

test("the apple's deals can be won in the order they were dealt, with the branch's ends, the stem and the raised leaf free from the start", () => {
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(APPLE, { seed, ...dayOptions(SECOND) });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  const g = new Game(APPLE, { seed: 1, ...dayOptions(SECOND) });
  const out = [...applePartOf('apple-branch').filter((i) => APPLE.x[i] === 0 || APPLE.x[i] === 6), ...applePartOf('apple-stem'), ...applePartOf('apple-leaf').filter((i) => APPLE.z[i] === 1)];
  equal(out.length, 4, "the branch's ends, the stem and the raised leaf");
  for (const i of out) check(g.isFree(i), `${applePart(APPLE, i)} at ${APPLE.x[i]},${APPLE.y[i]} is not free at the start`);
  check(free / 200 >= 26 && free / 200 <= 35, `${(free / 200).toFixed(0)} tiles free at the start`);
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test('the third chapter is the county fair: the Ferris wheel, 100 tiles on three layers, eight across and nine down, its cars kept for after dark', () => {
  equal(THIRD.name, 'The third chapter', "the third chapter's name");
  equal(THIRD.title, 'The county fair', "the third chapter's title");
  equal(fallOf(FAIR), THIRD, "the Ferris wheel's chapter");
  check(Object.keys(layouts).includes('FAIR'), 'the Ferris wheel plays by its address, #play/fair');
  equal(FAIR.count, 100, 'tiles');
  equal(FAIR.width / 2, 8, 'tiles across');
  equal(FAIR.height / 2, 9, 'tiles down');
  equal(FAIR.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(THIRD)), JSON.stringify({ treats: false, ghostsFloat: false, dusk: { cars: CARS } }), 'its cars kept for after dark');
  equal(CARS.length, 8, 'the cars');
  check(THIRD.twist.startsWith('After dark 🎡') && THIRD.text.includes('a ride in lights, for 20 points'), 'after dark not told');
  check(THIRD.nightSky && THIRD.nightSky.length === 2, 'no night sky for after dark');
});

test('the Ferris wheel reads as one: its eight cars round it, its lattice two layers deep, its rim raised round its edge, its spokes across it and the lattice again between them, the hub raised in the middle, over its legs, the platform under the bottom car, and the fairground, a fence raised along it', () => {
  const wheel = '3,5,7,9,11';
  equal([0, 2, 4, 6, 8, 10].map((y) => at(FAIR, 0, y)).join(' | '), `7 | 1,4,6,8,10,13 | ${wheel} | 0,${wheel},14 | ${wheel} | 1,4,6,8,10,13`, 'the top car, the wheel, and the cars round it');
  equal([12, 14, 16].map((y) => at(FAIR, 0, y)).join(' | '), '3,7,11 | 1,5,7,9,13 | 0,2,4,6,8,10,12,14', 'the legs, the bottom car between them, the platform between their feet, and the fairground');
  equal([2, 4, 6, 8, 10, 14, 16].map((y) => at(FAIR, 1, y)).join(' | '), `4,6,8,10 | ${wheel} | ${wheel} | ${wheel} | 4,6,8,10 | 6,8 | 1,3,5,9,11,13`, "the lattice's second layer, the platform's deck, and the fence along the fairground, open under the platform");
  equal([2, 4, 6, 8, 10].map((y) => at(FAIR, 2, y)).join(' | '), `4,6,8,10 | ${wheel} | ${wheel} | ${wheel} | 4,6,8,10`, 'the rim, the spokes, the lattice between them and the hub, raised');
  const parts = {};
  for (let i = 0; i < FAIR.count; i++) {
    const p = fairPart(FAIR, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['fair-car-red', 'fair-car-gold', 'fair-car-blue', 'fair-car-green', 'fair-rim', 'fair-spoke', 'fair-lattice', 'fair-hub', 'fair-leg', 'fair-platform', 'fair-deck', 'fair-ground', 'fair-fence'].map((p) => `${p} ${parts[p]}`).join(', '), 'fair-car-red 2, fair-car-gold 2, fair-car-blue 2, fair-car-green 2, fair-rim 14, fair-spoke 4, fair-lattice 50, fair-hub 1, fair-leg 4, fair-platform 3, fair-deck 2, fair-ground 8, fair-fence 6', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), FAIR.count, 'every tile a part');
  const [hub] = fairPartOf('fair-hub');
  equal(`${FAIR.x[hub]},${FAIR.y[hub]},${FAIR.z[hub]}`, '7,6,2', 'the hub, raised in the middle of the wheel');
  const round = (i) => (Math.atan2(FAIR.x[i] - FAIR.x[hub], FAIR.y[hub] - FAIR.y[i]) + 2 * Math.PI) % (2 * Math.PI);
  equal(CARS.slice().sort((a, b) => round(a) - round(b)).map((i) => `${FAIR.x[i]},${FAIR.y[i]} ${fairPart(FAIR, i).slice(9)}`).join(', '), '7,0 red, 13,2 gold, 14,6 blue, 13,10 green, 7,12 red, 1,10 gold, 0,6 blue, 1,2 green', 'the cars, round the wheel from its top, red, gold, blue and green in turn');
  equal(THIRD.look, fairPart, 'the Ferris wheel not tinted as its parts are');
});

test("the Ferris wheel's cars hang free, nothing on them, beside them or under them, free from the start and holding nothing down; and its deals can be won in the order they were dealt", () => {
  for (const c of CARS) {
    const where = `${FAIR.x[c]},${FAIR.y[c]}`;
    check(!FAIR.above[c].length && !FAIR.below[c].length, `the car at ${where} lies on a tile or under one`);
    check(!FAIR.left[c].length && !FAIR.right[c].length && !FAIR.opens[c].length, `the car at ${where} sits beside a tile`);
  }
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(FAIR, { seed, ...dayOptions(THIRD) });
    free += g.freeTiles().length;
    for (const c of CARS) check(g.isFree(c), `seed ${seed}: a car not free at the start`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  check(free / 200 >= 26 && free / 200 <= 35, `${(free / 200).toFixed(0)} tiles free at the start`);
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test('the fourth chapter is the corn maze: 102 tiles on three layers, eight across and nine down, its way through marked from the gate to the middle', () => {
  equal(FOURTH.name, 'The fourth chapter', "the fourth chapter's name");
  equal(FOURTH.title, 'The corn maze', "the fourth chapter's title");
  equal(fallOf(MAZE), FOURTH, "the corn maze's chapter");
  check(Object.keys(layouts).includes('MAZE'), 'the corn maze plays by its address, #play/maze');
  equal(MAZE.count, 102, 'tiles');
  equal(MAZE.width / 2, 8, 'tiles across');
  equal(MAZE.height / 2, 9, 'tiles down');
  equal(MAZE.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FOURTH)), JSON.stringify({ treats: false, ghostsFloat: false, maze: { way: WAY } }), 'its way through');
  equal(WAY.length, 11, "the way's tiles");
  check(FOURTH.twist.startsWith('The way through 🌽') && FOURTH.text.includes('for 10 points') && FOURTH.text.includes('50 more'), 'the way through not told');
});

test('the corn maze reads as one, seen from above: its fence round it, the gate at its foot and the hay bales stacked at the way in, its paths between the rows of corn, raised two high, and through the gaps in them, and the middle in a clearing of its own; and the way through runs from the gate along the paths to the middle', () => {
  const across = '0,2,4,6,8,10,12,14';
  check([0, 2, 4, 6, 8, 10, 12, 14].every((y) => at(MAZE, 0, y) === across), 'the field not eight tiles across, inside its fence');
  equal(at(MAZE, 0, 16), '0,2,4,6,10,12,14', 'the hay bales, and the way in between them');
  equal([4, 8, 10, 16].map((y) => at(MAZE, 1, y)).join(' | '), '2,6,8,10,12 | 2,4,8,10 | 4,6,8,10 | 2,4,6,10,12', 'the corn raised in its rows, and the hay bales stacked');
  equal([4, 8, 10].map((y) => at(MAZE, 2, y)).join(' | '), '2,6,8,10,12 | 2,4,8,10 | 4,6,8,10', 'the corn raised again, two high');
  const parts = {};
  for (let i = 0; i < MAZE.count; i++) {
    const p = mazePart(MAZE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['maze-fence', 'maze-gate', 'maze-hay', 'maze-corn', 'maze-stalk', 'maze-path', 'maze-middle'].map((p) => `${p} ${parts[p]}`).join(', '), 'maze-fence 27, maze-gate 1, maze-hay 12, maze-corn 13, maze-stalk 26, maze-path 22, maze-middle 1', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), MAZE.count, 'every tile a part');
  equal(WAY.map((i) => `${MAZE.x[i]},${MAZE.y[i]}`).join(' '), '8,14 8,12 10,12 12,12 12,10 12,8 12,6 10,6 8,6 6,6 6,8', 'the way, from the gate right along the bottom path, up the right-hand side and left along the second path from the top, down into the middle');
  equal(WAY.map((i) => mazePart(MAZE, i)).join(), ['maze-gate', ...Array(9).fill('maze-path'), 'maze-middle'].join(), 'the way through the gate, along the paths, to the middle');
  for (let k = 1; k < WAY.length; k++) {
    const [a, b] = [WAY[k - 1], WAY[k]];
    equal(Math.abs(MAZE.x[a] - MAZE.x[b]) + Math.abs(MAZE.y[a] - MAZE.y[b]), 2, `the way's step ${k} beside the one before it`);
  }
  check(WAY.every((i) => MAZE.z[i] === 0 && !MAZE.above[i].length), 'a tile of the way under the corn');
  equal(FOURTH.look, mazePart, 'the corn maze not tinted as its parts are');
});

test("the corn maze's deals can be won in the order they were dealt, taking the way through in turn", () => {
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(MAZE, { seed, ...dayOptions(FOURTH) });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.steps === 11 && g.wrongTurns === 0, `seed ${seed}: not cleared, taking the way through in turn`);
  }
  check(free / 200 >= 26 && free / 200 <= 35, `${(free / 200).toFixed(0)} tiles free at the start`);
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test('the fifth chapter is the scarecrow: 116 tiles on three layers, eight across and nine down, the crows coming for the corn and only the scarecrow himself to scatter them', () => {
  equal(FIFTH.name, 'The fifth chapter', "the fifth chapter's name");
  equal(FIFTH.title, 'The scarecrow', "the fifth chapter's title");
  equal(fallOf(SCARECROW), FIFTH, "the scarecrow's chapter");
  check(Object.keys(layouts).includes('SCARECROW'), 'the scarecrow plays by its address, #play/scarecrow');
  equal(SCARECROW.count, 116, 'tiles');
  equal(SCARECROW.width / 2, 8, 'tiles across');
  equal(SCARECROW.height / 2, 9, 'tiles down');
  equal(SCARECROW.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIFTH)), JSON.stringify({ treats: false, ghostsFloat: false, crows: { him: HIM } }), 'the scarecrow himself');
  equal(HIM.length, 44, 'his tiles');
  check(FIFTH.twist.startsWith('Scatter the crows 👒') && FIFTH.text.includes('10 points a crow') && FIFTH.text.includes('30 more'), 'the crows not told');
});

test('the scarecrow reads as one, out in the cornfield, eight tiles across: his straw hat, its brim and band, his head and face; his arms out along the crossbar, straw at his hands; his shirt, a patch on its front, his trousers and straw at his feet, three tiles wide down the middle, half a tile in, his post raised from between his feet down to the ground; and the tall corn raised either side of him, its tassels along the top, half a tile of the corn below showing between, on the ground', () => {
  const across = '0,2,4,6,8,10,12,14';
  const middle = '5,7,9';
  const beside = '0,2,5,7,9,12,14';
  equal([0, 2, 4].map((y) => at(SCARECROW, 0, y)).join(' | '), `${middle} | 1,3,5,7,9,11,13 | ${middle}`, 'his hat, its brim and his head');
  check([6, 8, 10, 12, 14, 16].every((y) => at(SCARECROW, 0, y) === across), 'the crossbar and the cornfield not eight tiles across');
  equal([0, 2, 4, 6].map((y) => at(SCARECROW, 1, y)).join(' | '), `${middle} | ${middle} | ${middle} | ${across}`, 'his hat, its band and his head raised, and his sleeves, straw at his hands');
  equal([8, 10, 12, 14, 16].map((y) => at(SCARECROW, 1, y)).join(' | '), `${beside} | ${beside} | ${beside} | ${beside} | 0,2,4,7,10,12,14`, 'his shirt and trousers, his feet and his post, and the tall corn either side of him, half a tile from him');
  equal([1, 4, 9].map((y) => at(SCARECROW, 2, y)).join(' | '), '7 | 7 | 7', "his hat's crown, his face and the patch on his shirt");
  const parts = {};
  for (let i = 0; i < SCARECROW.count; i++) {
    const p = scarecrowPart(SCARECROW, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  const his = ['hat', 'brim', 'band', 'head', 'face', 'straw', 'sleeve', 'shirt', 'patch', 'trousers'];
  const field = ['crossbar', 'post', 'tassel', 'corn', 'tall', 'ground'];
  equal([...his, ...field].map((p) => `${p} ${parts[`scarecrow-${p}`]}`).join(', '), 'hat 7, brim 7, band 3, head 6, face 1, straw 4, sleeve 6, shirt 6, patch 1, trousers 3, crossbar 8, post 2, tassel 4, corn 32, tall 18, ground 8', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), SCARECROW.count, 'every tile a part');
  equal(HIM.join(), [...SCARECROW.x.keys()].filter((i) => his.includes(scarecrowPart(SCARECROW, i).slice(10))).join(), 'the scarecrow himself, all but his post and the corn');
  const where = (part) => [...SCARECROW.x.keys()].filter((i) => scarecrowPart(SCARECROW, i) === `scarecrow-${part}`).map((i) => `${SCARECROW.x[i]},${SCARECROW.y[i] / 2}`);
  equal(where('post').join(' | '), '7,7 | 7,8', 'his post not raised down the middle from between his feet to the ground');
  equal(where('straw').join(' | '), '0,3 | 14,3 | 5,7 | 9,7', 'the straw not at his hands and his feet');
  equal(FIFTH.look, scarecrowPart, 'the scarecrow not tinted as its parts are');
});

test("the board knows the scarecrow's own tiles, to stitch them round their edges: the 44 of him while they're on the board, and none of the corn, his post or crossbar, or the ground", () => {
  const g = new Game(SCARECROW, { seed: 1, ...dayOptions(FIFTH) });
  const his = [...SCARECROW.x.keys()].filter((i) => g.isHim(i));
  equal(his.join(), HIM.join(), 'his tiles');
  equal(his.length, 44, 'his tiles, counted');
  check(his.every((i) => !/-(corn|tall|tassel|post|crossbar|ground)$/.test(scarecrowPart(SCARECROW, i))), 'a tile of the corn, his post or the ground taken for his');
  const taken = g.plan.find(([a]) => HIM.includes(a));
  for (const [a, b] of g.plan) {
    g.match(a, b);
    if (a === taken[0]) break;
  }
  check(!g.isHim(taken[0]) && !g.isHim(taken[1]), 'a pair of his, taken, still his on the board');
});

test("the scarecrow's deals can be won in the order they were dealt, scattering a whole flock each time, none eating its fill", () => {
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(SCARECROW, { seed, ...dayOptions(FIFTH) });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.wholeFlocks === 4 && g.crowsFed === 0, `seed ${seed}: not cleared, scattering ${g.wholeFlocks} whole flocks and ${g.crowsFed} crows eating their fill`);
  }
  equal(free / 200, 42, 'tiles free at the start');
  return '200 deals; 42 tiles free at the start';
});

test('the sixth chapter is flying south: 124 tiles on three layers, eight across and nine down, the geese in their V over the fields, three back along each arm from the lead goose at its point, taking turns at the point every five matches', () => {
  equal(SIXTH.name, 'The sixth chapter', "the sixth chapter's name");
  equal(SIXTH.title, 'Flying south', "the sixth chapter's title");
  equal(fallOf(GEESE), SIXTH, "the geese's chapter");
  check(Object.keys(layouts).includes('GEESE'), 'the geese play by their address, #play/geese');
  equal(GEESE.count, 124, 'tiles');
  equal(GEESE.width / 2, 8, 'tiles across');
  equal(GEESE.height / 2, 9, 'tiles down');
  equal(GEESE.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(SIXTH)), JSON.stringify({ treats: false, ghostsFloat: false, lead: { geese: LINE, every: 5 } }), 'the geese taking turns at the point every five matches');
  const where = (tiles) => `${GEESE.x[tiles[0]] / 2},${GEESE.y[tiles[0]] / 2}`;
  equal(LINE.map(where).join(' | '), '3.5,4 | 2.5,3 | 4.5,3 | 1.5,2 | 5.5,2 | 0.5,1 | 6.5,1', 'the geese in line: the lead goose at the point, then back along the arms, left and right by turns');
  check(LINE.every((tiles) => tiles.length === 3 && tiles.every((t, z) => GEESE.z[t] === z && where([t]) === where(tiles))), "each goose not three tiles high, its wings, its body and its head, from the bottom up");
  check(SIXTH.twist.startsWith('Changing the lead 🪿') && ['every five matches', 'next in line', 'ringed', 'any of its kind', '15 points'].every((w) => SIXTH.twist.includes(w)), 'the twist not told');
  check(['Every five matches', 'next in line', 'ringed', 'any of its kind', 'handed over smoothly', '15 points', 'raggedly'].every((w) => SIXTH.text.includes(w)), 'the card not telling the geese changing the lead');
});

test("the geese read as one, flying south over the fields: their V across the sky from near its top corners down to the lead goose over the middle of the horizon, the rows they fly in half a tile over, each goose its wings, its body raised on them and its head on that, and a low cloud either side under the arms; the woodlot along the horizon, the farm's silo and barn, and the fields, the hay bales on the raised stubble", () => {
  check([0, 10, 12, 14, 16].every((y) => at(GEESE, 0, y) === '0,2,4,6,8,10,12,14'), 'the top of the sky and the fields not eight tiles across');
  check([2, 4, 6, 8].every((y) => at(GEESE, 0, y) === '1,3,5,7,9,11,13'), 'the sky the geese fly in not seven tiles across, half a tile over');
  equal([2, 4, 6, 8].map((y) => at(GEESE, 1, y)).join(' | '), '1,13 | 3,11 | 1,5,9,13 | 1,3,7,11,13', "the geese's bodies in their V, and the low clouds under its arms");
  equal([2, 4, 6, 8].map((y) => at(GEESE, 2, y)).join(' | '), '1,13 | 3,11 | 5,9 | 1,7,13', "and their heads, and the clouds' puffs");
  equal([10, 12, 14, 16].map((y) => at(GEESE, 1, y)).join(' | '), '0,2,4,6,14 | 8,10,12,14 | 8,10,12,14 | 0,2,4,6,8,10,12,14', 'the woodlot and the silo, the barn, and the stubble');
  equal([10, 12, 14, 16].map((y) => at(GEESE, 2, y)).join(' | '), '0,2,4,6,14 | 8,10,12 | 10 | 2,6,10,12', "the woodlot's nearer trees and the silo's cap, the barn's roof and its door, and the hay bales");
  const parts = {};
  for (let i = 0; i < GEESE.count; i++) {
    const p = geesePart(GEESE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  const names = ['head', 'body', 'wings', 'high', 'sky', 'haze', 'cloud', 'hills', 'maple', 'aspen', 'silo', 'cap', 'barn', 'roof', 'door', 'pasture', 'plowed', 'stubble', 'bale'];
  equal(names.map((p) => `${p} ${parts[`geese-${p}`]}`).join(', '), 'head 7, body 7, wings 7, high 8, sky 10, haze 11, cloud 8, hills 8, maple 4, aspen 4, silo 3, cap 1, barn 6, roof 3, door 1, pasture 8, plowed 8, stubble 16, bale 4', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), GEESE.count, 'every tile a part');
  check([...GEESE.x.keys()].every((i) => LINE.some((tiles) => tiles.includes(i)) === ['geese-head', 'geese-body', 'geese-wings'].includes(geesePart(GEESE, i))), 'the geese not the tiles of the line');
  equal(SIXTH.look, geesePart, 'the geese not tinted as their parts are');
});

test("the geese's deals can be won in the order they were dealt, handing every lead over smoothly", () => {
  let free = 0;
  const all = new Uint8Array(GEESE.count).fill(1);
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(GEESE, { seed, ...dayOptions(SIXTH) });
    free += g.freeTiles().length;
    equal(leadAlong(g.geese, g.goose, g.plan, firstLead(LINE, all), 0, all, 5, GEESE.count / 2).smooth, 12, `seed ${seed}: leads the deal's own order hands over smoothly`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.leadSmooth === 12 && g.leadRagged === 0, `seed ${seed}: not cleared, handing ${g.leadSmooth} leads over smoothly and ${g.leadRagged} raggedly`);
  }
  equal(free / 200, 34, 'tiles free at the start');
  return '200 deals; 34 tiles free at the start';
});

test('the seventh chapter is the harvest moon: 126 tiles on three layers, eight across and nine down, the full moon rising over the barn, its light rising up the board a row every four matches and setting again', () => {
  equal(SEVENTH.name, 'The seventh chapter', "the seventh chapter's name");
  equal(SEVENTH.title, 'The harvest moon', "the seventh chapter's title");
  equal(fallOf(MOON), SEVENTH, "the harvest moon's chapter");
  check(Object.keys(layouts).includes('MOON'), 'the harvest moon plays by its address, #play/moon');
  equal(MOON.count, 126, 'tiles');
  equal(MOON.width / 2, 8, 'tiles across');
  equal(MOON.height / 2, 9, 'tiles down');
  equal(MOON.depth, 3, 'layers');
  equal(EVERY, 4, 'the matches the moon stays on a row');
  equal(JSON.stringify(dayOptions(SEVENTH)), JSON.stringify({ treats: false, ghostsFloat: false, moonlight: 4 }), 'the moon rising a row every four matches');
  check(SEVENTH.twist.startsWith('By the light of the moon 🌕') && ['every four matches', 'from the foot to the top', 'setting again', 'moonlit row', '10 points'].every((w) => SEVENTH.twist.includes(w)), 'the twist not told');
  check(['every four matches', 'sets again', 'moonlit row', 'brought in by moonlight', '10 points'].every((w) => SEVENTH.text.includes(w)), 'the card not telling the pairs brought in by moonlight');
});

test("the harvest moon reads as one, rising over the barn on a September night: the moon full and huge, raised on the night sky, its face raised on it, its glow round it, a star raised in each top corner, and its lower edge behind the barn's roof; the barn, its hayloft door and its big doors; the fields either side under the far hills, a corn shock in each; and the pumpkin patch either side of the lane at the foot", () => {
  const across = '0,2,4,6,8,10,12,14';
  check([0, 2, 4, 6, 8, 10, 12, 14, 16].every((y) => at(MOON, 0, y) === across), 'the night sky, the farm and the lane not eight tiles across');
  const six = '2,4,6,8,10,12';
  equal([0, 2, 4, 6, 8].map((y) => at(MOON, 1, y)).join(' | '), `0,4,6,8,10,14 | ${six} | ${six} | ${six} | 4,6,8,10`, 'the moon, full and huge, and a star in each top corner');
  equal([2, 4, 6].map((y) => at(MOON, 2, y)).join(' | '), '6,8 | 4,6,8,10 | 6,8', "the moon's face, raised on it");
  equal([10, 12, 14, 16].map((y) => at(MOON, 1, y)).join(' | '), '3,5,7,9,11 | 2,7,12 | 5,7,9 | 1,4,10,13', "the roof's lower slopes, the hayloft door between the corn shocks, the big doors and the pumpkins");
  equal(at(MOON, 2, 8), '5,7,9', "the roof's peak, over the moon's lower edge");
  const parts = {};
  for (let i = 0; i < MOON.count; i++) {
    const p = moonPart(MOON, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  const names = ['night', 'dusk', 'star', 'glow', 'disc', 'sea', 'roof', 'gable', 'barn', 'loft', 'door', 'hills', 'field', 'shock', 'patch', 'pumpkin', 'lane'];
  equal(names.map((p) => `${p} ${parts[`moon-${p}`]}`).join(', '), 'night 2, dusk 4, star 2, glow 34, disc 31, sea 3, roof 8, gable 4, barn 8, loft 1, door 3, hills 4, field 8, shock 2, patch 6, pumpkin 4, lane 2', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), MOON.count, 'every tile a part');
  const raised = (i) => MOON.z[i] > 0 && MOON.y[i] <= 8;
  const moon = [...MOON.x.keys()].filter((i) => ['moon-disc', 'moon-sea'].includes(moonPart(MOON, i)));
  check(moon.every(raised), 'the moon not raised on the sky');
  equal(moon.filter((i) => moonPart(MOON, i) === 'moon-sea').map((i) => MOON.z[i]).join(), '2,2,2', "the moon's seas, on its face");
  equal([...MOON.x.keys()].filter((i) => raised(i) && !moon.includes(i)).map((i) => `${moonPart(MOON, i).slice(5)} ${MOON.x[i]},${MOON.y[i]},${MOON.z[i]}`).join(' | '), 'star 0,0,1 | star 14,0,1 | roof 5,8,2 | roof 7,8,2 | roof 9,8,2', "all that's raised on the sky the moon, but the stars in its top corners and the roof's peak over its lower edge");
  equal(SEVENTH.look, moonPart, 'the harvest moon not tinted as its parts are');
});

test("the harvest moon's deals can be won in the order they were dealt, bringing pairs in by moonlight as the moon rises and sets", () => {
  let free = 0;
  let brought = 0;
  let fewest = Infinity;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(MOON, { seed, ...dayOptions(SEVENTH) });
    free += g.freeTiles().length;
    const planned = broughtInBy(MOON, g.plan);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.harvest === planned, `seed ${seed}: not cleared, bringing in ${g.harvest} pairs by moonlight of ${planned}`);
    brought += g.harvest;
    fewest = Math.min(fewest, g.harvest);
  }
  check(fewest >= 20, `a deal's own order bringing in only ${fewest} pairs by moonlight`);
  equal(free / 200, 43, 'tiles free at the start');
  return `200 deals; ${(brought / 200).toFixed(1)} pairs brought in by moonlight, at least ${fewest}; 43 tiles free at the start`;
});

test("the eighth chapter is the leaves turning: a maple in its full crown, on its trunk, the full set of 144 tiles on three layers, eight across and nine down, the most of the eight, turning over halfway from summer's green to fall's gold, a tile left without a partner still green", () => {
  equal(EIGHTH.name, 'The eighth chapter', "the eighth chapter's name");
  equal(EIGHTH.title, 'The leaves turn', "the eighth chapter's title");
  equal(fallOf(MAPLE), EIGHTH, "the maple's chapter");
  check(Object.keys(layouts).includes('MAPLE'), 'the maple plays by its address, #play/maple');
  equal(MAPLE.count, 144, 'tiles');
  equal(MAPLE.width / 2, 8, 'tiles across');
  equal(MAPLE.height / 2, 9, 'tiles down');
  equal(MAPLE.depth, 3, 'layers');
  check(FALL.every((d, k) => k === 0 || d.layout.count > FALL[k - 1].layout.count), 'the boards not growing chapter by chapter');
  const options = dayOptions(EIGHTH);
  equal(JSON.stringify(options), JSON.stringify({ treats: false, ghostsFloat: false, turnAt: 36 }), 'turning over after 36 matches, halfway');
  equal(new Game(MAPLE, { seed: 1, ...options }).sideName, 'day', "the side it starts on, summer's");
  equal(EIGHTH.words, 'leaves', 'told as the leaves turning');
  check(EIGHTH.turnedSky?.length === 2 && EIGHTH.turnedSky.join() !== EIGHTH.sky.join(), "no sky of its own for fall's side");
  check(['halfway through', "summer's green to fall's gold", 'match on both sides', 'still green 🍃', "a leaf that hasn't turned", 'stay where they were left'].every((w) => EIGHTH.text.includes(w)), "the card doesn't tell the leaves turning, or what a tile left alone becomes");
  check(EIGHTH.twist.startsWith('The leaves turn 🍁') && ["summer's green to fall's gold", 'match on both sides', 'still green 🍃', 'match each other'].every((w) => EIGHTH.twist.includes(w)), "the twist doesn't tell the leaves turning");
});

test('the maple reads as one: its crown round and full, its leaves piled up on three layers to its top, each drawn in from the one under it at the ends of its rows; its trunk raised from its roots; and the grass round them at the foot', () => {
  const [three, five, six, seven, eight] = ['5,7,9', '3,5,7,9,11', '2,4,6,8,10,12', '1,3,5,7,9,11,13', '0,2,4,6,8,10,12,14'];
  const crown = [0, 2, 4, 6, 8, 10, 12];
  equal(crown.map((y) => at(MAPLE, 0, y)).join(' | '), [six, eight, eight, eight, eight, eight, six].join(' | '), 'the crown, round');
  equal(crown.map((y) => at(MAPLE, 1, y)).join(' | '), [five, seven, seven, seven, seven, seven, five].join(' | '), "the crown's leaves piled on its edge, drawn in half a tile at either end");
  equal(crown.map((y) => at(MAPLE, 2, y)).join(' | '), [three, five, five, five, five, five, three].join(' | '), 'the crown piled to its top, drawn in a tile more');
  equal([14, 16].map((y) => `${at(MAPLE, 0, y)} / ${at(MAPLE, 1, y)}`).join(' | '), `${six} / 7 | ${eight} / 7`, 'the trunk raised from its roots, and the grass round them at the foot');
  const where = (part) => [...MAPLE.x.keys()].filter((i) => maplePart(MAPLE, i) === `maple-${part}`).map((i) => `${MAPLE.x[i]},${MAPLE.y[i]},${MAPLE.z[i]}`).join(' ');
  equal(`${where('trunk')} | ${where('roots')}`, '6,14,0 8,14,0 7,14,1 7,16,1 | 6,16,0 8,16,0', 'the trunk, raised from its roots');
  const parts = {};
  for (let i = 0; i < MAPLE.count; i++) {
    const p = maplePart(MAPLE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['edge', 'leaves', 'crown', 'top', 'trunk', 'roots', 'grass'].map((p) => `${p} ${parts[`maple-${p}`]}`).join(', '), 'edge 52, leaves 45, crown 22, top 9, trunk 4, roots 2, grass 10', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), MAPLE.count, 'every tile a part');
  equal(EIGHTH.look, maplePart, 'the maple not tinted as its parts are');
});

test("the maple's deals can be won through the turn, and a player who takes pairs that match on both sides leaves no leaf still green", () => {
  const options = dayOptions(EIGHTH);
  let free = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(MAPLE, { seed, ...options });
    free += g.freeTiles().length;
    let green = null;
    for (const [a, b] of g.plan) {
      const m = g.match(a, b);
      check(m, `seed ${seed}: a pair of the deal's own order cannot be taken`);
      if (!m) break;
      if (m.turned) green = m.souls.length;
    }
    check(g.won, `seed ${seed}: not cleared`);
    equal(`${green} ${g.sideName}`, '0 night', `seed ${seed}: the leaves still green as the maple turned, and the side it ended on`);
  }
  equal(free / 100, 34, 'tiles free at the start');
  let won = 0;
  let green = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const r = new Game(MAPLE, { seed, ...options });
    const pick = seeded(seed * 31 + 7);
    while (!r.won && r.pairs().length) {
      const pairs = r.pairs();
      const m = r.match(...pairs[Math.floor(pick() * pairs.length)]);
      if (m.turned) green += m.souls.length;
    }
    if (r.won) won++;
  }
  return `100 deals; 34 tiles free at the start; taking pairs at random, ${won} of 100 boards won, ${(green / 100).toFixed(1)} leaves still green a board`;
});

test('a leaf still green stays where it was left, held down as any tile is, and matches only another; and the score counts them', () => {
  const options = dayOptions(EIGHTH);
  let green = 0;
  let held = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(MAPLE, { seed, ...options });
    // Pairs that don't match on fall's side, taken before the maple turns,
    // leave their partners alone there.
    while (g.turnAhead && g.pairs().length) {
      const pairs = g.pairs();
      g.match(...(pairs.find(([a, b]) => MATCH[g.sides[1][a]] !== MATCH[g.sides[1][b]]) || pairs[0]));
    }
    if (g.turnAhead) continue; // stuck before the maple turned
    const kept = [...MAPLE.x.keys()].filter((i) => g.present[i] && g.faces[i] === LOST);
    green += kept.length;
    const down = kept.filter((i) => !isFree(MAPLE, g.present, i));
    held += down.length;
    for (const t of down) check(!g.isFree(t), `seed ${seed}: a leaf still green held down, free`);
    check(g.pairs().every(([a, b]) => (g.faces[a] === LOST) === (g.faces[b] === LOST)), `seed ${seed}: a leaf still green paired with a tile of another kind`);
    const row = scoreOf(g, 0, TURNS.leaves.score).rows.find(([what]) => what === 'Still green');
    equal(row && `${row[1]} | ${row[2]}`, `${kept.length} × 10 | ${kept.length * POINTS.soul}`, `seed ${seed}: the score's row for the leaves still green`);
  }
  check(green > 0 && held > 0, `${green} still green, ${held} of them held down: none to show held`);
  return `12 deals: ${green} leaves still green, ${held} of them covered or hemmed in`;
});

// Leaves still green held down, a careless pair before the maple turns can
// leave one under its partner, and the board lost.
test('the hints find a way through the leaves turning, from a move of your own, wherever one is still there', () => {
  const options = dayOptions(EIGHTH);
  let tried = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const g = new Game(MAPLE, { seed, ...options });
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

test("the leaves turning is told in its own words, the leaves turning with none left green, and the maple turning is heard", () => {
  const g = new Game(MAPLE, { seed: 4, ...dayOptions(EIGHTH) });
  for (const [a, b] of g.plan) g.match(a, b);
  const rows = scoreOf(g, 0, TURNS.leaves.score).rows.map((r) => r[0]);
  check(rows.includes('The leaves turn with none left green'), `the rows: ${rows.join(', ')}`);
  const w = TURNS.leaves;
  equal(`${w.ahead(3)} | ${w.after()} | ${w.soul}`, '🌳 <b>3</b> to fall | 🍁 the leaves turn | 🍃', 'the top bar, before and after');
  check(w.woke(2).includes('2 leaves are still green') && w.woke(1).includes('1 leaf is still green') && w.woke(0) === 'Every leaf has turned.', 'the turn, told');
  check(w.turned().includes("summer's green to fall's gold"), 'the maple turning, told');
  equal(w.ring(), 'mapleTurns', 'the sound of the turn');
  check(typeof Sound.prototype.mapleTurns === 'function', 'no sound of the maple turning');
});

test("a board in the Start of Fall's tiles outside its own gives its treats, from its red barns, and turning over is told as the leaves turning, with no maple there to turn gold", () => {
  const { treatSet, turnSet } = wordsOf('fall');
  equal(`${treatSet} ${turnSet}`, 'fall autumn', "the Start of Fall's treats and turning over, in its own words");
  const g = GIFTS.fall;
  equal(Object.values(g.icons).join(' '), '🧑‍🌾 🪜 🌾', 'the farmer, the orchard ladder and the hayride');
  check(g.from().includes('red barns') && g.names.key.includes('orchard ladder') && g.used.cat.includes('hayride'), 'the treats, told');
  const w = TURNS.autumn;
  equal(`${w.ahead(3)} | ${w.after()} | ${w.soul} | ${w.score.souls}`, '🌳 <b>3</b> to fall | 🍁 the leaves turn | 🍃 | Still green', 'the top bar and the score, as on the maple');
  check(!/maple|gold/i.test([w.turned(), w.soulsAhead, w.prompt, w.moon].join(' ')), 'told as the maple turning gold, where its tiles turn over to the night');
  equal(w.ring(), TURNS.leaves.ring(), 'the leaves turning, heard');
});
