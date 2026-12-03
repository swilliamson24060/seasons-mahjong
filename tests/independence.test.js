import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { FIFEDRUM, FLAG, BAND, BELL, ENGINE, LIBERTY, BALLOON } from '../js/engine/layouts.js';
import { Game } from '../js/engine/game.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE, independenceOf, drumPart, flagPart, bandPart, bellPart, enginePart, libertyPart, hatPart } from '../js/independence.js';
import { sideOf } from '../js/engine/march.js';
import { theme } from '../js/themes.js';

const FIRST = INDEPENDENCE[0];
const SECOND = INDEPENDENCE[1];
const THIRD = INDEPENDENCE[2];
const FOURTH = INDEPENDENCE[3];
const FIFTH = INDEPENDENCE[4];
const SIXTH = INDEPENDENCE[5];
const SEVENTH = INDEPENDENCE[6];

// The tiles on a layer in a row, given in half tiles, by where each starts
// across.
const at = (L, z, y) => [...L.x.keys()].filter((i) => L.z[i] === z && L.y[i] === y).map((i) => L.x[i]).join();

// The drumsticks' tips, out on their own over the drum.
const tips = () => [...FIFEDRUM.x.keys()].filter((i) => FIFEDRUM.y[i] === 0);

test('Independence Day is told in chapters, each its own board, none more than nine tiles across, and not ready while they are being made', () => {
  for (const d of INDEPENDENCE) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 9, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(INDEPENDENCE.map((d) => d.layout)).size, INDEPENDENCE.length, 'boards, one a chapter');
  check(INDEPENDENCE.length <= 8, `${INDEPENDENCE.length} chapters, more than eight`);
  check(!theme('independence').ready, 'Independence Day ready, with its boards still being made');
});

test('the first chapter is the fife and drum, the gentle start: 84 tiles on three layers, nine across, and no twist', () => {
  equal(FIRST.name, 'The first chapter', "the first chapter's name");
  equal(FIRST.title, 'The fife and drum', "the first chapter's title");
  equal(independenceOf(FIFEDRUM), FIRST, "the fife and drum's chapter");
  check(Object.keys(layouts).includes('FIFEDRUM'), 'the fife and drum play by their address, #play/fifedrum');
  equal(FIFEDRUM.count, 84, 'tiles');
  equal(FIFEDRUM.width / 2, 9, 'tiles across');
  equal(FIFEDRUM.height / 2, 11, 'tiles down');
  equal(FIFEDRUM.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
});

test('the fife and drum read as a fife and drum: the drumsticks crossed over the drum, its red hoops, its shell laced round with its rope, the gold eagle raised on it, and the fife lying in front of it', () => {
  equal([0, 2, 4].map((y) => at(FIFEDRUM, 0, y)).join(' | '), '4,12 | 6,10 | 8', 'the drumsticks, crossing over the drum');
  equal([6, 8, 16].map((y) => at(FIFEDRUM, 0, y)).join(' | '), '2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14,16 | 2,4,6,8,10,12,14', "the drum's top hoop, its shell, widest, and its bottom hoop");
  equal(at(FIFEDRUM, 0, 18), '', 'the drum, clear of the fife');
  equal(at(FIFEDRUM, 0, 20), '2,4,6,8,10,12,14', 'the fife, lying in front of it');
  equal(at(FIFEDRUM, 1, 8), '4,6,8,10,12', "the drum's shell, raised");
  equal([10, 12].map((y) => at(FIFEDRUM, 2, y)).join(' | '), '8 | 8', 'the eagle, raised on its middle');
  const parts = {};
  for (let i = 0; i < FIFEDRUM.count; i++) {
    const p = drumPart(FIFEDRUM, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['drumstick', 'drumstick-tip', 'drum-hoop', 'drum-shell', 'drum-rope', 'drum-eagle', 'fife', 'fife-hole'].map((p) => `${p} ${parts[p]}`).join(', '), 'drumstick 3, drumstick-tip 2, drum-hoop 14, drum-shell 36, drum-rope 20, drum-eagle 2, fife 4, fife-hole 3', 'their parts, for their look');
  equal(FIRST.look, drumPart, 'the fife and drum not tinted as their parts are');
});

test("the fife and drum's deals can be won in the order they were dealt, with the drumsticks' tips free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(FIFEDRUM, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  const g = new Game(FIFEDRUM, { seed: 1, ...options });
  equal(tips().length, 2, "the drumsticks' tips");
  for (const i of tips()) check(g.isFree(i), "a drumstick's tip is not free at the start");
  check(FIRST.text.includes('as the tips of the drumsticks are'), "the card doesn't tell the free-tile rule by the drumsticks' tips");
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test('the second chapter is the flag: 92 tiles on three layers, nine across, the marchers counting off one to nine', () => {
  equal(SECOND.name, 'The second chapter', "the second chapter's name");
  equal(SECOND.title, 'The flag', "the second chapter's title");
  equal(independenceOf(FLAG), SECOND, "the flag's chapter");
  check(Object.keys(layouts).includes('FLAG'), 'the flag plays by its address, #play/flag');
  equal(FLAG.count, 92, 'tiles');
  equal(FLAG.width / 2, 9, 'tiles across');
  equal(FLAG.height / 2, 11, 'tiles down');
  equal(FLAG.depth, 3, 'layers');
  check(FLAG.count > FIFEDRUM.count, 'no more tiles than the fife and drum');
  equal(JSON.stringify(dayOptions(SECOND)), JSON.stringify({ treats: false, ghostsFloat: false, countOff: true }), 'counting off');
  check(['count off', 'the next number', 'start again at one', 'passed over'].every((w) => SECOND.text.includes(w)), "the card doesn't tell the count");
});

test('the flag reads as Old Glory: the gold ball on its pole, the canton raised at its top left with its stars raised on it, seven stripes red and white by turns, and the stand at the pole\'s foot', () => {
  equal(at(FLAG, 0, 0), '0', 'the gold ball on the pole');
  for (let y = 2; y <= 14; y += 2) equal(at(FLAG, 0, y), '0,2,4,6,8,10,12,14,16', `the flag's row ${y / 2}, from the pole across`);
  equal([2, 4, 6, 8].map((y) => at(FLAG, 1, y)).join(' | '), '2,4,6,8 | 2,4,6,8 | 2,4,6,8 | 2,4,6,8', 'the canton, raised');
  equal([4, 6].map((y) => at(FLAG, 2, y)).join(' | '), '4,6 | 4,6', 'its stars, raised on it');
  equal(`${at(FLAG, 0, 16)} | ${at(FLAG, 0, 20)} | ${at(FLAG, 1, 20)}`, '0 | 0,2,4,6 | 2,4', 'the pole, and its stand');
  const parts = {};
  for (let i = 0; i < FLAG.count; i++) {
    const p = flagPart(FLAG, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['finial', 'flagpole', 'flag-stand', 'canton', 'flag-star', 'stripe-red', 'stripe-white'].map((p) => `${p} ${parts[p]}`).join(', '), 'finial 1, flagpole 9, flag-stand 6, canton 32, flag-star 4, stripe-red 24, stripe-white 16', 'its parts, for its look');
  equal(SECOND.look, flagPart, 'the flag not tinted as its parts are');
});

test('the third chapter is the marching band: 100 tiles on four layers, eight across, marching left, right', () => {
  equal(THIRD.name, 'The third chapter', "the third chapter's name");
  equal(THIRD.title, 'The marching band', "the third chapter's title");
  equal(independenceOf(BAND), THIRD, "the marching band's chapter");
  check(Object.keys(layouts).includes('BAND'), 'the marching band plays by its address, #play/band');
  equal(BAND.count, 100, 'tiles');
  equal(BAND.width / 2, 8, 'tiles across');
  equal(BAND.height / 2, 11, 'tiles down');
  equal(BAND.depth, 4, 'layers');
  check(BAND.count > FLAG.count, 'no more tiles than the flag');
  equal(JSON.stringify(dayOptions(THIRD)), JSON.stringify({ treats: false, ghostsFloat: false, march: true }), 'marching left, right');
  check(['left, right', 'steps off on the left', 'step in step', 'waiting on the same foot'].every((w) => THIRD.text.includes(w)), "the card doesn't tell the march");
  const sides = { left: 0, right: 0, none: 0 };
  for (let i = 0; i < BAND.count; i++) sides[sideOf(BAND, i) || 'none']++;
  equal(`${sides.left} ${sides.right} ${sides.none}`, '50 50 0', 'the tiles on each side, and on the middle');
});

test('the marching band reads as its big bass drum marching by: the shako over it, its red hoop round its white head, the blue star raised on it, and the legs under it, left, right', () => {
  equal([0, 2, 6, 12].map((y) => at(BAND, 0, y)).join(' | '), '6,8 | 4,6,8,10 | 0,2,4,6,8,10,12,14 | 4,6,8,10', 'the shako, and the drum, from its top to its widest and its bottom');
  equal([14, 16, 18, 20].map((y) => at(BAND, 0, y)).join(' | '), '4,10 | 4,10 | 4,10 | 2,4,10,12', 'the legs, the spats and the shoes, turned out');
  equal([0, 6].map((y) => at(BAND, 2, y)).join(' | '), '6,8 | 2,4,6,8,10,12', 'the shako, tall, and the star, raised');
  for (let i = 0; i < BAND.count; i++) {
    const j = [...BAND.x.keys()].find((k) => BAND.y[k] === BAND.y[i] && BAND.z[k] === BAND.z[i] && BAND.x[k] === BAND.width - 2 - BAND.x[i]);
    check(j !== undefined, `the tile at (${BAND.x[i]}, ${BAND.y[i]}) on layer ${BAND.z[i]} without its twin on the other side`);
  }
  const parts = {};
  for (let i = 0; i < BAND.count; i++) {
    const p = bandPart(BAND, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['shako', 'drum-hoop', 'bass-head', 'bass-star', 'band-trousers', 'band-spat', 'band-shoe'].map((p) => `${p} ${parts[p]}`).join(', '), 'shako 6, drum-hoop 36, bass-head 24, bass-star 20, band-trousers 8, band-spat 2, band-shoe 4', 'its parts, for its look');
  equal(THIRD.look, bandPart, 'the marching band not tinted as its parts are');
});

test('the fourth chapter is the Liberty Bell: 108 tiles on two layers, nine across, its crack climbing from the lip to the crown', () => {
  equal(FOURTH.name, 'The fourth chapter', "the fourth chapter's name");
  equal(FOURTH.title, 'The Liberty Bell', "the fourth chapter's title");
  equal(independenceOf(BELL), FOURTH, "the Liberty Bell's chapter");
  check(Object.keys(layouts).includes('BELL'), 'the Liberty Bell plays by its address, #play/bell');
  equal(BELL.count, 108, 'tiles');
  equal(BELL.width / 2, 9, 'tiles across');
  equal(BELL.height / 2, 11, 'tiles down');
  equal(BELL.depth, 2, 'layers');
  check(BELL.count > BAND.count, 'no more tiles than the marching band');
  equal(JSON.stringify(dayOptions(FOURTH)), JSON.stringify({ treats: false, ghostsFloat: false, crack: { every: 3, lip: 16, crown: 2 } }), 'the crack, creeping a tile every three matches from the lip to the crown');
  check(['Declaration of Independence', 'crack', 'tip', 'drill', 'crown', 'lip'].every((w) => FOURTH.text.includes(w)), "the card doesn't tell the crack");
});

test('the Liberty Bell reads as the bell on its float: the yoke over it, the crown under the yoke, the bell widening from its shoulder to its flared lip, its face raised, hanging clear of the deck hung with bunting', () => {
  equal([0, 2, 4, 8, 14, 16].map((y) => at(BELL, 0, y)).join(' | '), '0,2,4,6,8,10,12,14,16 | 6,8,10 | 4,6,8,10,12 | 2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14,16 | 0,2,4,6,8,10,12,14,16', 'the yoke, the crown, the shoulder, the waist and the flared lip');
  equal(`${at(BELL, 0, 18)} | ${at(BELL, 0, 20)}`, ' | 0,2,4,6,8,10,12,14,16', 'hanging clear of the deck');
  equal([4, 6, 16].map((y) => at(BELL, 1, y)).join(' | '), '6,8,10 | 4,6,8,10,12 | 2,4,6,8,10,12,14', 'its face, raised');
  const parts = {};
  for (let i = 0; i < BELL.count; i++) {
    const p = bellPart(BELL, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['yoke', 'bell-crown', 'bell-band', 'bell-face', 'bell-side', 'bell-lip', 'bunting-red', 'bunting-white', 'bunting-blue'].map((p) => `${p} ${parts[p]}`).join(', '), 'yoke 10, bell-crown 3, bell-band 10, bell-face 18, bell-side 26, bell-lip 32, bunting-red 3, bunting-white 3, bunting-blue 3', 'its parts, for its look');
  equal(FOURTH.look, bellPart, 'the Liberty Bell not tinted as its parts are');
});

test('the fifth chapter is the fire engine: 116 tiles on three layers, nine across, rolling in from the left, cab first, a column every three matches', () => {
  equal(FIFTH.name, 'The fifth chapter', "the fifth chapter's name");
  equal(FIFTH.title, 'The fire engine', "the fifth chapter's title");
  equal(independenceOf(ENGINE), FIFTH, "the fire engine's chapter");
  check(Object.keys(layouts).includes('ENGINE'), 'the fire engine plays by its address, #play/engine');
  equal(ENGINE.count, 116, 'tiles');
  equal(ENGINE.width / 2, 9, 'tiles across');
  equal(ENGINE.height / 2, 11, 'tiles down');
  equal(ENGINE.depth, 3, 'layers');
  check(ENGINE.count > BELL.count, 'no more tiles than the Liberty Bell');
  equal(JSON.stringify(dayOptions(FIFTH)), JSON.stringify({ treats: false, ghostsFloat: false, roll: { start: 3, every: 3 } }), 'rolling in, its first three columns there to start, and another every three matches');
  check(['rolling in from the left, cab first', 'Every three matches', "isn't on the board yet", 'hems it in', 'rolls in at once'].every((w) => FIFTH.text.includes(w)), "the card doesn't tell the roll");
});

test('the fire engine reads as a fire engine: its ladder raised over the cab from the turntable at the back, the cab at the front with its windows, light bar, bell and bumper, the body behind it with its compartments raised, its rail and its gold stripe, and its black wheels', () => {
  equal([0, 2, 4, 6, 8, 10].map((y) => at(ENGINE, 0, y)).join(' | '), '10,12,14 | 8,10,12 | 6,8,10 | 4,6,8 | 2,4,6 | 0,2,4,12,14,16', 'the ladder, raised over the cab from the turntable, and the roof of the cab');
  for (let y = 12; y <= 18; y += 2) equal(at(ENGINE, 0, y), '0,2,4,6,8,10,12,14,16', `the engine's row ${y / 2}, from the back to the front`);
  equal(`${at(ENGINE, 0, 20)} | ${at(ENGINE, 1, 20)}`, '2,4,12,14 | 2,4,12,14', 'the wheels, two under the body and two under the cab');
  equal([0, 2, 4, 6, 8, 10].map((y) => at(ENGINE, 1, y)).join(' | '), '12 | 10 | 8 | 6 | 4 | 2,12,14,16', "the ladder's rungs, the turntable and the cab, raised");
  equal([12, 14, 16, 18].map((y) => at(ENGINE, 1, y)).join(' | '), '0,2,4,6,8,10,14,16 | 0,2,4,6,8,10,14,16 | 0,2,4,6,8,10,14,16 | 16', 'the compartments and the cab, raised, the cab apart from the body, and the bell');
  equal([10, 12, 14, 16].map((y) => at(ENGINE, 2, y)).join(' | '), '12,14,16 | 0,2,4,6,8,10 |  | 0,2,4,6,8,10,14,16', 'the light bar, the rail along the top of the body, and the gold stripe');
  const parts = {};
  for (let i = 0; i < ENGINE.count; i++) {
    const p = enginePart(ENGINE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['ladder', 'ladder-rung', 'turntable', 'engine-red', 'compartment', 'engine-rail', 'engine-stripe', 'cab', 'cab-window', 'light-bar', 'fire-bell', 'bumper', 'wheel'].map((p) => `${p} ${parts[p]}`).join(', '), 'ladder 15, ladder-rung 5, turntable 4, engine-red 24, compartment 18, engine-rail 6, engine-stripe 8, cab 19, cab-window 4, light-bar 3, fire-bell 1, bumper 1, wheel 8', 'its parts, for its look');
  equal(FIFTH.look, enginePart, 'the fire engine not tinted as its parts are');
});

test('the sixth chapter is Lady Liberty: 124 tiles on three layers, nine across, eight of them in chains', () => {
  equal(SIXTH.name, 'The sixth chapter', "the sixth chapter's name");
  equal(SIXTH.title, 'Lady Liberty', "the sixth chapter's title");
  equal(independenceOf(LIBERTY), SIXTH, "Lady Liberty's chapter");
  check(Object.keys(layouts).includes('LIBERTY'), 'Lady Liberty plays by her address, #play/liberty');
  equal(LIBERTY.count, 124, 'tiles');
  equal(LIBERTY.width / 2, 9, 'tiles across');
  equal(LIBERTY.height / 2, 11, 'tiles down');
  equal(LIBERTY.depth, 3, 'layers');
  check(LIBERTY.count > ENGINE.count, 'no more tiles than the fire engine');
  equal(JSON.stringify(dayOptions(SIXTH)), JSON.stringify({ treats: false, ghostsFloat: false, chains: 8 }), 'eight tiles in chains');
  check(['torch raised high', 'broken chain', 'in chains', "can't be taken", 'another pair of its kind', 'chain breaks', '20 points', 'last tile of its kind'].every((w) => SIXTH.text.includes(w)), "the card doesn't tell the chains");
});

test('Lady Liberty reads as the statue on her float: her torch held high in her right hand, its flame raised, her crown and its rays, her face, her robe falling to her feet, its folds raised, the tablet in her left arm, the broken chain at her feet, and her plinth over the deck hung with bunting', () => {
  equal([0, 2, 4, 6, 8].map((y) => at(LIBERTY, 0, y)).join(' | '), '2 | 2,6,10,14 | 2,6,8,10,12,14 | 2,8,10,12 | 4,6,8,10,12,14', 'the flame, the torch and her arm, the rays, the crown, her face and her shoulders');
  equal([0, 2, 4, 6].map((y) => at(LIBERTY, 1, y)).join(' | '), '2 | 2,10 | 8,10,12 | 10', 'the flame, a ray, the crown and her face, raised');
  equal([18, 20].map((y) => at(LIBERTY, 0, y)).join(' | '), '2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14,16', 'her feet and the chain at them, and the deck');
  equal([18, 20].map((y) => at(LIBERTY, 1, y)).join(' | '), '6,8,10 | 6,8,10', 'the hem of her robe and the plinth, raised');
  equal([10, 12, 14, 16].map((y) => at(LIBERTY, 2, y)).join(' | '), '6,8,10 | 6,8,10,14 | 4,6,8,10,12 | 4,6,8,10,12', 'the folds of her robe and the corner of the tablet, raised again');
  const parts = {};
  for (let i = 0; i < LIBERTY.count; i++) {
    const p = libertyPart(LIBERTY, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(
    ['liberty-flame', 'liberty-torch', 'liberty-arm', 'liberty-ray', 'liberty-crown', 'liberty-face', 'liberty-robe', 'liberty-fold', 'liberty-tablet', 'liberty-chain', 'liberty-plinth', 'bunting-red', 'bunting-white', 'bunting-blue'].map((p) => `${p} ${parts[p]}`).join(', '),
    'liberty-flame 4, liberty-torch 1, liberty-arm 2, liberty-ray 6, liberty-crown 6, liberty-face 4, liberty-robe 49, liberty-fold 26, liberty-tablet 10, liberty-chain 4, liberty-plinth 3, bunting-red 3, bunting-white 3, bunting-blue 3',
    'its parts, for its look',
  );
  equal(SIXTH.look, libertyPart, 'Lady Liberty not tinted as her parts are');
});

test("the seventh chapter is the big balloon, Uncle Sam's top hat: 132 tiles on four layers, nine across, held down by its handlers' ropes", () => {
  equal(SEVENTH.name, 'The seventh chapter', "the seventh chapter's name");
  equal(SEVENTH.title, 'The big balloon', "the seventh chapter's title");
  equal(independenceOf(BALLOON), SEVENTH, "the big balloon's chapter");
  check(Object.keys(layouts).includes('BALLOON'), 'the big balloon plays by its address, #play/balloon');
  equal(BALLOON.count, 132, 'tiles');
  equal(BALLOON.width / 2, 9, 'tiles across');
  equal(BALLOON.height / 2, 11, 'tiles down');
  equal(BALLOON.depth, 4, 'layers');
  check(BALLOON.count > LIBERTY.count, 'no more tiles than Lady Liberty');
  equal(JSON.stringify(dayOptions(SEVENTH)), JSON.stringify({ treats: false, ghostsFloat: false, ropes: true }), 'its handlers holding the ropes');
  check(["Uncle Sam's top hat", 'handlers', 'ropes', "rope's let go", 'very top of the hat', 'while a rope still holds', '50 points', 'floats away'].every((w) => SEVENTH.text.includes(w)), "the card doesn't tell the ropes");
});

test("the big balloon reads as Uncle Sam's top hat floating over the street: its top flaring wider than the crown, the crown's stripes running up it, rounded, the band round its foot, its stars raised, and the brim, broad; the open air under it; and the handlers standing in the street", () => {
  equal([0, 2, 14, 16, 18, 20].map((y) => at(BALLOON, 0, y)).join(' | '), '2,4,6,8,10,12,14 | 4,6,8,10,12 | 4,6,8,10,12 | 0,2,4,6,8,10,12,14,16 |  | 0,2,4,6,8,10,12,14,16', 'the top, the crown, the band, the brim, the open air and the street');
  equal([2, 14, 16, 20].map((y) => at(BALLOON, 1, y)).join(' | '), '4,6,8,10,12 | 4,6,8,10,12 | 4,6,8,10,12 | 1,5,11,15', 'the crown, the band and the brim, raised, and the handlers');
  equal([2, 14].map((y) => `${at(BALLOON, 2, y)} / ${at(BALLOON, 3, y)}`).join(' | '), '6,8,10 / 8 | 6,8,10 / 8', 'the crown and the band, rounded to the middle');
  const parts = {};
  for (let i = 0; i < BALLOON.count; i++) {
    const p = hatPart(BALLOON, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['hat-top', 'hat-red', 'hat-white', 'hat-band', 'hat-star', 'hat-brim', 'street', 'handler'].map((p) => `${p} ${parts[p]}`).join(', '), 'hat-top 7, hat-red 48, hat-white 36, hat-band 11, hat-star 3, hat-brim 14, street 9, handler 4', 'its parts, for its look');
  equal(SEVENTH.look, hatPart, 'the big balloon not tinted as its parts are');
});
