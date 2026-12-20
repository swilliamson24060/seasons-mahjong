import { CLOUD, UMBRELLA, BOOTS, RAINBOW, TRAY, CAN, BED, BASKET } from './engine/layouts.js';

// April Showers: from showers to flowers, eight boards from the first shower
// to May Day, the sky clearing as they go, to be reached in turn as
// Valentine's chapters are. The boards grow from 56 tiles to the full set of
// 144, none more than eight across: the first four are April's, in the rain,
// and the last four May's, coming into flower. The first, the first shower,
// is the gentle start, with no twist, as Cupid's bow is; on the second,
// umbrella weather, raindrops land on the umbrella and run down its ribs, to
// be caught (engine/raindrops.js); on the third, puddle jumping, rain boots
// splash in a puddle, pairs from it taken one after another splashing higher
// (engine/splash.js); on the fourth, the rainbow, its bands light up in
// turn, a pair from the band lit catching its colour (engine/colours.js); on
// the fifth, seedlings, the first of May's, a seed tray's seedlings are
// watered by pairs taken beside them, to bloom and be picked
// (engine/watering.js); on the sixth, the watering can, its body fills it
// and its drops pour it (engine/pour.js); on the seventh, the flower bed, a
// bee flies from tulip to tulip, a pair with the one she's on making honey
// (engine/bees.js); and on the eighth, May Day, a May basket, the full set
// of 144, the board starts on the last night of April and turns over to
// May's side halfway, at dawn, a tile left without a partner a wilted flower
// (words.js tells it). Each chapter is as Thanksgiving's days are
// (thanksgiving.js says what each part is for). The second's to the sixth's
// deals take both pairs of every kind they take (wholeKinds, game.js), as
// Christmas's days from the second on do: drawn small enough to fit eight
// across, the umbrella, the boots, the rainbow, the seed tray and the
// watering can would otherwise take most kinds, or all, only once, leaving
// few pairs or none to be taken with the wrong partner, and be far easier
// than they were. PLAN.md has the season's boards and twists. Its boards
// wear April Showers' own tiles (ui/showers-faces.js), wherever they are
// played.

// The umbrella's ribs, fanning out from its peak to the five points of its
// rim, each as its places, [column, row], a half column where a place lies
// between two: the outer two along the canopy's edges, and the middle one
// straight down over its handle, in the middle of the board's eight columns.
const RIBS = [
  [[3.5, 0], [2.5, 1], [1.5, 2], [0.5, 3], [0, 4], [0, 5]],
  [[3.5, 0], [3, 1], [2.5, 2], [2.5, 3], [2, 4], [2, 5]],
  [[3.5, 0], [3.5, 1], [3.5, 2], [3.5, 3], [3.5, 4], [3.5, 5]],
  [[3.5, 0], [4, 1], [4.5, 2], [4.5, 3], [5, 4], [5, 5]],
  [[3.5, 0], [4.5, 1], [5.5, 2], [6.5, 3], [7, 4], [7, 5]],
];

// The seed tray's seedlings, each [column, row, layer]: the middles of its
// sprouts' crosses, two at the top corners, two in the middle and two at the
// bottom corners.
const SEEDLINGS = [
  [1, 1, 1],
  [6, 1, 1],
  [2, 3, 1],
  [5, 3, 1],
  [1, 5, 1],
  [6, 5, 1],
];

// The watering can's body, a box, [x0, y0, x1, y1], and its drops, falling
// from its rose, [x, y] each, all in half tiles, as positions are.
const CAN_BODY = [0, 4, 8, 16];
const CAN_DROPS = [
  [14, 10],
  [14, 12],
  [14, 14],
  [14, 16],
  [12, 14],
  [12, 16],
];

// The May basket's look, each tile's part by where it is, in half tiles, for
// the board to tint once the tiles turn over to May's side (board.js): the
// bow tied at the top of its handle, the handle, the rim, and the woven
// body, its weave in two shades; and the flowers heaped in it, in May's
// colours, changing from heap to heap and from layer to layer, with leaves
// at their sides.
const LEAVES = ['2,4,3', '10,4,3', '2,6,3', '10,6,3', '2,6,2', '10,6,2'];
const BLOOMS = ['lilac', 'pink', 'yellow', 'white'];
export function basketPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 0 && z > 0) return 'bow';
  if (y >= 10) return ((x >> 1) + (y >> 1) + z) % 2 ? 'weave' : 'weave-2';
  if (y === 8) return 'rim';
  if (y <= 2 || x === 0 || x === 12) return 'handle';
  if (LEAVES.includes(`${x},${y},${z}`)) return 'leaf';
  return BLOOMS[(Math.abs(x - 6) + (y >> 1) + 2 * z) % BLOOMS.length];
}

export const SHOWERS = [
  {
    name: 'The first chapter',
    title: 'The first shower',
    layout: CLOUD,
    rules: { treats: false, ghostsFloat: false },
    sky: ['#59626d', '#15191e'],
    text: "April comes in with its first shower, and the season begins. A tile is free when nothing lies on it and its left or right side is open, as every raindrop's is: take two free tiles that match.",
  },
  {
    name: 'The second chapter',
    title: 'Umbrella weather',
    layout: UMBRELLA,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, raindrops: { every: 4, ribs: RIBS } },
    sky: ['#56677a', '#141b24'],
    text: "Showers on and off all day: umbrella weather. As the board starts and every four matches, a raindrop 💧 lands on the umbrella's peak and runs down the canopy along a rib, a row with every match, dripping off at the rim; the tiles still in its way are ringed in blue. Take the tile a drop is on, with any tile of its kind, to catch it: 20 points.",
    twist: "As the board starts, and every four matches, a raindrop 💧 runs down the umbrella from its peak, a row a match, the tiles in its way ringed blue. Take the tile it's on, with any tile of its kind, to catch it: 20 points.",
  },
  {
    name: 'The third chapter',
    title: 'Puddle jumping',
    layout: BOOTS,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, splash: { edge: 10 } },
    sky: ['#5a6b74', '#151c21'],
    text: "Rain boots on, and straight into the puddle. Its tiles, along the bottom, tinged blue, are the splash zone 💦: take a pair from it, both tiles in the puddle, and it splashes, 10 points. Take another straight after and it splashes higher, 20, then 30, and on, 10 more each time; a pair from anywhere else lets the puddle settle, and the next splash starts again at 10. The boots are standing in it: it's all yours once they're out.",
    twist: 'A pair from the puddle along the bottom 💦, both its tiles in it, splashes: 10 points, then 20, 30 and on for each taken straight after. A pair from anywhere else lets the puddle settle, and the next splash starts again at 10.',
  },
  {
    name: 'The fourth chapter',
    title: 'The rainbow',
    layout: RAINBOW,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, colours: { clouds: 12 } },
    sky: ['#5f7584', '#182128'],
    text: "The sun comes out while it rains, and a rainbow arches from cloud to cloud. One band of it is lit at a time, red, orange, yellow, green, blue, violet, and round again, moving on a band with every match. Take a pair from the band that's lit, both tiles in it, and you catch its colour: 15 points. The band lit next is ringed, so you can get a pair ready for it.",
    twist: "One band of the rainbow 🌈 is lit at a time, moving on a band with every match; the band lit next is ringed. Take a pair with both its tiles in the band that's lit to catch its colour: 15 points.",
  },
  {
    name: 'The fifth chapter',
    title: 'Seedlings',
    layout: TRAY,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, watering: { seedlings: SEEDLINGS, drinks: 3 } },
    sky: ['#61798a', '#1a242c'],
    text: "May comes in, and the seeds sown in April are up. Six seedlings 🌱 stand in the tray, each with its first leaves round it. A pair taken beside a seedling, touching its tile, waters it 💧; watered three times, it blooms 🌷, and a bloom taken, with any tile of its kind, is picked: 30 points. A seedling taken before it blooms is pulled up, just a tile, so water it first.",
    twist: "A pair taken touching a seedling's tile 🌱 waters it; watered three times, it blooms 🌷. Take a bloom, with any tile of its kind, to pick it: 30 points. A seedling taken before it blooms is just a tile.",
  },
  {
    name: 'The sixth chapter',
    title: 'The watering can',
    layout: CAN,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, pour: { body: CAN_BODY, drops: CAN_DROPS, most: 5 } },
    sky: ['#63809a', '#1b2733'],
    text: "Sunshine, and the garden wants watering. The can starts empty. Take a pair from its body, both tiles in it, and it fills a measure 💧, up to five. Take a pair from the drops sprinkling from its rose, both tiles drops, and it pours one out onto the garden: 20 points. With the can empty a pair of drops waters nothing, and with it full a pair from its body fills nothing: so fill, pour, and fill again.",
    twist: "A pair from the can's body, both its tiles in it, fills it a measure 💧, up to five. A pair of the drops from its rose pours a measure onto the garden, for 20 points. Empty, it pours nothing, and full, it fills no more.",
  },
  {
    name: 'The seventh chapter',
    title: 'The flower bed',
    layout: BED,
    rules: { treats: false, ghostsFloat: false, bees: { tops: 2 } },
    sky: ['#6787a2', '#1c2a37'],
    text: "The tulips are out in rows, and a bee 🐝 is busy among them. With every match she flies to another tulip, and the one she's flying to next is ringed, so you can see her coming. Take the tulip she's on, the top of its head, with any tile of its kind, and she makes honey 🍯: 20 points. A tulip taken while she's elsewhere is just a tile, and she won't visit it again.",
    twist: "Each match, the bee 🐝 flies to another tulip, the next one ringed. Take the tulip she's on, the top of its head, with any tile of its kind, and she makes honey 🍯: 20 points. A tulip taken while she's away is just a tile.",
  },  {
    name: 'The eighth chapter',
    title: 'May Day',
    layout: BASKET,
    rules: { treats: false, ghostsFloat: false, soulsFloat: true, turn: 1 / 2, firstSide: 'night' },
    words: 'may',
    look: basketPart,
    sky: ['#6f97bd', '#1e3042'],
    text: "The last night of April, and a May basket hangs on the door, brimming with flowers for the morning. Halfway through, dawn breaks on May Day: April turns to May, and every tile turns over to May's side. Hold the moon, or Space, to see it coming, and before then, take pairs that match on both sides. A tile left without a partner is a flower that wilted 🥀: wilted flowers match each other, and can be taken wherever they lie.",
    twist: 'At dawn, halfway through, every tile turns over to May: hold the moon 🌙, or Space, to peek, and take pairs that match on both sides. Tiles left without a partner wilt 🥀, and match each other wherever they lie.',
  },
];

// The chapter of April Showers a board is for, if it is one of its boards:
// played freely, by its address (#play/cloud), a chapter's board plays by
// that chapter's rules.
export const showerOf = (layout) => SHOWERS.find((d) => d.layout === layout);
