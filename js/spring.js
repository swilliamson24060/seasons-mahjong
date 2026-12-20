import { LION, SNOWMAN, ROBIN, KITE, SHAMROCK, WINDOW, SCALES, LAMB } from './engine/layouts.js';

// The Start of Spring: in like a lion, out like a lamb, eight boards through
// March, from the last blustery days of winter to the first of spring, the
// equinox on the 20th, to be reached in turn as Valentine's and April
// Showers' chapters are. The boards grow from 88 tiles to the full set of
// 144, drawn eight across or fewer, as every board is. The first, in like a
// lion, is the gentle start, with no twist, as the first shower is; on the
// second, the thaw, a snowman melting, snowballs land and snow tiles in, to
// be knocked off by pairs taken beside them (engine/snowballs.js); on the
// third, the first robin sings songs of three kinds of tile, to be sung back
// by pairs of each taken in her order (engine/song.js); on the fourth, a
// kite, the March wind blows from each side in turn, loosening the tiles on
// the edge it blows on (engine/wind.js); on the fifth, a shamrock, four-leaf
// clovers hide on tiles held down, to be found once they show
// (engine/clover.js); on the sixth, a window thrown open for the spring
// cleaning, rows swept clean score from the top down (engine/sweep.js); on
// the seventh, the sun and moon on a pair of scales, a pair with a tile from
// the day side and one from the night side is an equinox pair
// (engine/equinox.js); and the eighth, a lamb in the new grass, is out like
// a lamb, starting on March's wild side, and turning over to spring's
// halfway, a tile left without a partner melting into a snowman, as the Long
// Night's midnight wakes lost souls. Each chapter is as Thanksgiving's days
// are (thanksgiving.js says what each part is for). The fourth's to the
// seventh's deals take both pairs of every kind they take (wholeKinds,
// game.js), as Christmas's days from the second on do: drawn eight across,
// the kite, the shamrock, the window and the scales would otherwise take
// more kinds only once, leaving fewer pairs to be taken with the wrong
// partner, and be far easier than they were. PLAN.md has the chapters'
// boards and twists. Its boards wear the Start of Spring's own tiles
// (ui/spring-faces.js) wherever they're played.

// The lion's look, each tile's part by where it is, in half tiles, for the
// board to tint (board.js): his mane, its locks flying out on every side,
// his ears up, raised on it, and his face, and on it his eyes, his nose,
// and his muzzle and chin.
export function lionPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 2) return y < 8 ? 'eyes' : y === 8 ? 'nose' : 'muzzle';
  if (z === 1) return y < 4 ? 'ears' : 'face';
  return x <= 2 || x >= 12 || y <= 2 || y >= 14 ? 'mane' : 'face';
}

// The snowman's look, each tile's part by where it is, in half tiles: his
// top hat, his stick arms, the puddle and the slush round his foot, his coal
// eyes and buttons, his carrot nose, his scarf, and the snow of him.
export function snowmanPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if ((z === 0 && y <= 2) || (z === 1 && y === 0)) return 'hat';
  if (z === 0 && (x <= 1 || x >= 13) && y >= 6 && y <= 8) return 'twig';
  if (z === 0 && (y >= 16 || ((x === 0 || x === 14) && y >= 14))) return 'puddle';
  if ((z === 1 && y === 5) || (z === 2 && y === 10)) return 'coal';
  if (z === 2 && y === 5) return 'carrot';
  if (z === 1 && y === 8) return 'scarf';
  return 'snow';
}

// The robin's look, each tile's part by where it is, in half tiles: the
// notes of her song, her beak, her dark head and her eye on it, her red
// breast, her white belly, her grey-brown back and the wing raised on it,
// her tail, the fence post and its rails, and the grass.
export function robinPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y >= 16) return 'grass';
  if (y >= 12) return x >= 5 && x <= 9 ? 'post' : 'rails';
  if (z === 0 && x === 0) return 'notes';
  if (z === 0 && x === 2 && y <= 4) return 'beak';
  if (z === 2 && y <= 4 && x <= 5) return 'eye';
  if (y <= 4) return 'head';
  if (x >= 13) return 'tail';
  if (z >= 2) return x < 8 ? 'breast' : 'wing';
  if (z === 0 && y === 10 && x <= 7) return 'belly';
  return x <= 6 + z ? 'breast' : 'back';
}

// The kite's look, each tile's part by where it is, in half tiles: its four
// sails, red at the top left, yellow at the top right, blue at the bottom
// left and green at the bottom right, round where its spars cross; the
// spars, raised on them; the string of its tail and the ribbons tied on it;
// and its line.
export function kitePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z >= 2) return 'spar';
  if (x <= 1 && y >= 10) return 'line';
  if (y >= 16 || (x >= 12 && y >= 14)) return z === 1 ? 'ribbon' : 'string';
  const left = x <= 7;
  if (y <= 6) return left ? 'sail-red' : 'sail-yellow';
  return left ? 'sail-blue' : 'sail-green';
}

// The shamrock's look, each tile's part by where it is, in half tiles: its
// leaves, a deep green, lighter where they're raised highest, and its stem.
export function shamrockPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 0 && ((x === 7 && y === 12) || (x === 8 && y === 14) || y === 16)) return 'stem';
  return z >= 2 ? 'shamrock-light' : 'shamrock';
}

// The window's look, each tile's part by where it is, in half tiles: the
// curtain rod, the frame and its panes, open to the sky, the curtains, the
// sill, and the window box and the flowers in it.
export function windowPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 0) return 'rod';
  if (y === 12 && x >= 2 && x <= 12) return 'sill';
  if (y === 14 && x >= 4 && x <= 10) return z ? 'flowers' : 'box';
  if (x === 0 || x === 14 || y >= 14) return 'curtain';
  if (y === 2 || y === 10 || x === 2 || x === 12) return 'frame';
  return 'pane';
}

// The scales' look, each tile's part by where it is, in half tiles: the
// pillar of the post down the middle, a warm brass, on neither side; the
// beam, the pans and the base, gold on the day side and silver on the
// night side; the sun and its rays, and the moon and its stars.
export function scalesPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (x === 7) return 'pillar';
  const day = x < 7;
  if (y === 0 || y >= 12) return day ? 'scale-day' : 'scale-night';
  if (z === 0 && (y === 2 || y === 10) && [1, 5, 9, 13].includes(x)) return day ? 'ray' : 'star';
  return day ? 'sun' : 'moon';
}

// The lamb's look, each tile's part by where it is, in half tiles: her
// face and the ear on it, her fleece, lighter where it's piled highest,
// her hooves, and the meadow and its daisies.
export function lambPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y >= 12) return z && x % 4 === 0 ? 'daisy' : 'meadow';
  if (y === 10) return 'hoof';
  if (z <= 1 && x <= 3 && y <= 6) return z === 1 && x === 1 && y === 1 ? 'lamb-ear' : 'lamb-face';
  return z >= 3 ? 'fleece-top' : 'fleece';
}

export const SPRING = [
  {
    name: 'The first chapter',
    title: 'In like a lion',
    layout: LION,
    rules: { treats: false, ghostsFloat: false },
    look: lionPart,
    sky: ['#56635c', '#161c19'],
    text: "March comes in like a lion, blustery and wild, and spring is on its way. A tile is free when nothing lies on it and its left or right side is open, as the locks at the sides of his mane are: take two free tiles that match.",
  },
  {
    name: 'The second chapter',
    title: 'The thaw',
    layout: SNOWMAN,
    rules: { treats: false, ghostsFloat: false, snowballs: { every: 5, melt: 4 } },
    look: snowmanPart,
    sky: ['#5b6b6f', '#171d1f'],
    text: "The March sun is out, and the snowman is melting, but there's snow in him yet. Every five matches a snowball lands on a free tile ❄️ and snows it in, so that it can't be taken. Take a pair right beside it to knock the snow off, for 15 points, or leave it, and it melts in four matches.",
    twist: "Every five matches a snowball ❄️ lands on a free tile and snows it in, so that it can't be taken. Take a pair right beside it to knock the snow off, for 15 points, or leave it, and it melts in four matches.",
  },
  {
    name: 'The third chapter',
    title: 'The first robin',
    layout: ROBIN,
    rules: { treats: false, ghostsFloat: false, song: true },
    look: robinPart,
    sky: ['#5f7487', '#182029'],
    text: "The first robin of spring is back, singing on the fence post. She sings a song of three kinds of tile 🎶, shown at the top: take a pair of each, in her order, to sing it back to her, for 30 points, and she sings another. Pairs of other kinds in between don't matter, but one of hers out of turn breaks the song, and she starts it again.",
    twist: "The robin sings three kinds of tile 🎶, shown at the top: take a pair of each, in her order, for 30 points, and she sings another. Other kinds between don't matter, but one of hers out of turn starts it again.",
  },
  {
    name: 'The fourth chapter',
    title: 'Kites in the March wind',
    layout: KITE,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, wind: { every: 4 } },
    look: kitePart,
    sky: ['#5c7d99', '#15202a'],
    text: "The March wind is up, and so are the kites. It blows from the east 🌬️, then the south, the west and the north, turning every four matches, and the tiles on the edge of the board it blows on are loose, free to take even if something lies on them or beside them. Take a pair with one of them to catch the wind, for 5 points.",
    twist: 'The wind 🌬️ blows from the east, then the south, west and north, turning every four matches. Tiles on the edge it blows on are loose, free even if covered or hemmed in: a pair with one catches the wind 🪁, 5 points.',
  },
  {
    name: 'The fifth chapter',
    title: 'Luck of the Irish',
    layout: SHAMROCK,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, clover: { within: 5 } },
    look: shamrockPart,
    sky: ['#4d7a5c', '#13211a'],
    text: "It's St Patrick's Day, and the shamrock is out. A four-leaf clover hides on one of its tiles that's held down 🍀, and shows once that tile comes free: take it, with a tile of its kind, within five matches, for a stroke of luck, 25 points. Found or blown away, another hides.",
    twist: "A four-leaf clover 🍀 hides on a tile that's held down, and shows once that tile comes free: take it, with a tile of its kind, within five matches, for 25 points. Found or blown away, another hides.",
  },
  {
    name: 'The sixth chapter',
    title: 'Spring cleaning',
    layout: WINDOW,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, sweep: true },
    look: windowPart,
    sky: ['#5f7f98', '#16202b'],
    text: "The window's thrown open, the March breeze is in, and it's time for the spring cleaning, from the top down 🧹. Take every tile of a row, on every layer, to sweep it clean, for 5 points a tile, but only once every row above it is swept: clear a row before the rows above it and it scores nothing. The row to sweep next is marked.",
    twist: 'Sweep the rows clean from the top down 🧹: take every tile of a row, on every layer, once the rows above it are swept, for 5 points a tile. A row cleared out of turn scores nothing. The next row to sweep is marked.',
  },
  {
    name: 'The seventh chapter',
    title: 'Day and night',
    layout: SCALES,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, equinox: true },
    look: scalesPart,
    sky: ['#5a6f8c', '#151c2a'],
    text: "It's the equinox, and day and night are equal, the sun and the moon in balance on the scales 🌓. The board's left half is day and its right half night: take a pair with a tile from each, day and night together, for an equinox pair, 5 points. The scales' post, down the middle, is on neither side.",
    twist: "The board's left half is day and its right half night: take a pair with a tile from each, an equinox pair 🌓, for 5 points. The scales' post, down the middle, is on neither side.",
  },
  {
    name: 'The eighth chapter',
    title: 'Out like a lamb',
    layout: LAMB,
    rules: { treats: false, ghostsFloat: false, turn: 1 / 2, firstSide: 'night' },
    words: 'lamb',
    look: lambPart,
    sky: ['#79a4c4', '#1c3042'],
    text: "March came in like a lion, and it goes out like a lamb. The board starts on March's wild side, dark, and halfway through, March goes out like a lamb and every tile turns over to spring's side. Hold the moon, or Space, to see it coming, and before then, take pairs that match on both sides. A tile left without a partner is a snowman, melted ⛄: melted snowmen match each other, and stay where they melted.",
    twist: "Halfway through, every tile turns over to spring's side: hold the moon 🌙, or Space, to peek, and take pairs that match on both sides. Tiles left without a partner are melted snowmen ⛄, which match each other.",
  },
];

// The chapter of the Start of Spring a board is for, if it is one of its
// boards: played freely, by its address (#play/lion), a chapter's board
// plays by that chapter's rules.
export const springOf = (layout) => SPRING.find((d) => d.layout === layout);
