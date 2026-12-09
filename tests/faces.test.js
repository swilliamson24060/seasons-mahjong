import { test, check, equal } from './run.js';
import { FACES, KINDS, MATCH, FACE } from '../js/engine/tiles.js';
import { sprite, symbolId, faceName, kindName, FACE_SETS } from '../js/ui/faces.js';
import { DAYS } from '../js/thanksgiving.js';
import { TWELVE_DAYS } from '../js/christmas.js';
import { COUNTDOWN } from '../js/newyear.js';
import { SHOWERS } from '../js/showers.js';
import { SPRING } from '../js/spring.js';
import { SUMMER } from '../js/summer.js';
import { INDEPENDENCE } from '../js/independence.js';
import { LABOR_DAY } from '../js/labor.js';
import { FALL } from '../js/fall.js';
import { Game } from '../js/engine/game.js';
import { TURTLE } from '../js/engine/layouts.js';
import { Board } from '../js/ui/board.js';

const INDEXED = ['eyes', 'bones', 'graves', 'monster', 'flower', 'moon'];

test("there are Halloween's faces, Thanksgiving's, Christmas's, New Year's, Groundhog Day's, Valentine's, April Showers', the turtle's own, the Start of Spring's, the beach season's, Independence Day's, Labor Day's and the Start of Fall's, each a drawing of every face", () => {
  equal(FACE_SETS.join(' '), 'halloween thanksgiving christmas new-year groundhog valentines showers turtle spring summer independence labor fall', 'the sets');
  const svg = sprite();
  const ids = [...svg.querySelectorAll('symbol')].map((s) => s.id);
  equal(ids.length, FACES.length * FACE_SETS.length + 1, 'symbols, and the egg'); // the egg a tile hides in, on the hens' board
  equal(new Set(ids).size, ids.length, 'symbols with ids of their own');
  for (const set of FACE_SETS) {
    for (const f of FACES) {
      const symbol = svg.querySelector(`#${symbolId(f.id, set)}`);
      check(symbol && symbol.children.length > 1, `${set}: ${f.key} has no drawing`);
    }
  }
  check(svg.querySelector('#egg') && svg.querySelector('#egg').children.length > 1, 'the egg has no drawing');
  for (const bad of ['NaN', 'undefined', 'null']) check(!svg.innerHTML.includes(bad), `a drawing has ${bad} in it`);
  return `${ids.length} faces`;
});

test("Halloween's faces keep their names, and Thanksgiving's, Christmas's, New Year's, Groundhog Day's, Valentine's, April Showers', the turtle's, the Start of Spring's, the beach season's, Independence Day's, Labor Day's and the Start of Fall's have names of their own", () => {
  for (const f of FACES) equal(faceName(f.id), f.name, f.key);
  for (const k of KINDS) equal(kindName(k.id), k.name, k.key);
  for (const set of ['thanksgiving', 'christmas', 'new-year', 'groundhog', 'valentines', 'showers', 'turtle', 'spring', 'summer', 'independence', 'labor', 'fall']) {
    const names = new Map();
    for (const f of FACES) {
      const name = faceName(f.id, set);
      check(typeof name === 'string' && name.length > 1, `${f.key} has no ${set} name`);
      check(!names.has(name), `${set}: ${f.key} and ${names.get(name)} are both called ${name}`);
      names.set(name, f.key);
    }
    // A kind of one face is called by that face's name; the flowers and the
    // moons, any two of which match, have a name for the kind.
    for (const k of KINDS) {
      const name = kindName(k.id, set);
      check(typeof name === 'string' && name.length > 1, `the kind ${k.key} has no ${set} name`);
      if (k.faces.length === 1) equal(name, faceName(k.faces[0], set), `${set}: ${k.key}`);
    }
  }
  equal(faceName(FACE['eyes-3'], 'thanksgiving'), 'Three of Cranberries', 'the three of eyes');
  equal(faceName(FACE['bones-9'], 'thanksgiving'), 'Nine of Corn', 'the nine of bones');
  equal(faceName(FACE['graves-1'], 'thanksgiving'), 'One of Leaves', 'the one of graves');
  equal(faceName(FACE['lost-soul'], 'thanksgiving'), 'Worry', 'the lost soul');
  equal(kindName(MATCH[FACE.nightshade], 'thanksgiving'), 'Autumn flower', 'the flowers');
  equal(kindName(MATCH[FACE['full-moon']], 'thanksgiving'), 'Pie', 'the moons');
  equal(faceName(FACE['eyes-3'], 'christmas'), 'Three of Ornaments', "Christmas's three of eyes");
  equal(faceName(FACE['bones-9'], 'christmas'), 'Nine of Candy Canes', "Christmas's nine of bones");
  equal(faceName(FACE['graves-1'], 'christmas'), 'One of Presents', "Christmas's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'christmas')).join(', '), 'Partridge, Turtle dove, French hen, Calling bird', "the song's four birds, for the monsters");
  equal(kindName(MATCH[FACE.nightshade], 'christmas'), 'Christmas plant', "Christmas's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'christmas'), 'Snowflake', "Christmas's moons");
  equal(faceName(FACE['eyes-3'], 'new-year'), 'Three of Clocks', "New Year's three of eyes");
  equal(faceName(FACE['bones-9'], 'new-year'), 'Nine of Party horns', "New Year's nine of bones");
  equal(faceName(FACE['graves-1'], 'new-year'), 'One of Calendars', "New Year's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'new-year')).join(', '), 'Father Time, Baby New Year, Night owl, Polar bear', 'four who see the new year in, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'new-year')).join(', '), "Party hat, Champagne, New Year's ball", 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'new-year'), 'Lucky charm', "New Year's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'new-year'), 'Season', "New Year's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'new-year')).join(', '), 'Winter, Spring, Summer, Fall', 'the seasons of the year to come, in turn');
  equal(faceName(FACE['eyes-3'], 'groundhog'), 'Three of Burrows', "Groundhog Day's three of eyes");
  equal(faceName(FACE['bones-9'], 'groundhog'), 'Nine of Candles', "Groundhog Day's nine of bones");
  equal(faceName(FACE['graves-1'], 'groundhog'), 'One of Scrolls', "Groundhog Day's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'groundhog')).join(', '), 'Groundhog, Hedgehog, Badger, Bear', 'the four weather prophets, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'groundhog')).join(', '), 'Sun, Weather vane, Cloud', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'groundhog'), 'Spring flower', "Groundhog Day's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'groundhog'), 'Songbird', "Groundhog Day's moons");
  equal(faceName(FACE['lost-soul'], 'groundhog'), 'Shadow', "Groundhog Day's lost soul, the groundhog's shadow");
  equal(faceName(FACE['eyes-3'], 'valentines'), 'Three of Hearts', "Valentine's three of eyes");
  equal(faceName(FACE['bones-9'], 'valentines'), 'Nine of Arrows', "Valentine's nine of bones, Cupid's arrows");
  equal(faceName(FACE['graves-1'], 'valentines'), 'One of Valentines', "Valentine's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'valentines')).join(', '), 'Bumblebee, Barn owl, Teddy bear, Kitten', "four valentines' puns, for the monsters");
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'valentines')).join(', '), 'Box of chocolates, Love potion, Lace valentine', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'valentines'), "Love's flower", "Valentine's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'valentines'), 'Candy heart', "Valentine's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'valentines')).join(', '), 'Be mine, XOXO, Love you, Hug me', "the candy hearts' words");
  equal(faceName(FACE['lost-soul'], 'valentines'), 'Broken heart', "Valentine's lost soul, a broken heart, for Be mine");
  equal(faceName(FACE['eyes-3'], 'showers'), 'Three of Raindrops', "April Showers' three of eyes");
  equal(faceName(FACE['bones-9'], 'showers'), 'Nine of Umbrellas', "April Showers' nine of bones");
  equal(faceName(FACE['graves-1'], 'showers'), 'One of Seed packets', "April Showers' one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'showers')).join(', '), 'Duck, Frog, Snail, Worm', 'four who love the rain, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'showers')).join(', '), 'Rain boots, Watering can, Paper boat', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'showers'), 'May flower', "April Showers' flowers");
  equal(['nightshade', 'foxglove', 'hemlock', 'wolfsbane'].map((k) => faceName(FACE[k], 'showers')).join(', '), 'Lily of the valley, Lilac, Iris, Peony', "May's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'showers'), 'Butterfly', "April Showers' moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'showers')).join(', '), 'Monarch, Swallowtail, Spring azure, Cabbage white', 'the butterflies out after the rain');
  equal(faceName(FACE['eyes-3'], 'turtle'), 'Three of Lily pads', "the turtle's three of eyes");
  equal(faceName(FACE['bones-9'], 'turtle'), 'Nine of Reeds', "the turtle's nine of bones");
  equal(faceName(FACE['graves-1'], 'turtle'), 'One of Shells', "the turtle's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'turtle')).join(', '), 'Sea turtle, Box turtle, Snapping turtle, Tortoise', 'four turtles, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'turtle')).join(', '), 'Koi, Frog, Egret', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'turtle'), 'Pond flower', "the turtle's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'turtle'), 'Pond shell', "the turtle's moons");
  equal(faceName(FACE['lost-soul'], 'turtle'), 'Shy turtle', "the turtle's lost soul, tucked into his shell");
  equal(faceName(FACE['eyes-3'], 'spring'), "Three of Robin's eggs", "the Start of Spring's three of eyes");
  equal(faceName(FACE['bones-9'], 'spring'), 'Nine of Shoots', "the Start of Spring's nine of bones");
  equal(faceName(FACE['graves-1'], 'spring'), 'One of Kites', "the Start of Spring's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'spring')).join(', '), 'East wind, South wind, West wind, North wind', 'the four winds of March, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'spring')).join(', '), 'Robin, Shamrock, Lamb', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'spring'), 'March flower', "the Start of Spring's flowers");
  equal(['nightshade', 'foxglove', 'hemlock', 'wolfsbane'].map((k) => faceName(FACE[k], 'spring')).join(', '), 'Primrose, Hyacinth, Forsythia, Magnolia', "March's flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'spring'), 'Hour of the equinox', "the Start of Spring's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'spring')).join(', '), 'Dawn, Noon, Dusk, Midnight', "the equinox's day, equal to its night");
  equal(faceName(FACE['eyes-3'], 'summer'), 'Three of Beach balls', "the beach season's three of eyes");
  equal(faceName(FACE['bones-9'], 'summer'), 'Nine of Surfboards', "the beach season's nine of bones");
  equal(faceName(FACE['graves-1'], 'summer'), 'One of Sandcastles', "the beach season's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'summer')).join(', '), 'Crab, Seagull, Pelican, Dolphin', 'four from the shore, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'summer')).join(', '), 'Pail and spade, Palm tree, Sailboat', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'summer'), 'Summer treat', "the beach season's flowers");
  equal(['nightshade', 'foxglove', 'hemlock', 'wolfsbane'].map((k) => faceName(FACE[k], 'summer')).join(', '), 'Ice cream cone, Popsicle, Slice of watermelon, Glass of lemonade', 'summer treats');
  equal(kindName(MATCH[FACE['full-moon']], 'summer'), 'Seashell', "the beach season's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'summer')).join(', '), 'Conch, Scallop, Sand dollar, Cowrie', 'seashells');
  equal(faceName(FACE['eyes-3'], 'independence'), 'Three of Stars', "Independence Day's three of eyes");
  equal(faceName(FACE['bones-9'], 'independence'), 'Nine of Flags', "Independence Day's nine of bones");
  equal(faceName(FACE['graves-1'], 'independence'), 'One of Drums', "Independence Day's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'independence')).join(', '), 'Uncle Sam, Drum major, Majorette, Drummer boy', 'four from the parade, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'independence')).join(', '), 'Fire engine, Statue of Liberty, Bald eagle', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'independence'), 'Cookout', "Independence Day's flowers");
  equal(['nightshade', 'foxglove', 'hemlock', 'wolfsbane'].map((k) => faceName(FACE[k], 'independence')).join(', '), 'Hot dog, Burger, Corn on the cob, Slice of apple pie', 'the cookout');
  equal(kindName(MATCH[FACE['full-moon']], 'independence'), 'Firework', "Independence Day's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'independence')).join(', '), 'Peony, Willow, Ring, Chrysanthemum', "the fireworks' bursts");
  equal(faceName(FACE['eyes-3'], 'labor'), 'Three of Hex Nuts', "Labor Day's three of eyes");
  equal(faceName(FACE['bones-9'], 'labor'), 'Nine of Nails', "Labor Day's nine of bones");
  equal(faceName(FACE['graves-1'], 'labor'), 'One of Time Cards', "Labor Day's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'labor')).join(', '), 'Builder, Farmer, Railroad engineer, Riveter', 'four at work, for the monsters');
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'labor')).join(', '), 'Toolbox, Tractor, Work glove', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'labor'), 'Tool', "Labor Day's flowers");
  equal(['nightshade', 'foxglove', 'hemlock', 'wolfsbane'].map((k) => faceName(FACE[k], 'labor')).join(', '), 'Wrench, Saw, Screwdriver, Pliers', 'the tools');
  equal(kindName(MATCH[FACE['full-moon']], 'labor'), 'Lunch', "Labor Day's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'labor')).join(', '), 'Sandwich, Apple, Thermos, Cookie', 'lunch from the pail');
  equal(faceName(FACE['eyes-3'], 'fall'), 'Three of Hay Bales', "the Start of Fall's three of eyes");
  equal(faceName(FACE['bones-9'], 'fall'), 'Nine of Pencils', "the Start of Fall's nine of bones");
  equal(faceName(FACE['graves-1'], 'fall'), 'One of Slates', "the Start of Fall's one of graves");
  equal(['vampire', 'werewolf', 'mummy', 'zombie'].map((k) => faceName(FACE[k], 'fall')).join(', '), 'Squirrel, Canada goose, Crow, Deer', "four of fall's creatures, for the monsters");
  equal(['lantern', 'brew', 'ghost'].map((k) => faceName(FACE[k], 'fall')).join(', '), 'Red barn, School crossing sign, Harvest moon', 'the red, the green and the white');
  equal(kindName(MATCH[FACE.nightshade], 'fall'), 'Roadside flower', "the Start of Fall's flowers");
  equal(['nightshade', 'foxglove', 'hemlock', 'wolfsbane'].map((k) => faceName(FACE[k], 'fall')).join(', '), "Goldenrod, Black-eyed Susan, Queen Anne's lace, Chicory", "September's roadside flowers");
  equal(kindName(MATCH[FACE['full-moon']], 'fall'), 'Fair treat', "the Start of Fall's moons");
  equal(['new-moon', 'waxing-moon', 'full-moon', 'waning-moon'].map((k) => faceName(FACE[k], 'fall')).join(', '), 'Cotton candy, Corn dog, Funnel cake, Kettle corn', "the fair's treats");
});

test("on Twelfth Night a tile left without a partner turns to coal, as Christmas's lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'christmas'), 'Lump of coal', "Christmas's lost soul");
  check(TWELVE_DAYS.at(-1).text.includes('turns to coal'), "Twelfth Night's card says what a tile left without a partner turns to");
});

test("at midnight on the 1 a tile left without a partner is a sleepyhead, as New Year's lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'new-year'), 'Sleepyhead', "New Year's lost soul");
  check(COUNTDOWN.at(-1).text.includes('sleepyheads match each other'), "the 1's card says what a tile left without a partner becomes");
});

test("on May Day a tile left without a partner is a wilted flower, as April Showers' lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'showers'), 'Wilted flower', "April Showers' lost soul");
  check(SHOWERS.at(-1).text.includes('a flower that wilted'), "May Day's card says what a tile left without a partner becomes");
});

test("out like a lamb, a tile left without a partner is a melted snowman, as the Start of Spring's lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'spring'), 'Melted snowman', "the Start of Spring's lost soul");
  check(SPRING.at(-1).text.includes('a snowman, melted'), "out like a lamb's card says what a tile left without a partner becomes");
});

test('at sunset a tile left without a partner is a lost flip-flop, as the beach season\'s lost soul is drawn', () => {
  equal(faceName(FACE['lost-soul'], 'summer'), 'Lost flip-flop', "the beach season's lost soul");
  check(SUMMER.at(-1).text.includes('a lost flip-flop'), "the sunset's card says what a tile left without a partner becomes");
});

test("at the fireworks a tile left without a partner is a dud, as Independence Day's lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'independence'), 'Dud', "Independence Day's lost soul");
  check(INDEPENDENCE.at(-1).text.includes('a dud'), "the fireworks' card says what a tile left without a partner becomes");
});

test("at quitting time a tile left without a partner is kept on overtime, as Labor Day's lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'labor'), 'Overtime', "Labor Day's lost soul");
  check(LABOR_DAY.at(-1).text.includes('kept on overtime'), "quitting time's card says what a tile left without a partner becomes");
});

test("as the leaves turn a tile left without a partner is still green, as the Start of Fall's lost soul is drawn", () => {
  equal(faceName(FACE['lost-soul'], 'fall'), 'Still green', "the Start of Fall's lost soul");
  check(FALL.at(-1).text.includes('still green'), "the leaves turn's card says what a tile left without a partner becomes");
});

test("each set's corner numbers have a colour by day and by night", async () => {
  const css = await (await fetch('css/game.css')).text();
  for (const prefix of ['index', 'index-tg', 'index-xm', 'index-ny', 'index-gh', 'index-vl', 'index-sh', 'index-tt', 'index-sp', 'index-su', 'index-id', 'index-lb', 'index-fa']) {
    for (const group of INDEXED) {
      const found = css.match(new RegExp(`--${prefix}-${group}:\\s*#[0-9a-f]{6};`, 'g')) || [];
      equal(found.length, 2, `--${prefix}-${group}, by day and by night`);
    }
  }
});

test('the faces page offers every set of faces, each once', async () => {
  const page = new DOMParser().parseFromString(await (await fetch('faces.html')).text(), 'text/html');
  const offered = [...page.querySelectorAll('#set option')].map((o) => o.value);
  equal(new Set(offered).size, offered.length, 'sets offered once each');
  equal([...offered].sort().join(' '), [...FACE_SETS].sort().join(' '), 'the sets the faces page offers');
});

test("Friendsgiving's card names the dishes as Thanksgiving's faces draw them", () => {
  const wednesday = DAYS.find((d) => d.name === 'Wednesday');
  for (const face of [FACE.lantern, FACE.brew, FACE.ghost]) {
    const dish = faceName(face, 'thanksgiving').toLowerCase();
    check(wednesday.text.includes(dish), `Wednesday's card has no ${dish}`);
    check(!wednesday.text.includes(FACES[face].name.toLowerCase()), `Wednesday's card still has ${FACES[face].name}`);
  }
});

test("a board's tiles can change to another set's faces, each tile the same face, named the new way", () => {
  const el = document.createElement('div').appendChild(document.createElement('div'));
  const game = new Game(TURTLE, { seed: 3 });
  const board = new Board(el, game);
  const wears = (set) => {
    equal(el.dataset.faces, set, 'the set the board says it wears');
    for (let i = 0; i < TURTLE.count; i++) {
      const face = game.face(i);
      equal(board.tiles[i].use.getAttribute('href'), `#${symbolId(face, set)}`, `${set}: tile ${i}'s face`);
      equal(board.tiles[i].el.getAttribute('aria-label'), faceName(face, set), `${set}: tile ${i}'s name`);
    }
  };
  wears('halloween');
  board.setFaces('thanksgiving');
  wears('thanksgiving');
  board.setFaces('christmas');
  wears('christmas');
  board.setFaces('new-year');
  wears('new-year');
  board.setFaces('groundhog');
  wears('groundhog');
  board.setFaces('valentines');
  wears('valentines');
  board.setFaces('showers');
  wears('showers');
  board.setFaces('turtle');
  wears('turtle');
  board.setFaces('spring');
  wears('spring');
  board.setFaces('summer');
  wears('summer');
  board.setFaces('independence');
  wears('independence');
  board.setFaces('labor');
  wears('labor');
  board.setFaces('fall');
  wears('fall');
  board.setFaces('halloween');
  wears('halloween');
});
