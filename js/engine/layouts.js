import { parseLayout, parseParts } from './layout.js';
import { withStairs } from './stairs.js';
import { withHazards } from './hazards.js';

// The layouts, drawn as text (layout.js says how to read them).

// A pumpkin with its stem, 82 tiles on three layers and nine across, so it
// fits a phone held upright: the gentle first board of the night.
export const PUMPKIN = parseLayout('Pumpkin', [
  `
  ....#....
  ..#####..
  .#######.
  #########
  #########
  #########
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  ..#####..
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  ...###...
  ...###...
  `,
]);

// A black cat sitting with its tail curled up beside it.
export const CAT = parseLayout('Black cat', [
  `
  .#...#...
  .##.##...
  .#####...
  .#####...
  ..###...#
  ..###...#
  .#####..#
  #######.#
  ########.
  .#######.
  `,
  `
  .........
  .........
  ..###....
  ..###....
  .........
  .........
  .........
  .#####...
  .######..
  ..#####..
  `,
  `
  .........
  .........
  ...#.....
  .........
  .........
  .........
  .........
  ..###....
  ..####...
  ...###...
  `,
]);

// A headstone with a cross raised on it, standing in the grass.
export const TOMBSTONE = parseLayout('Tombstone', [
  `
  ...###...
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  `,
  `
  .........
  ...###...
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  `,
  `
  .........
  ....#....
  ....#....
  ...###...
  ....#....
  ....#....
  ....#....
  `,
]);

// A spider's web, a ring and its spokes, with the spider at the middle.
export const WEB = parseLayout("Spider's web", [
  `
  ..#####..
  .#######.
  #########
  #########
  #########
  #########
  #########
  .#######.
  ..#####..
  `,
  `
  .........
  ..#####..
  .#..#..#.
  .#..#..#.
  .#######.
  .#..#..#.
  .#..#..#.
  ..#####..
  `,
  `
  .........
  .........
  .........
  ....#....
  ...###...
  ....#....
  `,
  `
  .........
  .........
  .........
  .........
  ....#....
  `,
]);

// A bat with its wings spread, its body stacked high.
export const BAT = parseLayout('Bat', [
  `
  #..#.#..#
  ##.###.##
  #########
  #########
  #########
  ##.###.##
  ...###...
  ....#....
  `,
  `
  .........
  ...###...
  .#######.
  .#######.
  ..#####..
  ...###...
  `,
  `
  .........
  ....#....
  ..#####..
  ..#####..
  ...###...
  `,
  `
  .........
  .........
  ...###...
  ...###...
  `,
  `
  .........
  .........
  ....#....
  ....#....
  `,
]);

// A coffin with a cross on its lid.
export const COFFIN = parseLayout('Coffin', [
  `
  ..#####..
  .#######.
  #########
  #########
  .#######.
  .#######.
  ..#####..
  ..#####..
  ...###...
  ...###...
  `,
  `
  .........
  ..#####..
  .#######.
  .#######.
  ..#####..
  ..#####..
  ...###...
  ...###...
  ....#....
  `,
  `
  .........
  .........
  ....#....
  ..#####..
  ....#....
  ....#....
  ....#....
  `,
  `
  .........
  .........
  .........
  ....#....
  `,
]);

// The haunted house: a steep roof, two dark windows and a door.
export const HOUSE = parseLayout('Haunted house', [
  `
  ....#....
  ...###...
  ..#####..
  .#######.
  #########
  .#######.
  .#######.
  .#######.
  .#######.
  #########
  `,
  `
  .........
  ....#....
  ...###...
  ..#####..
  .#######.
  .##.#.##.
  .##.#.##.
  .#######.
  .###.###.
  .#######.
  `,
  `
  .........
  .........
  ....#....
  ...###...
  ..#####..
  `,
  `
  .........
  .........
  .........
  ....#....
  `,
]);

// A cauldron on its legs, bubbles rising from it.
export const CAULDRON = parseLayout('Cauldron', [
  `
  ...#..#..
  .#...#...
  #########
  .#######.
  #########
  #########
  #########
  .#######.
  ..#####..
  .#.....#.
  `,
  `
  .........
  .........
  .#######.
  ..#####..
  .#######.
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  ..#####..
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  ....#....
  ...###...
  `,
]);

// A witch's hat: a tall cone, its band, and a wide brim.
export const HAT = parseLayout("Witch's hat", [
  `
  ....#....
  ....#....
  ...###...
  ...###...
  ..#####..
  ..#####..
  .#######.
  .#######.
  #########
  #########
  `,
  `
  .........
  ....#....
  ....#....
  ...###...
  ...###...
  ..#####..
  ..#####..
  .#######.
  .#######.
  .#######.
  `,
  `
  .........
  .........
  .........
  ....#....
  ....#....
  ...###...
  ...###...
  ..#####..
  ..#####..
  ...###...
  `,
]);

// A skull, its eyes and nose dark holes right through.
export const SKULL = parseLayout('Skull', [
  `
  ..#####..
  .#######.
  #########
  #########
  ##..#..##
  ##..#..##
  ####.####
  .#######.
  ..#.#.#..
  ..#####..
  `,
  `
  ...###...
  ..#####..
  .#######.
  .#######.
  .#..#..#.
  .#..#..#.
  .##...##.
  ..#####..
  `,
  `
  .........
  ...###...
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  ...###...
  `,
]);

// A raven on a branch, looking to the right.
export const RAVEN = parseLayout('Raven', [
  `
  ....###..
  ...####>.
  ...####..
  ..######.
  .#######.
  ########.
  ########.
  #######..
  ##.###...
  #########
  `,
  `
  ....##...
  ....##...
  ....##...
  ...####..
  ..#####..
  .######..
  .######..
  .#####...
  .........
  .#######.
  `,
  `
  .........
  ....##...
  .........
  .........
  ...###...
  ..####...
  ..####...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ...##....
  ...##....
  `,
]);

// A crypt: its pediment, four columns standing high, and the steps.
export const CRYPT = parseLayout('Crypt', [
  `
  ....#....
  ...###...
  ..#####..
  .#######.
  #########
  .#######.
  .#######.
  .#######.
  #########
  #########
  `,
  `
  .........
  .........
  ....#....
  ...###...
  .#######.
  .#.#.#.#.
  .#.#.#.#.
  .#.#.#.#.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  ....#....
  ..#####..
  .#.#.#.#.
  .#.#.#.#.
  .#.#.#.#.
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .#.....#.
  .#.....#.
  .#.....#.
  `,
]);

// The sun rising over the hill, its rays reaching up.
export const SUNRISE = parseLayout('Rising sun', [
  `
  #...#...#
  .#..#..#.
  ..#####..
  #.#####.#
  .#######.
  #########
  #########
  .#######.
  `,
  `
  .........
  .........
  ...###...
  ..#####..
  ..#####..
  .#######.
  #########
  ..#####..
  `,
  `
  .........
  .........
  .........
  ...###...
  ...###...
  ..#####..
  .#######.
  `,
  `
  .........
  .........
  .........
  .........
  ...###...
  ...###...
  `,
]);

// Thanksgiving week's boards.

// Sunday: the highway on the way to Grandma's, jammed: six lanes in two
// carriageways, with an overpass crossing them both on its pillar in the
// median. 84 tiles on three layers, nine across: the gentle first board of
// the week.
export const HIGHWAY = parseLayout('Highway', [
  `
  #########
  #########
  #########
  ...###...
  #########
  #########
  #########
  `,
  `
  ...###...
  ...###...
  ...###...
  ...###...
  ...###...
  ...###...
  ...###...
  `,
  `
  ....#....
  ....#....
  ....#....
  .........
  ....#....
  ....#....
  ....#....
  `,
]);

// Monday: the frozen turkey, breast up and its drumsticks toward you, 90
// tiles on four layers and nine across, out of the freezer to thaw.
export const TURKEY = parseLayout('Frozen turkey', [
  `
  ..#####..
  .#######.
  #########
  #########
  .#######.
  ..#####..
  .##...##.
  ##.....##
  `,
  `
  .........
  ..#####..
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  ...###...
  ...###...
  `,
]);

// Tuesday: a shopping cart seen from the side, its handle at the back and
// the groceries piled up above the basket: 94 tiles on four layers, nine
// across.
export const CART = parseLayout('Shopping cart', [
  `
  #........
  ##..###..
  .#.######
  .########
  .########
  ..#######
  ...######
  ..#######
  ..##...##
  `,
  `
  .........
  .....#...
  ....####.
  ..######.
  ..######.
  ...#####.
  ....###..
  `,
  `
  .........
  .........
  .....##..
  ...####..
  ...####..
  ....##...
  `,
  `
  .........
  .........
  .........
  ....##...
  ....##...
  `,
]);

// Wednesday: the potluck table at Friendsgiving, with the dishes friends
// brought: a pie with its lattice, and a bowl of stuffing heaped up; a
// casserole across the middle, with its handles; and a loaf of bread. 100
// tiles on four layers, nine across.
export const POTLUCK = parseLayout('Potluck table', [
  `
  .##..###.
  ####.####
  ####.####
  .##...##.
  .........
  .#######.
  #########
  .#######.
  .........
  ...###...
  ..#####..
  `,
  `
  ......#..
  .##..###.
  .##...##.
  .........
  .........
  ..#####..
  .#######.
  ..#####..
  .........
  ....#....
  ...###...
  `,
  `
  .........
  ......#..
  .........
  .........
  .........
  ...###...
  ..#####..
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  ....#....
  `,
]);

// Thursday: the feast, the Thanksgiving table from above, with plates down
// both sides and at each end, the side dishes at its corners, and the
// turkey on its platter in the middle, piled five layers high. 108 tiles,
// nine across: the week's biggest board.
export const FEAST = parseLayout('Feast table', [
  `
  ....#....
  .#######.
  #########
  .#######.
  #########
  .#######.
  #########
  .#######.
  ....#....
  `,
  `
  .........
  .##.#.##.
  .##.#.##.
  ...###...
  .#.###.#.
  ...###...
  .##.#.##.
  .##.#.##.
  `,
  `
  .........
  .........
  .#.....#.
  ...###...
  ...###...
  ...###...
  .#.....#.
  `,
  `
  .........
  .........
  .........
  ....#....
  ...###...
  ....#....
  `,
  `
  .........
  .........
  .........
  ....#....
  ....#....
  `,
]);

// Friday: a sale tag for Black Friday, hanging by its string, with the hole
// punched near its point and a ring round it, and a big % raised on its
// face inside a border. 110 tiles on three layers, seven across, so its
// tiles come out a little bigger on a phone.
export const SALE = parseLayout('Sale tag', [
  `
  ....#....
  ...###...
  ..#####..
  .##...##.
  .###.###.
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  `,
  `
  .........
  .........
  ...###...
  ..#...#..
  ...#.#...
  .###..##.
  .###.#.#.
  .#..#..#.
  .#.#.###.
  .##..###.
  .#######.
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ..##..#..
  ..##.#...
  ....#....
  ...#.##..
  .....##..
  `,
]);

// Saturday: a football for the rivalry game, stood on end, so that the
// field runs from the end zone at the top to the one at the bottom: rounded
// on a second layer, with its laces raised down the middle. 100 tiles on
// four layers, seven across.
export const FOOTBALL = parseLayout('Football', [
  `
  ...#...
  ..###..
  .#####.
  #######
  #######
  #######
  #######
  #######
  .#####.
  ..###..
  ...#...
  `,
  `
  .......
  ...#...
  ..###..
  .#####.
  .#####.
  .#####.
  .#####.
  .#####.
  ..###..
  ...#...
  `,
  `
  .......
  .......
  ...#...
  ..###..
  ...#...
  ..###..
  ...#...
  ..###..
  ...#...
  `,
  `
  .......
  .......
  .......
  .......
  .......
  ...#...
  `,
]);

// The second Sunday: the alarm clock for Monday morning, with its two bells
// on top and the hammer between them, its face raised, its hands at seven
// and the marks for twelve, three, six and nine, and its two feet. 102 tiles
// on three layers, nine across.
export const ALARM = parseLayout('Alarm clock', [
  `
  ##.....##
  ###.#.###
  ..#####..
  .#######.
  #########
  #########
  #########
  .#######.
  ..#####..
  .#.....#.
  `,
  `
  .........
  .........
  .........
  ..#####..
  .#######.
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  ....#....
  ....#....
  .#..#..#.
  ...#.....
  ....#....
  `,
]);

// Christmas's first day: a partridge perched at the top of a pear tree, with
// a pear hanging free from each side of its lower boughs, 80 tiles on two
// layers and nine across: the gentle first board of the twelve.
export const PEARTREE = parseLayout('Pear tree', [
  `
  .....#...
  ...###...
  ..#####..
  .#######.
  #########
  #########
  .#######.
  ..#####..
  ..v.#.v..
  ....#....
  ..#####..
  `,
  `
  .........
  ....#....
  .........
  ..#####..
  .#######.
  .#######.
  ..#####..
  `,
]);

// Christmas's second day: two turtle doves beak to beak, making a heart,
// their heads raised on its two lobes, 88 tiles on three layers and nine
// across.
export const DOVES = parseLayout('Turtle doves', [
  `
  .###.###.
  #########
  #########
  #########
  #########
  .#######.
  ..#####..
  ...###...
  ....#....
  `,
  `
  .........
  .##...##.
  .#######.
  .#######.
  ..#####..
  ...###...
  `,
  `
  .........
  .........
  ..##.##..
  `,
]);

// Christmas's third day: a French hen in profile, facing left, her comb up,
// her eye raised, her wing folded and her tail cocked, sitting on her nest:
// 92 tiles on three layers and nine across.
export const HEN = parseLayout('French hen', [
  `
  .#.#.....
  .###.....
  ####....#
  .###...##
  .###..###
  .########
  #########
  #########
  .#######.
  ..#####..
  .#######.
  `,
  `
  .........
  ..#......
  .........
  .........
  .........
  ..#####..
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  ....#....
  `,
]);

// Christmas's fourth day: a songbird perched on a branch, facing right and
// singing, its beak open, its wing raised and its tail hanging behind it:
// 96 tiles on three layers and nine across.
export const SONGBIRD = parseLayout('Songbird', [
  `
  ....###..
  ...#####.
  ...######
  ..######.
  .########
  #########
  ########.
  ##.#####.
  #....#...
  #########
  `,
  `
  .........
  .........
  ....###..
  ...####..
  ..#####..
  .######..
  .#####...
  .........
  .........
  ..####...
  `,
  `
  .........
  .........
  .........
  .........
  ...###...
  ..###....
  `,
]);

// Christmas's fifth day: five gold rings, lying linked as the five spots on
// a die are, the middle ring through the other four. Each ring is a square
// of tiles, rounded on a second layer; a corner of each pokes through the
// hole of the ring it links with, and where two rings cross, the tiles are
// both rings', raised three high: 100 tiles on three layers, nine across.
// The day's rules (christmas.js) say which square each ring goes round.
export const RINGS = parseLayout('Gold rings', [
  `
  ####.####
  #..#.#..#
  #.#####.#
  ####.####
  ..#...#..
  ####.####
  #.#####.#
  #..#.#..#
  ####.####
  `,
  `
  .##...##.
  #..#.#..#
  #..###..#
  .##...##.
  ..#...#..
  .##...##.
  #..###..#
  #..#.#..#
  .##...##.
  `,
  `
  .........
  .........
  ...#.#...
  ..#...#..
  .........
  ..#...#..
  ...#.#...
  `,
]);

// Christmas's sixth day: a goose sitting on her nest, facing right, her
// long neck curving up to her head and bill, her eye raised, her tail
// cocked behind her and her wing folded high on her back, with four eggs
// on the front of the nest, half a tile lower: 104 tiles on four layers,
// nine across.
export const GOOSE = parseLayout('Goose', [
  `
  .....##..
  .....####
  .....##..
  ....##...
  #...##...
  ##..###..
  ###.#####
  #########
  #########
  .#######.
  `,
  `
  .....##..
  .....##..
  .....##..
  ....##...
  ....##...
  .#..###..
  .##.####.
  .#######.
  .#######.
  .v.v.v.v.
  `,
  `
  ......#..
  .........
  .........
  .........
  .........
  .#.......
  ....###..
  ..#####..
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  .........
  ...##....
  `,
]);

// Christmas's seventh day: a swan gliding on a still lake, facing left, her
// neck straight up to her head and bill and her wings arched high behind
// it, mirrored in the water below her: the bottom half is the top half
// upside down, every layer. 108 tiles on four layers, nine across.
export const SWAN = parseLayout('Swan', [
  `
  ##.....#.
  .#....###
  .#..#####
  .########
  #########
  #########
  .########
  .#..#####
  .#....###
  ##.....#.
  `,
  `
  .#.....#.
  .#....##.
  ....####.
  ..######.
  .........
  .........
  ..######.
  ....####.
  .#....##.
  .#.....#.
  `,
  `
  .........
  ......##.
  .....##..
  ...###...
  .........
  .........
  ...###...
  .....##..
  ......##.
  `,
  `
  .........
  .........
  .....##..
  .........
  .........
  .........
  .........
  .....##..
  `,
]);

// Christmas's eighth day: a milk pail, its handle arched over the top, full
// to the brim with the milk heaped up in it, tapering to its base, with a
// hoop round it near the top and another near the bottom: 112 tiles on four
// layers, nine across.
export const PAIL = parseLayout('Milk pail', [
  `
  ..#####..
  .#.....#.
  #.......#
  #########
  #########
  .#######.
  .#######.
  .#######.
  ..#####..
  ..#####..
  `,
  `
  ...###...
  .........
  .........
  .#######.
  .#######.
  ..#####..
  ..#####..
  ..#####..
  ...###...
  ...###...
  `,
  `
  .........
  .........
  .........
  ..#####..
  .........
  ..#####..
  .........
  .........
  ...###...
  `,
  `
  .........
  .........
  .........
  ...###...
  `,
]);

// Christmas's ninth day: a dancer mid-twirl, her arms raised in a ring over
// her head, her skirt flaring out round her, piled up to its middle as it
// spins, and her legs beneath: 116 tiles on five layers, nine across.
export const DANCER = parseLayout('Dancer', [
  `
  ..#####..
  .#..#..#.
  .#..#..#.
  ..#####..
  ...###...
  .#######.
  #########
  #########
  .#######.
  ...#.#...
  `,
  `
  ...###...
  .#..#..#.
  .#.....#.
  ...###...
  ...###...
  ..#####..
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  ....#....
  ...###...
  ..#####..
  ..#####..
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  ...###...
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  ....#....
  ....#....
  `,
]);

// Christmas's tenth day: a crown, its five points rising from it, the middle
// one highest and each with an orb at its tip, its band set with jewels, and
// its base: 120 tiles on four layers, nine across.
export const CROWN = parseLayout('Crown', [
  `
  ....#....
  #...#...#
  #.#.#.#.#
  ##.###.##
  #########
  #########
  #########
  #########
  .#######.
  `,
  `
  .........
  ....#....
  ..#.#.#..
  ...###...
  .#######.
  .#######.
  #########
  #########
  ..#####..
  `,
  `
  .........
  .........
  ....#....
  .........
  ..#####..
  .........
  .#.#.#.#.
  .#.#.#.#.
  `,
  `
  .........
  .........
  .........
  .........
  ....#....
  .........
  ...#.#...
  `,
]);

// Christmas's eleventh day: a set of bagpipes, its three drones standing up
// from the bag, the blowpipe rising to the right, the bag full and swelling
// in the middle, and the chanter beneath: 124 tiles on three layers, nine
// across.
export const BAGPIPES = parseLayout('Bagpipes', [
  `
  .#.#.#...
  .#.#.#..#
  .#.#.#.#.
  .#######.
  #########
  #########
  #########
  #########
  .#######.
  ...###...
  `,
  `
  .#.#.#...
  .#.#.#..#
  .#.#.#.#.
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  ..#####..
  ....#....
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ..#####..
  ..#####..
  `,
]);

// Christmas's twelfth day: a drum, its two sticks crossed above it, raised
// where they cross, its rim raised round the top and its cords zigzagging
// round its sides: 128 tiles on four layers, nine across, the biggest of the
// twelve.
export const DRUM = parseLayout('Drum', [
  `
  ..#...#..
  ...#.#...
  ....#....
  ...#.#...
  .#######.
  #########
  #########
  #########
  #########
  .#######.
  `,
  `
  ..#...#..
  ...#.#...
  ....#....
  ...#.#...
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  ....#....
  .........
  ..#####..
  .#.#.#.#.
  ..#.#.#..
  .#.#.#.#.
  ..#.#.#..
  ...###...
  `,
  `
  .........
  .........
  ....#....
  .........
  ...#.#...
  `,
]);

// New Year's first board, the start of the countdown: the number 10, the 1
// with its flag and its foot beside the 0, a tall ring, each with a ridge
// along it on the second layer, raised on the 1's stem and sitting across
// the join of the two tiles beneath round the 0: 72 tiles on two layers,
// eight across and nine rows deep, the room every board is drawn for, so
// that its tiles are big enough to read on a phone.
export const TEN = parseLayout('Ten', [
  `
  .#..###.
  ##.#####
  .#.##.##
  .#.##.##
  .#.##.##
  .#.##.##
  .#.##.##
  .#.#####
  ###.###.
  `,
  `
  .#..vvv.
  .#......
  .#.>..>.
  .#.>..>.
  .#.>..>.
  .#.>..>.
  .#.>..>.
  .#..vvv.
  `,
]);

// New Year's second board: the number 9, its loop a ring round an open
// middle, its stem coming down on the right and curling round to the left
// at the foot, with a ridge along it all on the second layer, two tiles
// wide down the sides of the loop, and a crest on the third along the top of
// the loop, its bottom, and the curl: 80 tiles on three layers, eight
// across and nine rows deep.
export const NINE = parseLayout('Nine', [
  `
  ..####..
  .######.
  ###..###
  ###..###
  .#######
  ..######
  ....###.
  .######.
  ..####..
  `,
  `
  ..vvvv..
  ........
  >>...>>.
  >>...>>.
  ..vvvv#.
  ......#.
  .....>..
  ..vvvv..
  `,
  `
  ..+++...
  ........
  ........
  ........
  ..+++...
  ........
  ........
  ..+++...
  `,
]);

// New Year's third board: the number 8, two rings stacked, the top one the
// smaller, each round an open middle and joined at the waist, with a ridge
// along them on the second layer and a crest on the third along the top,
// the waist, the foot and the sides: 88 tiles on three layers, eight
// across and nine rows deep, for the disco ball's light to sweep down.
export const EIGHT = parseLayout('Eight', [
  `
  ..####..
  .######.
  ###..###
  .######.
  .######.
  ###..###
  ###..###
  .######.
  ..####..
  `,
  `
  ..vvvv..
  ........
  >>...>>.
  ..vvvv..
  ........
  >>...>>.
  >>...>>.
  ..vvvv..
  `,
  `
  ..+++...
  ........
  .#....#.
  ...vv...
  ........
  .#....#.
  .#....#.
  ..+++...
  `,
]);

// New Year's fourth board: the number 7, its bar across the top, a tick
// hanging from its left end, and its stem slanting down to the left, four
// tiles wide, half a tile further left each row. Along the bar runs a
// ridge on the second layer, sitting across the join of its two rows, and
// a crest on the third; down the stem, a ridge three tiles wide on the
// second layer and a crest on the third: 90 tiles on three layers, eight
// across and nine rows deep.
export const SEVEN = parseLayout('Seven', [
  `
  ########
  ########
  ##..####
  ...>>>>.
  ...####.
  ..>>>>..
  ..####..
  .>>>>...
  .####...
  `,
  `
  vvvvvvvv
  ........
  >...>>>.
  ....###.
  ...>>>..
  ...###..
  ..>>>...
  ..###...
  .>>>....
  `,
  `
  +++++++.
  ........
  .....>..
  .....#..
  ....>...
  ....#...
  ...>....
  ...#....
  ..>.....
  `,
]);

// New Year's fifth board: the number 6, its stem curling down from the top
// right, half a tile further left a row, and down the left into a ring
// round an open middle at the foot, with a ridge along it all on the
// second layer and a crest on the third: 92 tiles on three layers, eight
// across and nine rows deep.
export const SIX = parseLayout('Six', [
  `
  ...>>>>.
  .>>>>...
  ###.....
  #######.
  ########
  ###..###
  ###..###
  .######.
  ..####..
  `,
  `
  ....###.
  ..###...
  >>......
  vvvvvvv.
  ........
  >>...>>.
  >>...>>.
  ..vvvv..
  `,
  `
  ....>>..
  ..>>....
  ........
  ++++++..
  ........
  .#....#.
  .#....#.
  ..+++...
  `,
]);

// New Year's sixth board: the number 5, its flag across the top, its stem
// coming down on the left into its belly, which bulges out to the right and
// round to the foot, its tail turned up at the left; with a ridge along it
// all on the second layer, and a crest on the third along the flag, the top
// of the belly and the foot: 96 tiles on three layers, eight across and
// nine rows deep.
export const FIVE = parseLayout('Five', [
  `
  ########
  ########
  ###.....
  #######.
  ########
  .....###
  ##...###
  #######.
  .#####..
  `,
  `
  vvvvvvvv
  ........
  >>......
  vvvvvvv.
  ........
  .....>>.
  .....>>.
  .vvvvv..
  `,
  `
  +++++++.
  ........
  ........
  ++++++..
  ........
  ........
  ........
  ..+++...
  `,
]);

// New Year's seventh board: the number 4, its left stroke coming down to
// its crossbar, which runs right across, past its stem, standing the full
// height on a foot; with a ridge down the strokes and along the bar on the
// second layer, and a crest on the third down the strokes above the bar,
// along it, and on the stem below it: 98 tiles on three layers, eight
// across and nine rows deep.
export const FOUR = parseLayout('Four', [
  `
  ###.###.
  ###.###.
  ###.###.
  ###.###.
  ########
  ########
  ....###.
  ....###.
  ...#####
  `,
  `
  >>..>>..
  >>..>>..
  >>..>>..
  >>..>>..
  vvvvvvvv
  ........
  ....>>..
  ....>>..
  ....>>..
  `,
  `
  .#...#..
  .#...#..
  .#...#..
  .#...#..
  +++++++.
  ........
  .....#..
  .....#..
  ........
  `,
]);

// New Year's eighth board: the number 3, its bar across the top, curling
// down at the left, its two bowls bulging out to the right on either side
// of its middle bar, and its foot across the bottom, curling up at the
// left; a ridge along its bars and its right side on the second layer, and
// a crest on the third: 102 tiles on three layers, eight across and nine
// rows deep, nine rows for the stars to cross.
export const THREE = parseLayout('Three', [
  `
  .######.
  ########
  ##..####
  ....####
  ..######
  ....####
  ##..####
  ########
  .######.
  `,
  `
  .vvvvvv.
  ........
  ....>>>.
  ....>>>.
  ..>>>>>.
  ....>>>.
  ....>>>.
  .vvvvvv.
  `,
  `
  .+++++..
  ........
  .....##.
  .....>..
  ...>>>..
  .....>..
  .....##.
  .+++++..
  `,
]);

// New Year's ninth board: the number 2, its arc over the top, curling down
// at the left, coming down the right and slanting down to the left to its
// broad foot across the bottom. Along its stroke runs the way the toast's
// two glasses glide, a rail of tiles beside it on the second layer, and on
// every other place of it a tile in their way; on the third, the 2's crest
// runs over the top of its arc and along its foot, and a tile stands on
// the rail beside each turn of the way: 104 tiles on three layers, eight
// across and nine rows deep.
export const TWO = parseLayout('Two', [
  `
  .######.
  ########
  ###..###
  ....###.
  ...###..
  ..###...
  .###....
  ########
  ########
  `,
  `
  .######.
  #.#.#.##
  #.#..#.#
  ....#.#.
  ...#.#..
  ..#.#...
  .#.#....
  #.######
  ##.#.#..
  `,
  `
  .######.
  #......#
  #.#....#
  ......#.
  .....#..
  ....#...
  ...#....
  #.>>>>>.
  #.......
  `,
]);

// New Year's last board: the number 1, its stem four tiles thick, a little
// right of the middle of its broad foot across the bottom, and its flag
// slanting down to the left from the top; the stem piled up six layers
// high, three tiles across on the third and the fourth, sitting across the
// joins beneath, two on the fifth and one on the sixth, and the foot piled
// up to the fifth, narrowing as it rises: the full set of 144 tiles on six
// layers, the most of the ten, seven across and eight rows deep, so that
// on six layers it takes no more room than a board eight across and nine
// down on three.
export const ONE = parseLayout('One', [
  `
  .#####.
  ######.
  #.####.
  ..####.
  ..####.
  ..####.
  #######
  #######
  `,
  `
  .#####.
  >.####.
  ..####.
  ..####.
  ..####.
  ..####.
  vvvvvvv
  `,
  `
  ..>>>..
  ..>>>..
  ..>>>..
  ..>>>..
  ..>>>..
  ..>>>..
  ++++++.
  `,
  `
  ..>>>..
  ..>>>..
  ..>>>..
  ..>>>..
  ..>>>..
  ..>>>..
  .vvvvv.
  `,
  `
  ...##..
  ...##..
  ...##..
  ...##..
  ...##..
  ...##..
  .++++..
  `,
  `
  ...>...
  ...>...
  ...>...
  ...>...
  ...>...
  ...>...
  `,
]);

// New Year's Day: a wall calendar turned to January. Its rings, two tiles
// high, hook over the top of the page, over the month's band, raised to
// the third layer as a crest; below, the month's five weeks, a row of days
// each, with half a tile of paper showing between them, and on each week
// four days marked on the layer above, where the sweets of its resolution
// can sit: 90 tiles on three layers, eight across and nine rows deep.
export const JANUARY = parseLayout('January', [
  `
  >.>.>.>.
  ########
  ########
  vvvvvvvv
  ........
  ########
  vvvvvvvv
  ........
  ########
  `,
  `
  >.>.>.>.
  ########
  .#.##.#.
  .v.vv.v.
  ........
  .#.##.#.
  .v.vv.v.
  ........
  .#.##.#.
  `,
  `
  ........
  .######.
  `,
]);

// Groundhog Day's board: a groundhog peeking out of his burrow, his ears
// up and his eyes two holes, his snout raised between them and his nose on
// top of it, his paws on the edge of the mound of earth, which is piled up
// at its middle: 118 tiles on three layers, nine across.
export const GROUNDHOG = parseLayout('Groundhog', [
  `
  .##...##.
  .#######.
  #########
  ##.###.##
  #########
  .#######.
  ..#####..
  .#######.
  .#######.
  #########
  #########
  #########
  `,
  `
  .........
  .........
  ..#####..
  ...###...
  ..#####..
  .........
  .........
  .##...##.
  .........
  .vvvvvvv.
  `,
  `
  .........
  .........
  .........
  ....#....
  .........
  .........
  .........
  .........
  .........
  ..++++...
  `,
]);

// Valentine's Day's first board: Cupid's bow drawn, an arrow on its string
// pointing up, ready to fly. The arrowhead at the top, the bow's arc beneath
// it, its limbs coming down to the tips, and the string pulled back to a V;
// the arrow up the middle from its feathers at the foot, raised three high,
// and its head piled up to a point. 72 tiles on four layers, nine across:
// the gentle first board of the love story.
export const BOW = parseLayout("Cupid's bow", [
  `
  ....#....
  ...###...
  ..#####..
  ....#....
  ..#####..
  .##.#.##.
  ##..#..##
  #...#...#
  .#..#..#.
  ..#.#.#..
  ...###...
  `,
  `
  ....#....
  ...>>....
  ..>>>>...
  ....#....
  ..>.#>...
  .>..#.>..
  >...#..>.
  ....#....
  ....#....
  ....#....
  ...>>....
  `,
  `
  ....#....
  ....#....
  ...>>....
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  `,
  `
  .........
  ....#....
  `,
]);

// Valentine's Day's second board: love at first sight, a heart pierced by
// Cupid's arrow. The heart's two lobes and its point, raised in the
// middle; the arrow across it, raised along its way through, from its
// feathers sticking out at the upper left to its head at the lower right,
// where a heart leaves room. 92 tiles on three layers, nine across.
export const HEART = parseLayout('Pierced heart', [
  `
  .#.......
  ##.......
  .###.###.
  #########
  #########
  .#######.
  ..#####.#
  ...###.##
  ....#.###
  `,
  `
  .#.......
  ##.......
  ..#......
  .###.###.
  .#######.
  ..#####..
  ...####.#
  ....#..##
  ......###
  `,
  `
  .........
  .#.......
  ..#......
  ...#.....
  ....#....
  .....#...
  ......#.#
  .......#.
  ......#.#
  `,
]);

// Valentine's Day's third board: a secret admirer's valentine in its
// envelope. The flap closed in a V down to the middle, a gap along its
// edges, raised over the envelope and sealed with a heart at its point, the
// heart on top. 100 tiles on three layers, nine across and seven down.
export const ENVELOPE = parseLayout('Envelope', [
  `
  .#######.
  #.#####.#
  ##.###.##
  ###.#.###
  ####.####
  #########
  #########
  `,
  `
  .#######.
  ..#####..
  .#.###.#.
  .##.#.##.
  .###.###.
  .#######.
  `,
  `
  ..#####..
  ...###...
  ...++....
  ....v....
  `,
]);

// Valentine's Day's fourth board: a dozen roses in a vase. The twelve
// roses raised two high over the bouquet, in four rows from the top down;
// its leaves hanging at the sides; and the vase beneath, its neck narrow
// and its belly round, raised at its middle. 102 tiles on three layers,
// nine across and eleven down.
export const ROSES = parseLayout('Vase of roses', [
  `
  ..#.#.#..
  .#######.
  #########
  #########
  .#######.
  .#.###.#.
  ..#####..
  ...###...
  ..#####..
  .#######.
  ..#####..
  `,
  `
  ..v.v.v..
  .........
  .#.#.#.#.
  ..v.v.v..
  ...v.v...
  .........
  .........
  .........
  ..>>>>...
  .>>>>>>..
  `,
  `
  ..v.v.v..
  .........
  .#.#.#.#.
  ..v.v.v..
  ...v.v...
  .........
  .........
  .........
  .........
  ...###...
  `,
]);

// Valentine's Day's fifth board: the first date, dinner by candlelight. Two
// tall candles, raised four high, his on the left and hers on the right,
// their flames above them, standing in their candlesticks on the table,
// which is raised along its far edge. 108 tiles on four layers, nine across
// and ten and a half down.
export const CANDLES = parseLayout('Candlelight', [
  `
  .>....>..
  .vv...vv.
  .vv...vv.
  .vv...vv.
  .vv...vv.
  .vv...vv.
  +++..+++.
  .+....+..
  vvvvvvvvv
  vvvvvvvvv
  `,
  `
  .>....>..
  .+....+..
  .+....+..
  .+....+..
  .+....+..
  .+....+..
  .vv...vv.
  .........
  .........
  >>>>>>>>.
  `,
  `
  .>....>..
  .+....+..
  .+....+..
  .+....+..
  .+....+..
  .+....+..
  .........
  .........
  .........
  .#######.
  `,
  `
  .>....>..
  .+....+..
  .+....+..
  .+....+..
  .+....+..
  .+....+..
  .........
  .........
  .........
  ..#####..
  `,
]);

// Valentine's Day's sixth board: a box of chocolates, its lid off. Nine
// chocolates in three rows, each its top, the chocolate under it and its
// paper cup of four tiles under that, inside the box's walls, two high all
// round. 118 tiles on three layers, nine across and nine down.
export const CHOCOLATES = parseLayout('Box of chocolates', [
  `
  #########
  ###>>.###
  ###>>.###
  #vv++.vv#
  #vv++.vv#
  #.......#
  ###>>.###
  ###>>.###
  #########
  `,
  `
  #########
  #+..v.+.#
  #.......#
  #.......#
  #>..#.>.#
  #.......#
  #+..v.+.#
  #.......#
  #########
  `,
  `
  .........
  .+..v.+..
  .........
  .........
  .>..#.>..
  .........
  .+..v.+..
  `,
]);

// Valentine's Day's seventh board: hugs and kisses, an X over an O, bold,
// with a ridge along their strokes and a crest along the ridge, the O half
// a tile below the X: kisses taken from the X and hugs from the O. 132
// tiles on four layers, nine across.
export const XO = parseParts('X and O', [
  {
    layers: [
      `
      ###...###
      .###.###.
      ..#####..
      .###.###.
      ###...###
      `,
      `
      >>....>>.
      .>>..>>..
      ..>>>>...
      .>>..>>..
      >>....>>.
      `,
      `
      .#.....#.
      ..#...#..
      ...###...
      ..#...#..
      .#.....#.
      `,
      `
      .........
      .........
      ...>>....
      `,
    ],
  },
  {
    dy: 11,
    layers: [
      `
      .#######.
      ###...###
      ##.....##
      ###...###
      .#######.
      `,
      `
      .++++++..
      ++....++.
      +......+.
      ++....++.
      .++++++..
      `,
      `
      ..#####..
      .#.....#.
      .#.....#.
      .#.....#.
      ..#####..
      `,
      `
      ....#....
      .........
      .........
      .........
      ....#....
      `,
    ],
  },
]);

// Valentine's Day's eighth and last board: be mine, a diamond ring. Its band
// round an open middle, and on top the diamond, raised high, its crown
// broad and its point coming down to where it sits on the band. Under the
// crown the bottom layer is hollow beside the diamond's middle, so that its
// peak never stands over a number. The full set of 144 on six layers, nine
// across and eleven down.
export const RING = parseLayout('Ring', [
  `
  ..#####..
  .##.#.##.
  ..#####..
  ....#....
  ..#####..
  .#######.
  ###...###
  ##.....##
  ###...###
  .#######.
  ..#####..
  `,
  `
  ..>>>>...
  .>>>>>>..
  ..>>>>...
  ...>>....
  ..>>>>...
  .>....>..
  >>....>>.
  >......>.
  >>....>>.
  .>....>..
  ..>>>>...
  `,
  `
  ..#####..
  ..#####..
  ...###...
  ....#....
  ...###...
  ..#...#..
  .#.....#.
  .#.....#.
  .#.....#.
  ..#...#..
  ...###...
  `,
  `
  ...>>....
  .>>>>>>..
  ...>>....
  .........
  ...>>....
  .........
  .........
  .........
  .........
  .........
  ...>>....
  `,
  `
  ....#....
  ...###...
  ....#....
  `,
  `
  .........
  ....#....
  `,
]);

// April Showers' first board: the first shower, a rain cloud. Its biggest
// puff billows up in the middle, raised four high, and a smaller one at its
// left, over a broad body; beneath it, half a tile below, its raindrops fall
// in three slanting lines, each drop free from the start. 84 tiles on four
// layers, nine across and ten and a half down: the gentle first board of
// the season.
export const CLOUD = parseLayout('Rain cloud', [
  `
  ....##...
  .##.###..
  ########.
  #########
  #########
  .#######.
  ..v..v..v
  .+..+..+.
  .v..v..v.
  +..+..+..
  `,
  `
  ....>....
  .>..>>...
  .>..>>>>.
  .>>>>>>>.
  ..>>>>>..
  `,
  `
  .........
  ....##...
  ....##.#.
  ..#####..
  `,
  `
  .........
  .........
  ....>....
  `,
]);

// April Showers' second board: umbrella weather, an open umbrella. Its
// canopy is a dome, peaked at the top in a single tile and rising four high
// at its middle; its rim is scalloped, five points hanging below it where
// the ribs end, the outer four two high; and its handle runs down the
// middle from the middle point, two high, hooked at the foot. The drops of
// its rain run down the ribs, from the peak to the points (showers.js). 92
// tiles on four layers, nine across and ten down.
export const UMBRELLA = parseLayout('Umbrella', [
  `
  ....#....
  ..#####..
  .#######.
  #########
  #########
  #.#.#.#.#
  ....#....
  ....#....
  ..#.#....
  ..###....
  `,
  `
  .........
  ...###...
  ..#####..
  .#######.
  .#######.
  #.#...#.#
  ....#....
  ....#....
  ....#....
  ....#....
  `,
  `
  .........
  .........
  ...###...
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  .........
  ...###...
  ...###...
  `,
]);

// April Showers' third board: puddle jumping, a pair of rain boots side by
// side, their toes to the left, standing in a puddle. Each boot is a shaft
// three across over a foot four across, two high, with a ridge down the
// middle of its shaft a layer higher, its cuff higher still, and its toe
// raised; its sole stands in the puddle, with the arch under it between
// the ball of the foot and the heel. The puddle lies flat on the table, a
// tile deep, nine across under the soles and seven below: the splash zone
// (showers.js). 100 tiles on four layers, nine across and seven down.
export const BOOTS = parseLayout('Rain boots', [
  `
  .###..###
  .###..###
  .###..###
  .###..###
  ####.####
  #########
  .#######.
  `,
  `
  .###..###
  .###..###
  .###..###
  .###..###
  ####.####
  ##.#.##.#
  `,
  `
  ..#....#.
  ..#....#.
  ..#....#.
  ..#....#.
  ##...##..
  `,
  `
  ..#....#.
  `,
]);

// April Showers' fourth board: the rainbow, arching between two clouds.
// Each of its six bands is a layer, laid along a half ellipse, the violet
// band on the table on the inside and each band outside it a layer higher
// and half a tile further out, resting on the one inside it, up to the red
// band on top, on the outside; its feet stand on a cloud each, puffed up
// two high. The bands' tiles were placed along their curves on the half
// tile grid, none overlapping, each resting on the band under it. 104
// tiles on six layers, nine across and ten and a half down.
export const RAINBOW = parseLayout('Rainbow', [
  `
  .........
  .........
  ....v....
  ...++....
  ...v.v...
  ..+..+...
  ..+..+...
  ..+..+...
  vvvv.vvvv
  vvvv.vvvv
  `,
  `
  .........
  .........
  ....#....
  ...#.#...
  ..>..>...
  ..>..>...
  ..#...#..
  ..#...#..
  .........
  >>>..>>>.
  `,
  `
  .........
  ....v....
  ...v.v...
  ..+..+...
  ..v...v..
  ..v...v..
  .+....+..
  .+....+..
  .vv...vv.
  .........
  `,
  `
  .........
  ....#....
  ..>..>...
  ..#...#..
  .>....>..
  .>....>..
  .#.....#.
  .#.....#.
  .........
  .........
  `,
  `
  ....v....
  ..+..+...
  ..v...v..
  .+....+..
  .v.....v.
  .v.....v.
  +......+.
  +......+.
  .........
  .........
  `,
  `
  ....#....
  ..>..>...
  .>....>..
  .#.....#.
  >......>.
  >......>.
  #.......#
  #.......#
  .........
  .........
  `,
]);

// April Showers' fifth board: seedlings, a seed tray seen from above. Its
// soil fills the tray, nine across and eight down, and on it stand eight
// sprouts, each a seedling with its first leaves raised round it in a
// cross, staggered so that they fit nine across: three, then two, then
// three (showers.js). 112 tiles on two layers, nine across and eight down.
export const TRAY = parseLayout('Seed tray', [
  `
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  `,
  `
  .#..#..#.
  #########
  .#..#..#.
  ..#..#...
  .######..
  .##.##.#.
  #########
  .#..#..#.
  `,
]);

// April Showers' sixth board: the watering can. Its body is a box on the
// left, five across and seven down with its corners off, rising in steps
// to five high; its handle arches over it; its spout rises steeply from
// the body's foot to the rose at the top right; and from the rose a
// curtain of drops falls down the right, in two lines and the start of a
// third (showers.js). Placed by a script on the half tile grid, none
// overlapping. 116 tiles on five layers, nine across and ten down.
export const CAN = parseLayout('Watering can', [
  `
  .>>....+.
  >..>...vv
  #...#....
  .###..>.#
  #####.#v#
  #####.#v#
  #####>.v#
  #####>.v#
  #######v#
  .###..#.#
  `,
  `
  ..v......
  +..+...>.
  .........
  ++++.....
  ++++..v..
  ++++.....
  ++++.+...
  ++++.....
  ++++.....
  `,
  `
  .........
  .........
  .........
  .........
  .###.....
  .###.....
  .###.....
  .###.....
  .###.....
  `,
  `
  .........
  .........
  .........
  .........
  .++......
  .++......
  .++......
  .++......
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ..#......
  ..#......
  ..#......
  `,
]);

// April Showers' seventh board: the flower bed, rows of tulips in it,
// four rows of four, staggered. Each tulip stands on a block two across and
// two down, its leaves; its head is the block's top two raised, and the top
// of its head sits between them a layer higher, where the bee lands
// (showers.js). Below the tulips lies the bed's soil, two rows of nine.
// 130 tiles on three layers, nine across and ten down.
export const BED = parseLayout('Flower bed', [
  `
  ########.
  ########.
  .########
  .########
  ########.
  ########.
  .########
  .########
  #########
  #########
  `,
  `
  ########.
  .........
  .########
  .........
  ########.
  .........
  .########
  `,
  `
  >.>.>.>..
  .........
  .>.>.>.>.
  .........
  >.>.>.>..
  .........
  .>.>.>.>.
  `,
]);

// The classic turtle: the full set of 144 on five layers, with one tile at
// the left end and two at the right sitting between the middle rows.
export const TURTLE = parseLayout('Turtle', [
  `
  .############..
  ...########....
  ..##########...
  v############vv
  .############..
  ..##########...
  ...########....
  .############..
  `,
  `
  ...............
  ....######.....
  ....######.....
  ....######.....
  ....######.....
  ....######.....
  ....######.....
  `,
  `
  ...............
  ...............
  .....####......
  .....####......
  .....####......
  .....####......
  `,
  `
  ...............
  ...............
  ...............
  ......##.......
  ......##.......
  `,
  `
  ...............
  ...............
  ...............
  ......+........
  `,
]);

// The turtle for a phone held upright, where the classic, fifteen tiles
// across, is squeezed small: the full set of 144 again, but nine across and
// ten down, on six layers, so that its tiles come out much bigger there. It
// swims up the screen, its head at the top, a flipper at each corner and
// its tail below, its shell rising in steps to four tiles at the top. The
// turtle dealt is whichever of the two gives the bigger tiles where it is
// played (main.js).
export const UPRIGHT_TURTLE = parseLayout('Turtle', [
  `
  ...###...
  ##.###.##
  #########
  .#######.
  .#######.
  .#######.
  .#######.
  #########
  ##.###.##
  ....#....
  `,
  `
  .........
  .........
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  .........
  ...###...
  ...###...
  ...###...
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  ...###...
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  ...>>....
  ...>>....
  `,
]);

// April Showers' eighth board: May Day, a May basket brimming with flowers,
// hung on the door by its handle. The handle arches over the flowers with a
// window under it, a ribbon bow tied at its top; the flowers are heaped in
// the arch over the rim, six high in the middle, with leaves at their edges;
// and the basket is woven, round-bellied, its rim two high (showers.js has
// its parts, for its look). The full set of 144 tiles on six layers, nine
// across and ten down.
export const BASKET = parseLayout('May basket', [
  `
  ..v###v..
  .v.....v.
  v.#####.v
  .#######.
  #########
  #########
  #########
  #########
  >>>>>>>>.
  .#######.
  `,
  `
  ...>>....
  ..++++...
  .++++++..
  .........
  #########
  >>>>>>>>.
  >>>>>>>>.
  >>>>>>>>.
  .#######.
  `,
  `
  ....#....
  .........
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  ..++++...
  `,
  `
  .........
  .........
  ...###...
  `,
  `
  .........
  ...++....
  `,
]);

// The Start of Spring's first board: in like a lion, a lion's head, his
// mane a sunburst round his face, its locks flying out on every side, his
// ears up, raised on it, and his face raised, and on it his eyes, his
// muzzle and his nose (spring.js has his parts, for his look). 84 tiles on
// four layers, nine across and nine down.
export const LION = parseLayout('Lion', [
  `
  ...###...
  .#######.
  .#######.
  #########
  #########
  #########
  .#######.
  .#######.
  ...###...
  `,
  `
  .........
  ..#...#..
  ..++++...
  ..++++...
  ..++++...
  ..++++...
  `,
  `
  .........
  .........
  .........
  ..>..>...
  ...++....
  `,
  `
  .........
  .........
  .........
  .........
  ....#....
  `,
]);

// The Start of Spring's second board: the thaw, a snowman melting in the
// March sun, three balls of snow, his top hat slipping to the right, his
// coal eyes and his carrot nose raised on his head, his scarf round his
// neck, his stick arms out, two coal buttons, and his base sinking into the
// slush, a snowball at either side, over a puddle spreading along the foot
// (spring.js has his parts, for his look). 92 tiles on four layers, nine
// across and ten down.
export const SNOWMAN = parseLayout('Snowman', [
  `
  ....##...
  ..>>>>...
  v..###..v
  +..###.+.
  ..#####..
  ..#####..
  .#######.
  #########
  #########
  #########
  `,
  `
  ....>....
  .........
  ...++....
  ..++++...
  ..++++...
  .........
  .++++++..
  .++++++..
  `,
  `
  .........
  .........
  ....v....
  .........
  .........
  ...>>....
  .........
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  .........
  ....#....
  `,
]);

// The Start of Spring's third board: the first robin, back for the spring
// and singing on a fence post, her song floating up from her open beak:
// her dark head, an eye raised on it; her round red breast, raised, in
// front; her grey-brown back behind, her wing raised on it; her tail angled
// down behind her, and her feet on the post's top, between two rails, in
// the new grass (spring.js has her parts, for her look). 100 tiles on four
// layers, nine across and ten and a half down.
export const ROBIN = parseLayout('Robin', [
  `
  #v>>.....
  v.###....
  .#>>.....
  .>>>>>...
  .######..
  .########
  .>>>>>.##
  #########
  vvv##vvvv
  vvvvvvvvv
  `,
  `
  ..++.....
  ...v.....
  .........
  .++.vv...
  .+++++...
  ..vv++.+.
  .........
  >>...>>>.
  ++.>.+++.
  `,
  `
  .........
  ..>>.....
  .........
  .........
  ..#.>....
  ..#..#...
  `,
  `
  .........
  .........
  .........
  .........
  ..v..v...
  `,
]);

// The Start of Spring's fourth board: kites in the March wind, a diamond
// kite flying high, its four sails, its spars raised on them and crossing a
// third of the way down, its tail hanging from its foot and flicking up to
// the right in the wind, two bows raised on it, and its line running down
// to the left (spring.js has its parts, for its look). 108 tiles on four
// layers, nine across and ten and a half down.
export const KITE = parseLayout('Kite', [
  `
  ....#....
  ...###...
  .>>>>>>..
  #########
  >>>>>>>>.
  .#######.
  >.#####..
  #..###..v
  #...#...v
  .....#v#.
  `,
  `
  ....v....
  ..++++...
  ++++++++.
  ++++++++.
  .vvvvvvv.
  .++++++..
  ..++++...
  ...++....
  .......+.
  .....>...
  `,
  `
  ....v....
  ....v....
  ....v....
  .###v###.
  ....v....
  ....v....
  ....v....
  ....v....
  `,
  `
  .........
  .........
  .........
  ....#....
  `,
]);

// The Start of Spring's fifth board: luck of the Irish, a shamrock for St
// Patrick's Day, its three heart-shaped leaves, the top one's lobes at the
// top and the side ones' out at the board's edges, each cleft between its
// lobes, their points meeting at the middle, raised on themselves, and its
// stem curving down from where they meet (spring.js has its parts, for its
// look). 116 tiles on four layers, nine across and ten and a half down.
export const SHAMROCK = parseLayout('Shamrock', [
  `
  .###.###.
  >>>>>>>>.
  .#######.
  ..#####..
  ##.###.##
  ###...###
  .#######.
  ###.#.###
  ##..>..##
  .....#vv.
  `,
  `
  .++..++..
  .vvvvvvv.
  .++++++..
  ..++++...
  +......+.
  ++....++.
  +++..+++.
  +......+.
  `,
  `
  .........
  ..#...#..
  ..#####..
  ...>>....
  .........
  .#.....#.
  .##...##.
  `,
  `
  .........
  ...++....
  ....v....
  .........
  .........
  .........
  .+....+..
  `,
]);

// The Start of Spring's sixth board: spring cleaning, a window thrown open,
// the curtain rod across its top, its frame raised round its panes, open
// to the sky, the frame's corners raised again; its curtains down either
// side, gathered at the top and blowing out toward the hem, their folds
// raised; and its sill, raised, under it, with a window box on it and a
// flower in the box (spring.js has its parts, for its look). Every tile is
// on a whole row, so that the board's rows are plain to see, for the clean
// sweep. 124 tiles on three layers, nine across and ten down.
export const WINDOW = parseLayout('Window', [
  `
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  ##.###.##
  ###...###
  `,
  `
  .........
  ..>>>>...
  >.#...#>.
  >.#...#>.
  >.#...#>.
  >.#...#>.
  >.>>>>.>.
  .>>>>>>..
  >...#..>.
  `,
  `
  .........
  ..#...#..
  .........
  .........
  .........
  .........
  ..#...#..
  `,
]);

// The Start of Spring's seventh board: day and night, the sun and the moon
// in balance on a pair of scales at the equinox: the beam across the top,
// raised at its ends and highest over the post; the post down the middle
// to a stepped base; the pans hanging level, raised; the sun in the left
// pan, a disc raised to a dome, its rays at its corners; and the moon in
// the right, a crescent raised along its back, stars at its corners. The
// left half is day and the right half night, 57 tiles each, day and night
// equal, and the post, 18 tiles, neither (spring.js has its parts, for its
// look). 132 tiles on four layers, nine across and ten down.
export const SCALES = parseLayout('Scales', [
  `
  #########
  #########
  #####.###
  #####..##
  #####.###
  #########
  #########
  >>>.#>>>.
  ...###...
  ..#####..
  `,
  `
  >>>>>>>>.
  ....v.++.
  +++...++.
  +++.v.++.
  ......++.
  ....v....
  >>>..>>>.
  ....v....
  .........
  ..>>>>...
  `,
  `
  .>.>>.>..
  .........
  ......>>.
  .##....>.
  .>....>>.
  ....#....
  .##...##.
  ....#....
  .........
  ....#....
  `,
  `
  ....#....
  .........
  .........
  .+.....>.
  `,
]);

// The Start of Spring's eighth board: out like a lamb, a lamb in the new
// grass, facing left: her head, an ear raised on it, her woolly body piled
// high, five layers over it, her legs, and the meadow under her, two rows
// across the board, daisies in it (spring.js has her parts, for her look).
// The full set of 144 tiles on six layers, nine across and ten down.
export const LAMB = parseLayout('Lamb', [
  `
  .#.......
  ########.
  >>>>>>>>.
  #########
  >.#######
  ..>>>>>>.
  ...#####.
  ..>.#>.#.
  #########
  #########
  `,
  `
  ++.......
  +..++++..
  +.++++++.
  ..++++++.
  ..++++++.
  ...++++..
  .........
  .........
  +.+..+.+.
  ...>.....
  `,
  `
  .........
  .........
  ...#####.
  ...#####.
  ...#####.
  ...#####.
  `,
  `
  .........
  .........
  ...++++..
  ...++++..
  ...++++..
  `,
  `
  .........
  .........
  .....#...
  ....###..
  ....###..
  .....#...
  `,
  `
  .........
  .........
  .........
  ....++...
  `,
]);

// The Summer Beach Season's first board: a pail and spade, a sand pail, its
// handle up in an arc over it, its rim and a band round it raised, and a
// starfish on the band, and beside it its spade, its grip at the top of its
// handle and its blade sunk in the sand, with shells along the sand at the
// foot (summer.js has their parts, for their look). 84 tiles on three
// layers, nine across and ten down.
export const SANDPAIL = parseLayout('Sand pail', [
  `
  ..###..##
  >....>.>.
  #######>.
  >>>>>>.>.
  >>>>>>.>.
  .#####.>.
  .#####.>.
  .>>>>..##
  #########
  #########
  `,
  `
  .........
  .........
  #######..
  .........
  >>>>>>...
  .........
  .........
  .........
  .........
  .#..#..#.
  `,
  `
  .........
  .........
  .........
  .........
  ..>>.....
  `,
]);

// The Summer Beach Season's second board: the sandcastle, two towers and a
// keep between them, each with a flag flying over it and its top raised,
// the battlements along the wall below them, and the wall, the gateway
// through its foot under the gate's lintel, over the moat and the beach
// (summer.js has their parts, for their look). Every tile lies on a whole
// row, for the tide to cover row by row. 92 tiles on two layers, nine
// across and ten down.
export const SANDCASTLE = parseLayout('Sandcastle', [
  `
  .#..#..#.
  ##.###.##
  ##.###.##
  ##.###.##
  #.#.#.#.#
  #########
  #########
  ###...###
  #########
  #########
  `,
  `
  .........
  ##.###.##
  ##.###.##
  ##.###.##
  `,
]);

// The Summer Beach Season's third board: footprints in the sand, the beach
// from the dunes at the top down to the sea at the foot, the wet sand at
// the water's edge, and two lines of footprints winding up it from the
// water, a foot to a row, each raised on the sand (summer.js has their
// parts, for their look). Every tile lies on a whole row, for the sand crab
// to scuttle along. 100 tiles on two layers, nine across and ten down.
export const FOOTPRINTS = parseLayout('Footprints', [
  `
  .#######.
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  .#######.
  `,
  `
  .........
  .........
  ..#...#..
  ...#.#...
  ..#...#..
  .#.....#.
  ..#...#..
  .#.....#.
  ..#...#..
  `,
]);

// The Summer Beach Season's fourth board: sailing, a sailboat, the pennant
// flying at its masthead, the mast, the mainsail to its left and the jib
// to its right, each full of wind, billowing where it's raised, the deck
// raised over the hull, the hull's middle raised higher, and the sea under
// it, the waves along the foot (summer.js has their parts, for their
// look). Every tile lies on a whole row; the waves roll in over the
// bottom one. 108 tiles on three layers, nine across and ten down.
export const SAILBOAT = parseLayout('Sailboat', [
  `
  ....#....
  ...##....
  ..###.#..
  .####.##.
  #####.###
  #########
  #########
  .#######.
  #########
  #########
  `,
  `
  .........
  ...#.....
  ..##..#..
  .###..#..
  ####..##.
  .###..##.
  #########
  .#######.
  `,
  `
  .........
  .........
  ...#.....
  ..##.....
  ..##..#..
  .........
  .........
  ...###...
  `,
]);

// The Summer Beach Season's fifth board: an ice cream, three scoops high,
// strawberry, vanilla and chocolate from the top down, each raised to a
// dome, the chocolate the widest and highest; the cone below them, its rim
// raised, narrowing to its tip, the chocolate dripping down its sides; and
// the cherry on top, a tile on its own over the top scoop (summer.js has
// their parts, for their look). 116 tiles on four layers, nine across and
// eleven down.
export const ICECREAM = parseLayout('Ice cream', [
  `
  ....#....
  ...###...
  ..#####..
  .#######.
  .#######.
  #########
  #########
  .#######.
  .#######.
  ..#####..
  ...###...
  `,
  `
  .........
  .........
  ...###...
  ..#####..
  ..#####..
  .#######.
  .#######.
  ...###...
  `,
  `
  .........
  .........
  ....#....
  ...###...
  ...###...
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ...###...
  ...###...
  `,
]);

// The Summer Beach Season's sixth board: a beach ball, bouncing on the
// sand, two layers thick, its panels blue, yellow and green with white
// between them round the white cap on top, the cap four tiles raised over
// the ball's middle; and under it, clear of it as it bounces, two rows of
// sand with the ball's shadow on them (summer.js has their parts, for
// their look). The upper layer covers the ends of the rows under it, so
// that few tiles are free at once, out in the sun. 124 tiles on three
// layers, nine across and ten down.
export const BEACHBALL = parseLayout('Beach ball', [
  `
  ..#####..
  .#######.
  #########
  #########
  #########
  .#######.
  ..#####..
  .........
  #########
  #########
  `,
  `
  ..#####..
  .#######.
  #########
  #########
  #########
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  ...++....
  ...++....
  `,
]);

// The Summer Beach Season's seventh board: the lighthouse on the rocks, its
// roof at the top, the lamp raised in its lantern room, the gallery round
// that, and below it the tower in bands of red and white, wider at its
// foot, its door there, four layers thick; under it the rocks, and the sea
// about them (summer.js has their parts, for their look). In the tower the
// stairs run up and down: a tile there is free when there's no tile above
// it or none below it on its layer, nothing lying on it (stairs.js). 132
// tiles on four layers, nine across and eleven down.
export const LIGHTHOUSE = withStairs(
  parseLayout('Lighthouse', [
    `
    ....#....
    ...###...
    ..#####..
    ...###...
    ...###...
    ...###...
    ..#####..
    ..#####..
    .#######.
    #########
    #########
    `,
    `
    .........
    ...###...
    ..#####..
    ...###...
    ...###...
    ...###...
    ..#####..
    ..#####..
    .#######.
    .#######.
    `,
    `
    .........
    ....#....
    .........
    ...###...
    ...###...
    ...###...
    ..#####..
    ..#####..
    ...###...
    `,
    `
    .........
    .........
    .........
    ...###...
    ...###...
    ...###...
    ...###...
    ...###...
    `,
  ]),
  (L, i) => L.y[i] >= 6 && L.y[i] <= 14, // the tower, between the gallery and the rocks
);

// The Summer Beach Season's last board: the sunset, the sun sinking into
// the sea, a half-disc on the horizon, domed, highest where it meets the
// water; its beams standing out round it in the sky, straight up, either
// way aslant and either side; and the sea below, two layers deep, the
// sun's reflection raised on it, narrowing away down the water (summer.js
// has their parts, for their look). The full set of 144 tiles on four
// layers, nine across and eleven down.
export const SUNSET = parseLayout('Sunset', [
  `
  ....#....
  .#..#..#.
  ..#...#..
  #..###..#
  ..#####..
  .#######.
  #########
  #########
  #########
  #########
  #########
  `,
  `
  .........
  ....#....
  .........
  ...###...
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  `,
  `
  .........
  .........
  .........
  ....#....
  ...###...
  ..#####..
  ..#####..
  ...###...
  ...###...
  ....#....
  ....#....
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ...###...
  `,
]);

// Independence Day's first board: the fife and drum at the head of the
// parade, the drummer's sticks crossed over his drum; the drum, its red
// hoops top and bottom, its blue shell laced round with its rope, the gold
// eagle painted on its middle raised; and the fife lying in front of it
// (independence.js has their parts, for their look). Christmas's drummers
// have DRUM, so this is FIFEDRUM. 84 tiles on three layers, nine across
// and eleven down.
export const FIFEDRUM = parseLayout('Fife and drum', [
  `
  ..#...#..
  ...#.#...
  ....#....
  .#######.
  #########
  #########
  #########
  #########
  .#######.
  .........
  .#######.
  `,
  `
  .........
  .........
  .........
  .........
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ....#....
  ....#....
  `,
]);

// Independence Day's second board: the flag, Old Glory flying from its
// pole, the gold ball at the pole's top and its stand at its foot; the
// canton raised at the flag's top left, nearest the pole, the stars raised
// on it; and seven stripes, red and white by turns, for its thirteen
// (independence.js has their parts, for their look). 92 tiles on three
// layers, nine across and eleven down.
export const FLAG = parseLayout('Flag', [
  `
  #........
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #........
  #........
  ####.....
  `,
  `
  .........
  .####....
  .####....
  .####....
  .####....
  .........
  .........
  .........
  .........
  .........
  .##......
  `,
  `
  .........
  .........
  ..##.....
  ..##.....
  .........
  `,
]);

// Independence Day's third board: the marching band, its big bass drum
// marching by, its head to the crowd: the drummer's tall shako over it;
// the drum's red hoop round its white head, and the blue star raised on
// it; and the drummer's legs under it, in the band's trousers, white
// spats and black shoes, left, right. Every row has an even number of
// tiles, so that none lies on the board's middle: each is on its left
// side or its right, 50 a side, for left, right (march.js), and so the
// board is eight across (independence.js has its parts, for its look).
// 100 tiles on four layers, eight across and eleven down.
export const BAND = parseLayout('Marching band', [
  `
  ...##...
  ..####..
  .######.
  ########
  ########
  .######.
  ..####..
  ..#..#..
  ..#..#..
  ..#..#..
  .##..##.
  `,
  `
  ...##...
  ...##...
  ..####..
  .######.
  .######.
  ..####..
  ...##...
  ..#..#..
  ..#..#..
  `,
  `
  ...##...
  ........
  ...##...
  .######.
  ..####..
  ..#..#..
  `,
  `
  ........
  ........
  ........
  ..####..
  ...##...
  `,
]);

// Independence Day's fourth board: the Liberty Bell on its float, the bell
// that rang for the Declaration of Independence: its wooden yoke across the
// top, the crown and its iron straps under it; the bell widening from its
// shoulder, the inscription band round it, to its lip, flared, its face
// raised; and below it, hanging clear, the float's deck hung with red,
// white and blue bunting (independence.js has its parts, for its look).
// Its crack climbs from the lip to the crown (crack.js). 108 tiles on two
// layers, nine across and eleven down.
export const BELL = parseLayout('Liberty Bell', [
  `
  #########
  ...###...
  ..#####..
  ..#####..
  .#######.
  .#######.
  .#######.
  #########
  #########
  .........
  #########
  `,
  `
  ....#....
  .........
  ...###...
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  .#######.
  .#######.
  `,
]);

// Independence Day's fifth board: the fire engine rolling along, facing
// right, its cab at the front, the light bar on its roof, its windows, the
// gold stripe along its side and its bell on the front bumper; its body
// behind, the compartments raised, and the turntable at the back; its
// wheels, raised; and its aerial ladder up, from the turntable
// over the cab, its rungs raised (independence.js has its parts, for its
// look). It rolls in from the left, cab first, a column at a time
// (rolling.js). 116 tiles on three layers, nine across and eleven down.
export const ENGINE = parseLayout('Fire engine', [
  `
  .....###.
  ....###..
  ...###...
  ..###....
  .###.....
  ###...###
  #########
  #########
  #########
  #########
  .##...##.
  `,
  `
  ......#..
  .....#...
  ....#....
  ...#.....
  ..#......
  .#....###
  ######.##
  ######.##
  ######.##
  ........#
  .##...##.
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ......###
  ######...
  .........
  ######.##
  .........
  .........
  `,
]);

// Independence Day's sixth board: Lady Liberty on her float, her torch
// raised high on the left, its flame raised over its gold cup and her
// hand; the crown's spikes round her head, her face under it, and her
// tablet held on the right, its corner raised; her robe falling in folds to
// her feet, the folds raised, and the broken chain either side of them;
// and the float's deck, hung with bunting (independence.js has her parts,
// for her look). A few of her tiles start in chains, each broken by a pair
// of its kind (chains.js). 124 tiles on three layers, nine across and
// eleven down.
export const LIBERTY = parseLayout('Lady Liberty', [
  `
  .#.......
  .#.#.#.#.
  .#.#####.
  .#..###..
  ..######.
  ..#######
  ..#######
  .########
  .#######.
  .#######.
  #########
  `,
  `
  .#.......
  .#...#...
  ....###..
  .....#...
  ...###...
  ..#####..
  ..######.
  .#######.
  .#######.
  ...###...
  ...###...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ...###...
  ...###.#.
  ..#####..
  ..#####..
  .........
  .........
  `,
]);

// Independence Day's seventh board: the big balloon, Uncle Sam's top hat,
// floating high over the parade: its top, flaring a little wider than the
// crown under it; the crown, tall, its red and white stripes running up it,
// rounded, raised to its middle, as a hat is; the band round its foot, its
// stars raised; and the brim, broad, raised in the middle. Below it the
// open air its ropes run down through, and the street at the foot of the
// board, four handlers standing in it, each over two of its tiles, holding
// a rope (independence.js has its parts, for its look; ropes.js, the
// ropes). 132 tiles on four layers, nine across and eleven down.
export const BALLOON = parseLayout('Big balloon', [
  `
  .#######.
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  #########
  .........
  #########
  `,
  `
  .........
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  .........
  >.>..>.>.
  `,
  `
  .........
  ...###...
  ...###...
  ...###...
  ...###...
  ...###...
  ...###...
  ...###...
  .........
  .........
  .........
  `,
  `
  .........
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  ....#....
  .........
  .........
  .........
  `,
]);

// Independence Day's last board: the fireworks over the town after dark.
// One great burst high in the sky, its core raised to its gold middle,
// its rays standing out round it, red straight out and blue aslant, their
// tips white, its lower rays falling short over the rooftops; the town
// under it, three houses side by side, their roofs apart, the church at
// the right with its steeple; and the river along the foot of the board,
// two layers deep, the burst's reflection raised on it (independence.js
// has their parts, for their look). The full set of 144 tiles on four
// layers, nine across and eleven down.
export const FIREWORKS = parseLayout('Fireworks', [
  `
  .#..#..#.
  ..#.#.#..
  ...###...
  .#######.
  ...###...
  ..#.#.#.#
  ##.###.##
  #########
  #########
  #########
  #########
  `,
  `
  ....#....
  ....#....
  ...###...
  .#######.
  ...###...
  ..#.#.#..
  .#..#...#
  #########
  #########
  #########
  #########
  `,
  `
  .........
  .........
  ....#....
  ..#####..
  ....#....
  .........
  .........
  ##.....##
  ##.....##
  ...###...
  ....#....
  `,
  `
  .........
  .........
  .........
  ....#....
  .........
  .........
  .........
  .........
  .........
  ....#....
  `,
]);

// Labor Day's first board: punching in, the time clock on the wall by the
// factory gate, its oak case rounded at its crown and its foot; its white
// dial raised on its head, in its brass bezel, and its black hands raised
// on that; the brass plate of its card slot across its case; and either
// side of it a rack of time cards, the cards standing in its pockets, the
// top one in each pulled up, ready to punch (labor.js has their parts, for
// their look). 84 tiles on three layers, nine across and eleven down.
export const TIMECLOCK = parseLayout('Time clock', [
  `
  ...###...
  ..#####..
  ..#####..
  ..#####..
  ..#####..
  #########
  #########
  #########
  #########
  #########
  ..#####..
  `,
  `
  .........
  ....#....
  ...###...
  ....#....
  .........
  #.......#
  .........
  ...###...
  `,
  `
  .........
  .........
  ....#....
  `,
]);

// Labor Day's second board: the builder's hard hat, seen from the front,
// its crown domed, rising in layers to the ridge raised down its middle,
// and its brim all round, raised across the front of the crown, its front
// edge curving under it (labor.js has their parts, for their look). Eight
// of its tiles carry a hazard sign, each free only when both its sides
// are open, as well as nothing lying on it (hazards.js): no two in a row,
// four either side of the ridge, two of them at the ends of the crown's
// rows, two on its raised rows, two at its top and two on the brim. 92
// tiles on four layers, nine across and seven down.
const HAZARDS = ['7,0,1', '13,2,0', '2,4,0', '12,4,1', '4,8,1', '14,8,0', '6,10,1', '10,12,0'];
export const HARDHAT = withHazards(
  parseLayout('Hard hat', [
    `
    ..>>>>...
    .>>>>>>..
    .#######.
    .#######.
    .#######.
    #########
    .#######.
    `,
    `
    ...>>....
    ..>>>>...
    ..#####..
    ..#####..
    ..#####..
    #########
    .........
    `,
    `
    .........
    ...>>....
    ...###...
    ...###...
    ...###...
    `,
    `
    .........
    ....#....
    ....#....
    ....#....
    ....#....
    `,
  ]),
  (L, i) => HAZARDS.includes(`${L.x[i]},${L.y[i]},${L.z[i]}`), // by where each is, in half tiles: across, down, and its layer
);

// Labor Day's third board: the carpenter's claw hammer, lying on its side,
// its steel head across the top, the striking face at its left and the
// claw curving back and down at its right, raised round the eye where the
// handle goes in; and its hickory handle, two tiles wide, down the board
// to the rubber grip, raised along its end, and the cap at its foot
// (labor.js has their parts, for their look). Nails stand up from eight of
// its tiles, chosen afresh with each deal, each at the end of its row
// (nails.js): the handle's rows, a pair of tiles each, both free from the
// start, have the nails that most need minding. 98 tiles on three layers,
// nine across and thirteen down.
export const HAMMER = parseLayout('Hammer', [
  `
  ########.
  #########
  ##.>>...#
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ..>>>>...
  ..>>>>...
  ..>>>>...
  ....#....
  `,
  `
  .######..
  .#######.
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ...>>....
  ..>>>>...
  ..>>>>...
  ..>>>>...
  `,
  `
  ..>>>>...
  ..>>>>...
  .........
  .........
  .........
  .........
  .........
  .........
  .........
  .........
  ...>>....
  ...>>....
  `,
]);

// Labor Day's fourth board: the worker's lunch pail, seen from the front,
// in its green, its handle over it, the rubber grip on its wire; its lid
// domed, rising in layers to its crown, catching the noon sun, the thermos
// clipped inside it out of sight, and the lid's edge where it shuts, its
// two latches raised on it; and the box below, its front raised in a panel
// (labor.js has their parts, for their look). Its rows are for making
// sandwiches, a pair taken from either side of one tile (sandwich.js): the
// grip's three and the crown's, from the start, and the rest as they're
// cleared down to three. 104 tiles on three layers, nine across and nine
// down.
export const LUNCHPAIL = parseLayout('Lunch pail', [
  `
  ...###...
  ..>..>...
  .#######.
  #########
  #########
  #########
  #########
  #########
  #########
  `,
  `
  .........
  .........
  ..#####..
  .#######.
  .#.....#.
  .#######.
  .#######.
  .#######.
  .........
  `,
  `
  .........
  .........
  ...vvv...
  `,
]);

// Labor Day's fifth board: the farmer's tractor out in the field, seen from
// the side, facing right: its exhaust stack rising from the hood, the
// steering wheel, and the seat with its back; the fender arching over the
// big back wheel, the hood running forward to the grille, the engine under
// it over the small front wheel, the frame between the wheels, and the
// plowed field below. The wheels stand out from the tractor, their tires
// raised, the rims raised on the tires and the hubs on the rims (labor.js
// has their parts, for their look). Every tile lies on a whole row, so that
// the rows the furrows run along are plain to see (furrows.js). 118 tiles
// on four layers, nine across and eleven down.
export const TRACTOR = parseLayout('Tractor', [
  `
  .......#.
  .......#.
  .#.#...#.
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  `,
  `
  .........
  .........
  .........
  .........
  .........
  >>>>.....
  #####....
  #####.>>.
  #####.###
  >>>>..>>.
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  .###.....
  .###.....
  .###...#.
  `,
  `
  .........
  .........
  .........
  .........
  .........
  .........
  .........
  ..#......
  `,
]);

// Labor Day's sixth board: the factory's gears, a small brass gear above a
// big steel one, their teeth meshing in the row between them, the small
// one's on its odd columns and the big one's on its even. Each gear stands
// out from the wall on its plate: the small one's rim raised over its
// plate, its teeth round the edge, those at its sides half a row down, and
// its hub raised on the rim; the big one's rim raised round its spokes,
// its teeth round the edge, and its hub raised on the spokes (labor.js has
// their parts, for their look, and gears.js turns their rims). 128 tiles
// on three layers, nine across and twelve down.
export const GEARS = parseLayout('Gears', [
  `
  ...#.#...
  .v#####v.
  ..#####..
  ..#####..
  ..#####..
  .#######.
  #########
  .#######.
  #########
  .#######.
  ..#####..
  ..#.#.#..
  `,
  `
  .........
  ..#####..
  ..#####..
  .........
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  .#######.
  ..#####..
  .........
  `,
  `
  .........
  ....v....
  .........
  .........
  .........
  .........
  .........
  ....#....
  .........
  `,
]);

// Labor Day's seventh board: the railroad's steam locomotive, side on and
// facing right, on the rails. A plume of steam rises from its smokestack
// and drifts back over the cab; the cab, its roof and its lit window, the
// boiler from it to the smokebox at the front, the headlamp on that, and
// the domes and the stack along its top; its frame, the two big drivers
// under the boiler, their hubs raised on them, the leading wheel and the
// cowcatcher at the front; and behind it the tender, the coal heaped on it
// in layers, over its two wheels. The cab, the boiler, the smokebox and
// the cowcatcher stand out from the frame (labor.js has their parts, for
// their look, and steam.js the coal). 132 tiles on four layers, nine
// across and twelve down.
export const LOCOMOTIVE = parseLayout('Locomotive', [
  `
  ....###..
  ...#####.
  ...##..#.
  ...##..#.
  ##.######
  #########
  #########
  #########
  #########
  #######.#
  #.#######
  #########
  `,
  `
  .........
  ....###..
  ...##..#.
  .......#.
  vvv..####
  vvv######
  ...######
  ...######
  ........#
  ...+.+..#
  ........#
  .........
  `,
  `
  .........
  ....##...
  .........
  .........
  .........
  ###......
  .....###.
  `,
  `
  .........
  .........
  .........
  .........
  .v.......
  `,
]);

// Labor Day's last board: quitting time, the factory at the end of the
// day. Its tall brick chimney stands at the left, sooty smoke drifting
// from its top, its cap raised; its sawtooth roof has two broad teeth,
// each rising in half steps from the cornice to its peak, the glass under
// the peak; the steam whistle stands on the first peak, in the middle of
// the board, its steam going up. Below the cornice, the clock raised on
// it, the brick front: two floors of tall windows between its piers, the
// piers standing out, a band across between the floors, the arch over
// the gate raised in it and the factory's sign raised on that; the gate
// between the lower windows; and along the foot of the board the yard's
// iron fence, open at the gate, a lamp on each of its posts (labor.js has
// their parts, for their look). The full set of 144 tiles on three
// layers, nine across and twelve down.
export const FACTORY = parseLayout('Factory', [
  `
  ###.#....
  ##..#....
  #...#....
  #..v#..v#
  #v#v#v#v#
  #.#.#.#.#
  #########
  #########
  #########
  #########
  #########
  #########
  `,
  `
  ##..#....
  #...#....
  #...#....
  #..v#..v#
  #........
  #########
  #.#.#.#.#
  #.#.#.#.#
  #########
  #.#...#.#
  #.#...#.#
  ###...###
  `,
  `
  #........
  .........
  .........
  .........
  .........
  ....#....
  .........
  .........
  ...###...
  .........
  .........
  ..#...#..
  `,
]);

// The Start of Fall's first board: back to school, the school bus pulling
// up for the first day of school, seen from the front. Across its roof
// its lights, red at the corners and amber inside them, and the sign
// between them; its windshield, two panes either side of its post; the
// mirrors out on their arms either side of it; the stop arm swung out at
// its side, the driver's; its hood raised over the front, the grille
// raised on that and the headlights either side of it; and the bumper
// raised across its foot, over its tires (fall.js has their parts, for
// their look). 84 tiles on three layers, nine across and nine down.
export const SCHOOLBUS = parseLayout('School bus', [
  `
  .#######.
  .#######.
  #########
  .#######.
  .########
  .#######.
  .#######.
  .#######.
  .##...##.
  `,
  `
  .........
  .........
  .........
  .........
  ...###...
  ..#####..
  ...###...
  .#######.
  `,
  `
  .........
  .........
  .........
  .........
  ....#....
  ....#....
  ....#....
  `,
]);

// The Start of Fall's second board: apple picking, an apple hanging from
// its branch in the orchard, ripe for picking. The branch along the top,
// the stem hanging from its end into the dip between the apple's
// shoulders, a leaf out beside the stem and another raised on it; the
// apple round below, nine across at its widest and narrowing to its foot,
// its skin raised in a dome over the middle and its top on that (fall.js
// has their parts, for their look). 92 tiles on three layers, nine across
// and ten down.
export const APPLE = parseLayout('Apple', [
  `
  #####....
  ....###..
  .###.###.
  #########
  #########
  #########
  #########
  #########
  .#######.
  ..#####..
  `,
  `
  .........
  .....>...
  .........
  .........
  .++++++..
  .++++++..
  ..++++...
  `,
  `
  .........
  .........
  .........
  .........
  .........
  ..>>>>...
  `,
]);

// The Start of Fall's third board: the county fair, its Ferris wheel. Its
// eight cars hang round the wheel's rim, each on its own, a half tile out
// from the rim or a row from the next, so that nothing lies on a car or
// sits beside it and a car lies on nothing: the top car over the rim, the
// side cars out level with the hub, the bottom one over the platform, and
// one at each corner between. The wheel's lattice, two layers deep, the rim
// raised round its edge, the spokes raised across it from the hub to the
// rim, and the hub raised in the middle, its cap on that; under the wheel
// its two legs, splayed to the ground, the platform under the bottom car,
// its deck raised, and the fairground along the foot (fall.js has their
// parts, for their look). 98 tiles on four layers, nine across and nine
// down.
export const FAIR = parseLayout('Fair', [
  `
  ....#....
  .#>>>>.#.
  .>>>>>>..
  #>>>>>>.#
  .>>>>>>..
  .#>>>>.#.
  ..#.#.#..
  .#.###.#.
  #########
  `,
  `
  .........
  ..>>>>...
  .>>>>>>..
  .>>>>>>..
  .>>>>>>..
  ..>>>>...
  .........
  ...>>....
  `,
  `
  .........
  ..>>>>...
  .>..#.>..
  .>>.#>>..
  .>..#.>..
  ..>>>>...
  `,
  `
  .........
  .........
  .........
  ....#....
  `,
]);

// The Start of Fall's fourth board: the corn maze, seen from above, cut
// through a field of tall corn inside its fence. Its paths run between the
// rows of corn, one tile wide, the corn raised beside them, and through
// the gaps between the rows; the gate in the fence at the foot, the way in
// between stacked hay bales, and the middle, where the way ends, in a
// clearing of its own. From the gate the way runs right along the bottom
// path, up the right-hand side and left along the second path from the
// top, to the middle under it; every other turning is a dead end (fall.js
// has the way, and the parts, for their look). 108 tiles on two layers,
// nine across and ten down.
export const MAZE = parseLayout('Maze', [
  `
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  ####.####
  `,
  `
  .........
  .........
  .#.#####.
  .........
  .###.##..
  ....#....
  ..#####..
  .........
  .........
  ...#.#...
  `,
]);

// The Start of Fall's fifth board: the scarecrow on his post in the
// cornfield, his arms out, eight tiles across and nine down, for tiles big
// enough to read on a phone. His straw hat on top, raised, its crown raised
// again across it and the red band round it, the brim out wide either side;
// his head under it, a sack, raised, its face raised on it; his arms out
// along the post's crossbar, his sleeves raised over it and the straw of
// his hands raised at either end; his shirt, a patch raised on it, and his
// trousers raised over the corn, the straw of his feet under them either
// side of his post, raised from between his feet down to the ground. His
// hat, his head and his body are three tiles wide down the middle, half a
// tile in, so that half a tile of the corn below shows between him and the
// tall corn raised either side of him, two tiles wide, its tassels along
// the top under his arms, and three wide at the ground, over the corn and
// the ground at its foot (fall.js has their parts, for their look). 116
// tiles on three layers, eight across and nine down.
export const SCARECROW = parseLayout('Scarecrow', [
  `
  ..>>>...
  >>>>>>>.
  ..>>>...
  ########
  ########
  ########
  ########
  ########
  ########
  `,
  `
  ..>>>...
  ..>>>...
  ..>>>...
  ########
  ##>>>.##
  ##>>>.##
  ##>>>.##
  ##>>>.##
  ###>.###
  `,
  `
  ...+....
  ........
  ...>....
  ........
  ...+....
  `,
]);

// The Start of Fall's sixth board: flying south, the geese in their V high
// over the fields, seen from the ground as they fly away south, eight tiles
// across and nine down, for tiles big enough to read on a phone. The lead
// goose is lowest, at the V's point over the middle of the horizon, and
// three more fly back along each arm, a row higher and a tile further out
// each, toward the top corners of the sky; the rows they fly in sit half a
// tile over, so that the V is centred. Each goose is three tiles high, its
// wings in the sky and its body and head raised on them; the sky is blue
// behind them, a whole row of it over the last two, and a low cloud lies
// either side under the arms, raised, a puff raised again on each. Along
// the horizon, a woodlot in its fall colours raised on the far hills, its
// nearer trees raised again, and the farm at the right, its silo raised
// from the horizon to the fields, its cap on that, and its barn beside it,
// its roof and its door raised on it; the fields nearer, green, then
// plowed, and nearest the stubble, raised, four hay bales raised on it
// (fall.js has the geese's places in the V, and their parts, for their
// look). 124 tiles on three layers, eight across and nine down.
export const GEESE = parseLayout('Geese', [
  `
  ########
  >>>>>>>.
  >>>>>>>.
  >>>>>>>.
  >>>>>>>.
  ########
  ########
  ########
  ########
  `,
  `
  ........
  >.....>.
  .>...>..
  >.>.>.>.
  >>.>.>>.
  ####...#
  ....####
  ....####
  ########
  `,
  `
  ........
  >.....>.
  .>...>..
  ..>.>...
  >..>..>.
  ####...#
  ....###.
  .....#..
  .#.#.##.
  `,
]);

// The Start of Fall's seventh board: the harvest moon, full and low,
// rising over the barn on a September night, the moon raised over the
// night sky, its lower edge behind the barn's roof, raised on it; the barn
// below, the lower slopes of its roof raised over its gable, its hayloft
// door and its big doors raised on its walls; the fields either side of it
// under the far hills, a corn shock raised in each, and the pumpkin patch
// in front, three pumpkins raised on it, over the lane at the foot (fall.js
// has its parts, for its look). 132 tiles on three layers, nine across and
// eleven down.
export const MOON = parseLayout('Harvest moon', [
  `
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  #########
  `,
  `
  .........
  ...###...
  ..#####..
  ..#####..
  ...###...
  ..#####..
  ....#....
  #.......#
  ...###...
  .#..#..#.
  .........
  `,
  `
  .........
  .........
  .........
  .........
  ...###...
  `,
]);

// The Start of Fall's last board: a maple in its full crown, on its trunk,
// the crown's leaves piled up to its top on four layers, its trunk raised
// from its roots up into the crown, and the grass along the foot (fall.js
// has its parts, for its look). The full set of 144 tiles on four layers,
// nine across and eleven down.
export const MAPLE = parseLayout('Maple', [
  `
  ..#####..
  .#######.
  #########
  #########
  #########
  #########
  .#######.
  ..#####..
  ....#....
  ...###...
  #########
  `,
  `
  .........
  ..#####..
  .#######.
  .#######.
  .#######.
  .#######.
  ..#####..
  ....#....
  ....#....
  ....#....
  `,
  `
  .........
  .........
  ..#####..
  .#######.
  .#######.
  ..#####..
  `,
  `
  .........
  .........
  .........
  ...###...
  ...###...
  `,
]);
