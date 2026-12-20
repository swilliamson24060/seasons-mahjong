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

test('Independence Day is told in eight chapters, each its own board, none more than eight tiles across, and ready to play, all eight made', () => {
  for (const d of INDEPENDENCE) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 8, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(INDEPENDENCE.map((d) => d.layout)).size, INDEPENDENCE.length, 'boards, one a chapter');
  equal(INDEPENDENCE.length, 8, 'chapters');
  check(theme('independence').ready, 'Independence Day not ready, with all eight of its boards made');
});

test('the first chapter is the fife and drum, the gentle start: 78 tiles on three layers, eight across, and no twist', () => {
  equal(FIRST.name, 'The first chapter', "the first chapter's name");
  equal(FIRST.title, 'The fife and drum', "the first chapter's title");
  equal(independenceOf(FIFEDRUM), FIRST, "the fife and drum's chapter");
  check(Object.keys(layouts).includes('FIFEDRUM'), 'the fife and drum play by their address, #play/fifedrum');
  equal(FIFEDRUM.count, 78, 'tiles');
  equal(FIFEDRUM.width / 2, 8, 'tiles across');
  equal(FIFEDRUM.height / 2, 9, 'tiles down');
  equal(FIFEDRUM.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
});

test('the fife and drum read as a fife and drum: the drumsticks crossed over the drum, its red hoops, its shell laced round with its rope, raised, the gold eagle raised again on it, and the fife lying in front of it', () => {
  equal([0, 2].map((y) => at(FIFEDRUM, 0, y)).join(' | '), '4,10 | 6,8', 'the drumsticks, crossing over the drum');
  equal([4, 6, 12].map((y) => at(FIFEDRUM, 0, y)).join(' | '), '2,4,6,8,10,12 | 0,2,4,6,8,10,12,14 | 2,4,6,8,10,12', "the drum's top hoop, its shell, widest, and its bottom hoop");
  equal(at(FIFEDRUM, 0, 14), '', 'the drum, clear of the fife');
  equal(at(FIFEDRUM, 0, 16), '2,4,6,8,10,12', 'the fife, lying in front of it');
  equal([4, 8, 12].map((y) => at(FIFEDRUM, 1, y)).join(' | '), '2,4,6,8,10,12 | 2,4,6,8,10,12 | 2,4,6,8,10,12', "the drum, raised, its hoops and its shell");
  equal([6, 8].map((y) => at(FIFEDRUM, 2, y)).join(' | '), '7 | 7', 'the eagle, raised again on its middle');
  const parts = {};
  for (let i = 0; i < FIFEDRUM.count; i++) {
    const p = drumPart(FIFEDRUM, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['drumstick', 'drumstick-tip', 'drum-hoop', 'drum-shell', 'drum-rope', 'drum-eagle', 'fife', 'fife-hole'].map((p) => `${p} ${parts[p]}`).join(', '), 'drumstick 2, drumstick-tip 2, drum-hoop 24, drum-shell 24, drum-rope 18, drum-eagle 2, fife 2, fife-hole 4', 'their parts, for their look');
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

test('the second chapter is the flag: 84 tiles on three layers, eight across, the marchers counting off one to nine', () => {
  equal(SECOND.name, 'The second chapter', "the second chapter's name");
  equal(SECOND.title, 'The flag', "the second chapter's title");
  equal(independenceOf(FLAG), SECOND, "the flag's chapter");
  check(Object.keys(layouts).includes('FLAG'), 'the flag plays by its address, #play/flag');
  equal(FLAG.count, 84, 'tiles');
  equal(FLAG.width / 2, 8, 'tiles across');
  equal(FLAG.height / 2, 9, 'tiles down');
  equal(FLAG.depth, 3, 'layers');
  check(FLAG.count > FIFEDRUM.count, 'no more tiles than the fife and drum');
  equal(JSON.stringify(dayOptions(SECOND)), JSON.stringify({ treats: false, ghostsFloat: false, countOff: true }), 'counting off');
  check(['count off', 'the next number', 'start again at one', 'passed over'].every((w) => SECOND.text.includes(w)), "the card doesn't tell the count");
});

test('the flag reads as Old Glory: the gold ball on its pole, the canton raised at its top left with its stars raised on it, seven stripes red and white by turns, and the stand at the pole\'s foot', () => {
  equal(at(FLAG, 0, 0), '0', 'the gold ball on the pole');
  for (let y = 2; y <= 14; y += 2) equal(at(FLAG, 0, y), '0,2,4,6,8,10,12,14', `the flag's row ${y / 2}, from the pole across`);
  equal([2, 4, 6, 8].map((y) => at(FLAG, 1, y)).join(' | '), '2,4,6,8 | 2,4,6,8 | 2,4,6,8 | 2,4,6,8', 'the canton, raised');
  equal([3, 5, 7].map((y) => at(FLAG, 2, y)).join(' | '), '3,7 | 3,7 | 3,7', 'its stars, raised on it, half a tile in from its tiles, either way');
  equal(`${at(FLAG, 0, 16)} | ${at(FLAG, 1, 16)}`, '0,2,4 | 2,4', "the stand, at the pole's foot");
  const parts = {};
  for (let i = 0; i < FLAG.count; i++) {
    const p = flagPart(FLAG, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['finial', 'flagpole', 'flag-stand', 'canton', 'flag-star', 'stripe-red', 'stripe-white'].map((p) => `${p} ${parts[p]}`).join(', '), 'finial 1, flagpole 7, flag-stand 5, canton 32, flag-star 6, stripe-red 20, stripe-white 13', 'its parts, for its look');
  equal(SECOND.look, flagPart, 'the flag not tinted as its parts are');
});

test('the third chapter is the marching band: 90 tiles on three layers, eight across, marching left, right', () => {
  equal(THIRD.name, 'The third chapter', "the third chapter's name");
  equal(THIRD.title, 'The marching band', "the third chapter's title");
  equal(independenceOf(BAND), THIRD, "the marching band's chapter");
  check(Object.keys(layouts).includes('BAND'), 'the marching band plays by its address, #play/band');
  equal(BAND.count, 90, 'tiles');
  equal(BAND.width / 2, 8, 'tiles across');
  equal(BAND.height / 2, 9, 'tiles down');
  equal(BAND.depth, 3, 'layers');
  check(BAND.count > FLAG.count, 'no more tiles than the flag');
  equal(JSON.stringify(dayOptions(THIRD)), JSON.stringify({ treats: false, ghostsFloat: false, march: true }), 'marching left, right');
  check(['left, right', 'steps off on the left', 'step in step', 'waiting on the same foot'].every((w) => THIRD.text.includes(w)), "the card doesn't tell the march");
  const sides = { left: 0, right: 0, none: 0 };
  for (let i = 0; i < BAND.count; i++) sides[sideOf(BAND, i) || 'none']++;
  equal(`${sides.left} ${sides.right} ${sides.none}`, '45 45 0', 'the tiles on each side, and on the middle');
});

test('the marching band reads as its big bass drum marching by: the shako over it, its red hoop round its white head, the blue star raised on it, and the legs under it, left, right', () => {
  equal([0, 2, 6, 12].map((y) => at(BAND, 0, y)).join(' | '), '6,8 | 4,6,8,10 | 0,2,4,6,8,10,12,14 | 4,6,8,10', 'the shako, and the drum, from its top to its widest and its bottom');
  equal(`${[14, 16].map((y) => at(BAND, 0, y)).join(' | ')} / ${at(BAND, 1, 16)}`, '4,10 | 2,4,10,12 / 4,10', 'the legs, the shoes, turned out, and the spats over them');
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
  equal(['shako', 'drum-hoop', 'bass-head', 'bass-star', 'band-trousers', 'band-spat', 'band-shoe'].map((p) => `${p} ${parts[p]}`).join(', '), 'shako 6, drum-hoop 36, bass-head 24, bass-star 14, band-trousers 4, band-spat 2, band-shoe 4', 'its parts, for its look');
  equal(THIRD.look, bandPart, 'the marching band not tinted as its parts are');
});

test('the fourth chapter is the Liberty Bell: 100 tiles on three layers, eight across, its crack climbing from the lip to the crown', () => {
  equal(FOURTH.name, 'The fourth chapter', "the fourth chapter's name");
  equal(FOURTH.title, 'The Liberty Bell', "the fourth chapter's title");
  equal(independenceOf(BELL), FOURTH, "the Liberty Bell's chapter");
  check(Object.keys(layouts).includes('BELL'), 'the Liberty Bell plays by its address, #play/bell');
  equal(BELL.count, 100, 'tiles');
  equal(BELL.width / 2, 8, 'tiles across');
  equal(BELL.height / 2, 9, 'tiles down');
  equal(BELL.depth, 3, 'layers');
  check(BELL.count > BAND.count, 'no more tiles than the marching band');
  equal(JSON.stringify(dayOptions(FOURTH)), JSON.stringify({ treats: false, ghostsFloat: false, crack: { every: 3, lip: 12, crown: 2 } }), 'the crack, creeping a tile every three matches from the lip to the crown');
  check(['Declaration of Independence', 'crack', 'tip', 'drill', 'crown', 'lip'].every((w) => FOURTH.text.includes(w)), "the card doesn't tell the crack");
});

test('the Liberty Bell reads as the bell on its float: the yoke over it, the crown under the yoke, the bell widening from its shoulder to its flared lip, its face raised, and raised again in its middle, hanging clear of the deck hung with bunting', () => {
  equal([0, 2, 4, 8, 10, 12].map((y) => at(BELL, 0, y)).join(' | '), '0,2,4,6,8,10,12,14 | 4,6,8,10 | 2,4,6,8,10,12 | 2,4,6,8,10,12 | 0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14', 'the yoke, the crown, the shoulder, the waist and the flared lip');
  equal(`${at(BELL, 0, 14)} | ${at(BELL, 0, 16)}`, ' | 0,2,4,6,8,10,12,14', 'hanging clear of the deck');
  equal([4, 6, 12].map((y) => at(BELL, 1, y)).join(' | '), '4,6,8,10 | 4,6,8,10 | 2,4,6,8,10,12', 'its face, raised');
  equal([4, 6, 12].map((y) => at(BELL, 2, y)).join(' | '), '6,8 | 4,6,8,10 | 4,6,8,10', 'and raised again in its middle');
  const parts = {};
  for (let i = 0; i < BELL.count; i++) {
    const p = bellPart(BELL, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['yoke', 'bell-crown', 'bell-band', 'bell-face', 'bell-side', 'bell-lip', 'bunting-red', 'bunting-white', 'bunting-blue'].map((p) => `${p} ${parts[p]}`).join(', '), 'yoke 10, bell-crown 6, bell-band 14, bell-face 14, bell-side 12, bell-lip 36, bunting-red 3, bunting-white 3, bunting-blue 2', 'its parts, for its look');
  equal(FOURTH.look, bellPart, 'the Liberty Bell not tinted as its parts are');
});

test('the fifth chapter is the fire engine: 108 tiles on three layers, eight across, rolling in from the left, cab first, a column every three matches', () => {
  equal(FIFTH.name, 'The fifth chapter', "the fifth chapter's name");
  equal(FIFTH.title, 'The fire engine', "the fifth chapter's title");
  equal(independenceOf(ENGINE), FIFTH, "the fire engine's chapter");
  check(Object.keys(layouts).includes('ENGINE'), 'the fire engine plays by its address, #play/engine');
  equal(ENGINE.count, 108, 'tiles');
  equal(ENGINE.width / 2, 8, 'tiles across');
  equal(ENGINE.height / 2, 9, 'tiles down');
  equal(ENGINE.depth, 3, 'layers');
  check(ENGINE.count > BELL.count, 'no more tiles than the Liberty Bell');
  equal(JSON.stringify(dayOptions(FIFTH)), JSON.stringify({ treats: false, ghostsFloat: false, roll: { start: 3, every: 3 } }), 'rolling in, its first three columns there to start, and another every three matches');
  check(['rolling in from the left, cab first', 'Every three matches', "isn't on the board yet", 'hems it in', 'rolls in at once'].every((w) => FIFTH.text.includes(w)), "the card doesn't tell the roll");
});

test('the fire engine reads as a fire engine: its ladder raised over the cab from the turntable at the back, the cab at the front with its windows, light bar, bell and bumper, the body behind it with its compartments raised, and raised again, its rail and its gold stripe, and its black wheels', () => {
  equal([0, 2, 4, 6].map((y) => at(ENGINE, 0, y)).join(' | '), '6,8,10 | 4,6,8 | 2,4,6 | 0,2,4,10,12,14', 'the ladder, raised over the cab from the turntable, and the roof of the cab');
  for (let y = 8; y <= 14; y += 2) equal(at(ENGINE, 0, y), '0,2,4,6,8,10,12,14', `the engine's row ${y / 2}, from the back to the front`);
  equal(`${at(ENGINE, 0, 16)} | ${at(ENGINE, 1, 16)}`, '2,4,10,12 | 2,4,10,12', 'the wheels, two under the body and two under the cab');
  equal([0, 2, 4, 6].map((y) => at(ENGINE, 1, y)).join(' | '), '8 | 6 | 4 | 0,2,10,12,14', "the ladder's rungs, the turntable and the cab, raised");
  equal([8, 10, 12, 14].map((y) => at(ENGINE, 1, y)).join(' | '), '0,2,4,6,8,12,14 | 0,2,4,6,8,12,14 | 0,2,4,6,8,12,14 | 14', 'the compartments and the cab, raised, the cab apart from the body, and the bell');
  equal([6, 8, 10, 12].map((y) => at(ENGINE, 2, y)).join(' | '), '12,14 | 0,2,4,6,8,12,14 | 0,2,4,6,8,12,14 | 0,2,4,6,8,12,14', 'the light bar, the rail along the top of the body, the compartments raised again, and the gold stripe');
  const parts = {};
  for (let i = 0; i < ENGINE.count; i++) {
    const p = enginePart(ENGINE, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['ladder', 'ladder-rung', 'turntable', 'engine-red', 'compartment', 'engine-rail', 'engine-stripe', 'cab', 'cab-window', 'light-bar', 'fire-bell', 'bumper', 'wheel'].map((p) => `${p} ${parts[p]}`).join(', '), 'ladder 9, ladder-rung 3, turntable 5, engine-red 20, compartment 20, engine-rail 5, engine-stripe 7, cab 25, cab-window 2, light-bar 2, fire-bell 1, bumper 1, wheel 8', 'its parts, for its look');
  equal(FIFTH.look, enginePart, 'the fire engine not tinted as its parts are');
});

test('the sixth chapter is Lady Liberty: 114 tiles on three layers, eight across, eight of them in chains', () => {
  equal(SIXTH.name, 'The sixth chapter', "the sixth chapter's name");
  equal(SIXTH.title, 'Lady Liberty', "the sixth chapter's title");
  equal(independenceOf(LIBERTY), SIXTH, "Lady Liberty's chapter");
  check(Object.keys(layouts).includes('LIBERTY'), 'Lady Liberty plays by her address, #play/liberty');
  equal(LIBERTY.count, 114, 'tiles');
  equal(LIBERTY.width / 2, 8, 'tiles across');
  equal(LIBERTY.height / 2, 9, 'tiles down');
  equal(LIBERTY.depth, 3, 'layers');
  check(LIBERTY.count > ENGINE.count, 'no more tiles than the fire engine');
  equal(JSON.stringify(dayOptions(SIXTH)), JSON.stringify({ treats: false, ghostsFloat: false, chains: 8 }), 'eight tiles in chains');
  check(['torch raised high', 'broken chain', 'in chains', "can't be taken", 'another pair of its kind', 'chain breaks', '20 points', 'last tile of its kind'].every((w) => SIXTH.text.includes(w)), "the card doesn't tell the chains");
});

test('Lady Liberty reads as the statue on her float: her torch held high in her right hand, its flame raised, her crown and its rays, her face, her robe falling to her feet, its folds raised, the tablet in her left arm, the broken chain at her feet, and her plinth over the deck hung with bunting', () => {
  equal([0, 2, 4, 6, 8].map((y) => at(LIBERTY, 0, y)).join(' | '), '2 | 2,6,10,14 | 2,6,8,10,12,14 | 4,8,10,12 | 4,6,8,10,12,14', 'the flame, the torch and her arm, the rays, the crown, her face and her shoulders');
  equal([0, 2, 4, 6].map((y) => at(LIBERTY, 1, y)).join(' | '), '2 | 2,10 | 8,10,12 | 9,11', 'the flame, a ray, the crown and her face, raised');
  equal([14, 16].map((y) => at(LIBERTY, 0, y)).join(' | '), '0,2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14', 'her feet and the chain at them, and the deck');
  equal([14, 16].map((y) => at(LIBERTY, 1, y)).join(' | '), '2,4,6,8,10,12 | 4,6,8,10,12', 'the hem of her robe and the plinth, raised');
  equal([8, 10, 12, 14, 16].map((y) => at(LIBERTY, 2, y)).join(' | '), '4,6,8,10 | 4,6,8,10,14 | 2,4,6,8,10,12 | 2,4,6,8,10,12 | 4,6,8,10', 'the folds of her robe, the corner of the tablet and the plinth, raised again');
  const parts = {};
  for (let i = 0; i < LIBERTY.count; i++) {
    const p = libertyPart(LIBERTY, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(
    ['liberty-flame', 'liberty-torch', 'liberty-arm', 'liberty-ray', 'liberty-crown', 'liberty-face', 'liberty-robe', 'liberty-fold', 'liberty-tablet', 'liberty-chain', 'liberty-plinth', 'bunting-red', 'bunting-white', 'bunting-blue'].map((p) => `${p} ${parts[p]}`).join(', '),
    'liberty-flame 4, liberty-torch 1, liberty-arm 1, liberty-ray 6, liberty-crown 6, liberty-face 5, liberty-robe 47, liberty-fold 17, liberty-tablet 6, liberty-chain 4, liberty-plinth 9, bunting-red 3, bunting-white 3, bunting-blue 2',
    'its parts, for its look',
  );
  equal(SIXTH.look, libertyPart, 'Lady Liberty not tinted as her parts are');
});

test("the seventh chapter is the big balloon, Uncle Sam's top hat: 116 tiles on three layers, eight across, held down by its handlers' ropes", () => {
  equal(SEVENTH.name, 'The seventh chapter', "the seventh chapter's name");
  equal(SEVENTH.title, 'The big balloon', "the seventh chapter's title");
  equal(independenceOf(BALLOON), SEVENTH, "the big balloon's chapter");
  check(Object.keys(layouts).includes('BALLOON'), 'the big balloon plays by its address, #play/balloon');
  equal(BALLOON.count, 116, 'tiles');
  equal(BALLOON.width / 2, 8, 'tiles across');
  equal(BALLOON.height / 2, 9, 'tiles down');
  equal(BALLOON.depth, 3, 'layers');
  check(BALLOON.count > LIBERTY.count, 'no more tiles than Lady Liberty');
  equal(JSON.stringify(dayOptions(SEVENTH)), JSON.stringify({ treats: false, ghostsFloat: false, ropes: true }), 'its handlers holding the ropes');
  check(["Uncle Sam's top hat", 'handlers', 'ropes', "rope's let go", 'very top of the hat', 'while a rope still holds', '50 points', 'floats away'].every((w) => SEVENTH.text.includes(w)), "the card doesn't tell the ropes");
});

test("the big balloon reads as Uncle Sam's top hat floating over the street: its top flaring wider than the crown, the crown's stripes running up it, three layers deep, the band round its foot, its stars on it, and the brim, broad; the open air under it; and the handlers standing in the street", () => {
  equal([0, 2, 10, 12, 14, 16].map((y) => at(BALLOON, 0, y)).join(' | '), '1,3,5,7,9,11,13 | 3,5,7,9,11 | 3,5,7,9,11 | 0,2,4,6,8,10,12,14 |  | 0,2,4,6,8,10,12,14', 'the top, the crown, the band, the brim, the open air and the street');
  equal([0, 2, 10, 12, 16].map((y) => at(BALLOON, 1, y)).join(' | '), ' | 3,5,7,9,11 | 3,5,7,9,11 | 0,2,4,6,8,10,12,14 | 1,5,9,13', 'the top, flat, the crown, the band and the brim, raised, and the handlers');
  equal([2, 10, 12].map((y) => at(BALLOON, 2, y)).join(' | '), '3,5,7,9,11 | 3,5,7,9,11 | 2,4,6,8,10,12', 'the crown and the band, raised again, and the brim, to its middle');
  const parts = {};
  for (let i = 0; i < BALLOON.count; i++) {
    const p = hatPart(BALLOON, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['hat-top', 'hat-red', 'hat-white', 'hat-band', 'hat-star', 'top-hat-brim', 'street', 'handler'].map((p) => `${p} ${parts[p]}`).join(', '), 'hat-top 7, hat-red 36, hat-white 24, hat-band 12, hat-star 3, top-hat-brim 22, street 8, handler 4', 'its parts, for its look');
  equal(SEVENTH.look, hatPart, 'the big balloon not tinted as its parts are');
});
