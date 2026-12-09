import { INK, PAPER, DARK, PIPS, STICKS, style, n } from './draw.js';

// The Start of Fall's set of faces: the same 43 as Halloween's, which match
// just as those do, drawn as September's. The eyes are hay bales, rolled
// round and seen end on, each its spiral, the middle one of the five and
// the nine still green, fresh cut, and the one a great bale in the stubble
// of its field; the bones pencils, yellow and sharpened, their erasers at
// the top, the one a pencil writing; and the graves slates, each with its
// number chalked on it. The four monsters, which stand for the winds, are
// four of fall's creatures: a squirrel with an acorn, a Canada goose, a
// crow and a deer. The jack-o'-lantern, the witch's brew and the ghost,
// where a set's red, green and white dragons stand, are a red barn, a
// school crossing sign in its yellow-green and the harvest moon, full and
// pale. The poison garden is September's roadside flowers, goldenrod, a
// black-eyed Susan, Queen Anne's lace and chicory, and the moons are the
// fair's treats, cotton candy, a corn dog, a funnel cake and a bag of
// kettle corn, any two of which match, as any two flowers and any two moons
// do; and the lost soul is still green, a leaf that hasn't turned, holding
// on to summer, the one leaf in the set. Drawn as faces.js draws
// Halloween's, on a tile 60 by 80, whole: faces.js shrinks a drawing to
// make room for its index.

const NUMBERS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const SUITS = { eyes: 'Hay Bales', bones: 'Pencils', graves: 'Slates' };

// Each face's name, by its key in tiles.js, and the kinds' that have more
// than one face.
const names = {
  vampire: 'Squirrel',
  werewolf: 'Canada goose',
  mummy: 'Crow',
  zombie: 'Deer',
  lantern: 'Red barn',
  brew: 'School crossing sign',
  ghost: 'Harvest moon',
  nightshade: 'Goldenrod',
  foxglove: 'Black-eyed Susan',
  hemlock: "Queen Anne's lace",
  wolfsbane: 'Chicory',
  'new-moon': 'Cotton candy',
  'waxing-moon': 'Corn dog',
  'full-moon': 'Funnel cake',
  'waning-moon': 'Kettle corn',
  'lost-soul': 'Still green',
};
for (const [suit, title] of Object.entries(SUITS)) NUMBERS.forEach((number, k) => (names[`${suit}-${k + 1}`] = `${number} of ${title}`));
const kinds = { flower: 'Roadside flower', moon: 'Fair treat' };

function draw(f) {
  if (f.group === 'eyes') return f.index === '1' ? greatBale() : PIPS[f.index].map((p) => bale(...p)).join('');
  if (f.group === 'bones') return f.index === '1' ? writing() : STICKS[f.index].map((s) => pencil(...s)).join('');
  if (f.group === 'graves') return slate(f.index);
  return ART[f.key]();
}

export const FALL_FACES = { draw, names, kinds };

const STRAW = '#e6bf5c';
const DEEP_STRAW = '#a77b25';
const LIGHT_STRAW = '#f7e3a4';
const HAY = '#a9c85a';
const DEEP_HAY = '#5c8a2c';
const LIGHT_HAY = '#d8eb9e';
const STUBBLE = '#efd88e';
const PENCIL = '#f6c51d';
const DEEP_PENCIL = '#d39a0c';
const LIGHT_PENCIL = '#fde88e';
const ERASER = '#ee8ea2';
const FERRULE = '#c3c9d1';
const DEEP_FERRULE = '#7c848e';
const CEDAR = '#efcc96';
const GRAPHITE = '#3a3944';
const RULE = '#86aee0';
const MARGIN = '#e48a8a';
const SLATE = '#3d4653';
const LIGHT_SLATE = '#6a7686';
const CHALK = '#f3f1e7';
const WOOD = '#c18a4e';
const DEEP_WOOD = '#85572a';
const RED = '#b8322b';
const DEEP_RED = '#7f2019';
const ROOF = '#4d454c';
const SIGN = '#c6df1f';
const STEEL = '#a3acb6';
const MOON = '#f4eed6';
const MARE = '#d8cda8';
const GOLD = '#f2c11d';
const DEEP_GOLD = '#b8860b';
const SUSAN = '#f2ae1c';
const DEEP_SUSAN = '#c47d0b';
const CONE = '#4a2a16';
const CHICORY = '#7ea7ee';
const DEEP_CHICORY = '#3f6cc4';
const STEM = '#4f8a3a';
const DEEP_STEM = '#2f6427';
const PINK = '#f6a7c9';
const DEEP_PINK = '#dc6f9f';
const LIGHT_PINK = '#fcd8e8';
const BATTER = '#d8973c';
const DEEP_BATTER = '#a4631d';
const LIGHT_BATTER = '#f0c470';
const MUSTARD = '#f6d313';
const POPCORN = '#fff5d8';
const BUTTER = '#f3cf6a';
const STRIPE = '#d0372c';
const SQUIRREL = '#ad673a';
const DEEP_SQUIRREL = '#74401e';
const LIGHT_SQUIRREL = '#d89a68';
const BELLY = '#f2dcb6';
const ACORN = '#c8923c';
const CAP = '#7a5024';
const GOOSE = '#8c7c68';
const DEEP_GOOSE = '#5c4f40';
const BREAST = '#ddd3c3';
const WHITE = '#fbf8ef'; // a white that stays white by night, as PAPER doesn't on ink
const GLOSS = '#5a68a2';
const DEER = '#b67a49';
const DEEP_DEER = '#7a4d2a';
const PALE_DEER = '#f4e6cc';
const ANTLER = '#ead8b2';
const GREEN = '#5aa23f';
const DEEP_GREEN = '#2f6a26';
const LIGHT_GREEN = '#c4e6a0';

// A point t of the way along a cubic Bézier from a to d, b and c its handles.
const along = (a, b, c, d, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
};

// A shape outlined once, round all its parts together: each part drawn in
// ink a little larger, then in its colour.
const welded = (parts, fill, width = 2.8) => parts.map((d) => `<path d="${d}" ${style(INK, INK, width)}/>`).join('') + parts.map((d) => `<path d="${d}" ${style(fill)}/>`).join('');

// A circle as a path, for welding.
const ring = (cx, cy, r) => `M${n(cx - r)} ${n(cy)} a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0 a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0 Z`;

// A field of stubble from its far edge at y down to the foot of the tile,
// its edge drawn and its foot left open, as ground running on.
const field = (y) =>
  `<path d="M2 ${y} C16 ${n(y - 2.6)} 44 ${n(y - 2.6)} 58 ${y} V77.6 C46 79.4 14 79.4 2 77.6 Z" ${style(STUBBLE)}/>` +
  `<path d="M2 ${y} C16 ${n(y - 2.6)} 44 ${n(y - 2.6)} 58 ${y}" ${style('none', INK, 1.1)}/>`;

// ------------------------------------------------------------- hay bales

// A spiral wound out from (cx, cy) to R, turns times round, as a bale's
// hay is rolled.
function spiral(cx, cy, R, turns) {
  const steps = Math.ceil(turns * 24);
  const points = [];
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const a = t * turns * 2 * Math.PI - Math.PI / 2;
    points.push(`${n(cx + R * t * Math.cos(a))} ${n(cy + R * t * Math.sin(a))}`);
  }
  return `M${points.join(' L')}`;
}

// A round bale of hay where a pip stands, seen end on: straw gold, its hay
// rolled up in a spiral, a glint along its upper left rim and a few loose
// wisps at its edge; the middle one of the five and the nine still green,
// fresh cut, as a dots tile's middle dot is red.
function bale(cx, cy, r, fresh = false, turns = 2.4) {
  const [fill, deep, light] = fresh ? [HAY, DEEP_HAY, LIGHT_HAY] : [STRAW, DEEP_STRAW, LIGHT_STRAW];
  const line = n(Math.min(1.6, Math.max(1, r / 7)));
  const at = (deg, R) => `${n(cx + R * Math.cos((deg * Math.PI) / 180))} ${n(cy + R * Math.sin((deg * Math.PI) / 180))}`;
  const wisps = [24, 132, 208, 300].map((deg) => `M${at(deg, r * 0.96)} L${at(deg + 7, r * 1.2)}`).join(' ');
  return (
    `<path d="${wisps}" ${style('none', deep, n(line * 0.7))}/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" ${style(fill, INK, line)}/>` +
    `<path d="${spiral(cx, cy, r * 0.8, turns)}" ${style('none', deep, n(Math.min(1.3, Math.max(0.7, r / 9))))}/>` +
    `<path d="M${at(196, r * 0.86)} A${n(r * 0.86)} ${n(r * 0.86)} 0 0 1 ${at(252, r * 0.86)}" ${style('none', light, n(line * 0.9), ';opacity:0.9')}/>`
  );
}

// The one of hay bales: a great round bale in the stubble of its field,
// rolled round, seen end on, its spiral to the front and its side going
// back, the twine round it, its shadow on the stubble.
function greatBale() {
  const [cx, cy, r] = [22, 41, 17];
  const stubble = [];
  [[64.4, 2.4, 4.6, 0.6], [69.4, 2.8, 5.2, 3], [74.4, 3.2, 5.8, 1.2]].forEach(([y, h, gap, off]) => {
    for (let x = 3 + off; x < 57; x += gap) stubble.push(`M${n(x)} ${y} l-0.5 ${-h}`);
  });
  const side = cx + 18;
  return (
    field(59.6) +
    `<path d="${stubble.join(' ')}" ${style('none', DEEP_STRAW, 1)}/>` +
    `<ellipse cx="33" cy="58.4" rx="22" ry="2.6" ${style(DARK, 'none', 0, ';opacity:0.25')}/>` +
    `<path d="M${cx} ${cy - r} H${side} A6.6 ${r} 0 0 1 ${side} ${cy + r} H${cx} Z" ${style(STRAW, INK, 1.4)}/>` +
    `<path d="M${cx + 8} ${cy - r + 0.5} A6.2 ${r - 0.5} 0 0 1 ${cx + 8} ${cy + r - 0.5} M${cx + 14} ${cy - r + 0.5} A6.2 ${r - 0.5} 0 0 1 ${cx + 14} ${cy + r - 0.5}" ${style('none', DEEP_STRAW, 1.1)}/>` +
    `<path d="M${cx + 3} ${cy - 10} h5 M${cx + 9} ${cy - 4} h4 M${cx + 2} ${cy + 5} h5 M${cx + 9} ${cy + 11} h4" ${style('none', DEEP_STRAW, 0.8, ';opacity:0.8')}/>` +
    bale(cx, cy, r, false, 3.4)
  );
}

// ---------------------------------------------------------------- pencils

// A pencil where a stick stands, [x, y, length, width]: its pink eraser at
// the top, in its ferrule, its yellow body, a facet lit and one shaded, and
// its sharpened cedar, the lead at its point.
function pencil(cx, cy, len, w) {
  const hw = Math.min(w * 0.48, len * 0.16);
  const top = cy - len / 2;
  const foot = cy + len / 2;
  const e = top + len * 0.13;
  const b = e + len * 0.1;
  const c = foot - len * 0.25;
  const lead = foot - len * 0.25 * 0.4;
  const line = n(Math.max(0.7, w / 8));
  const x = (k) => n(cx + hw * k);
  return (
    `<path d="M${x(-1)} ${n(e)} V${n(top + hw * 0.7)} Q${x(-1)} ${n(top)} ${n(cx)} ${n(top)} Q${x(1)} ${n(top)} ${x(1)} ${n(top + hw * 0.7)} V${n(e)} Z" ${style(ERASER, INK, line)}/>` +
    `<path d="M${x(-1)} ${n(c)} L${n(cx)} ${n(foot)} L${x(1)} ${n(c)} Z" ${style(CEDAR, INK, line)}/>` +
    `<path d="M${x(-0.4)} ${n(lead)} L${n(cx)} ${n(foot)} L${x(0.4)} ${n(lead)} Z" ${style(GRAPHITE, INK, n(line * 0.6))}/>` +
    `<path d="M${x(-1)} ${n(b)} H${x(1)} V${n(c)} H${x(-1)} Z" ${style(PENCIL, INK, line)}/>` +
    `<path d="M${x(-0.42)} ${n(b + line)} V${n(c - line)}" ${style('none', LIGHT_PENCIL, n(Math.max(0.6, hw * 0.34)))}/>` +
    `<path d="M${x(0.5)} ${n(b + line)} V${n(c - line)}" ${style('none', DEEP_PENCIL, n(Math.max(0.5, hw * 0.24)))}/>` +
    `<path d="M${x(-1)} ${n(e)} H${x(1)} V${n(b)} H${x(-1)} Z" ${style(FERRULE, INK, line)}/>` +
    `<path d="M${x(-1)} ${n((e + b) / 2)} H${x(1)}" ${style('none', DEEP_FERRULE, n(line * 0.7))}/>`
  );
}

// The one of pencils: a pencil writing on a ruled sheet, its point at the
// end of the word it has just written, fall.
function writing() {
  return (
    `<path d="M4 38 H56 V77 H4 Z" ${style(PAPER, INK, 1.2)}/>` +
    `<path d="M4 48 H56 M4 59 H56 M4 70 H56" ${style('none', RULE, 0.9)}/>` +
    `<path d="M11.4 38.6 V76.4" ${style('none', MARGIN, 0.9)}/>` +
    `<path d="M14.6 58.6 C15.8 56 16.6 52 17.4 50.2 C18 48.8 19.2 49.2 18.8 50.8 C18.2 53.6 16.6 58 16 61.4 C15.6 63.4 14.8 64 14.6 63 C14.4 61.8 16.4 59.4 18.6 58.4 C19.6 57.2 20.6 56.2 21.6 56.4 C20.2 56 18.8 57.6 19.2 58.8 C19.6 59.8 21.2 58.6 21.8 56.6 C21.6 58 21.6 59.2 22.6 58.8 C23.8 58 25 54 25.8 50.6 C26.2 49 25 48.8 24.6 50.6 C24 53.6 23.8 57.4 24.6 58.8 C25.2 59.6 26.2 58.8 27 57.6 C28 56 29 53 29.8 50.6 C30.2 49 29 48.8 28.6 50.6 C28 53.6 27.8 57.4 28.6 58.8 C29.2 59.6 30.6 58.6 31.6 57.6 C32.2 57.2 32.8 57.8 33.4 58.4" ${style('none', '#55545f', 1)}/>` +
    `<g transform="rotate(28 43.73 38.98)">${pencil(43.73, 38.98, 44, 10.5)}</g>`
  );
}

// ----------------------------------------------------------------- slates

// A slate where a grave stands: its wooden frame, mitred at the corners, a
// hole for its string, and its number chalked on it, underlined, a smudge
// where it was rubbed out before.
function slate(number) {
  return (
    `<path d="M11.4 14 H48.6 C50 14 51 15 51 16.4 V71.6 C51 73 50 74 48.6 74 H11.4 C10 74 9 73 9 71.6 V16.4 C9 15 10 14 11.4 14 Z" ${style(WOOD, INK, 1.3)}/>` +
    `<path d="M9.6 14.6 L14.4 19.4 M50.4 14.6 L45.6 19.4 M9.6 73.4 L14.4 68.6 M50.4 73.4 L45.6 68.6" ${style('none', DEEP_WOOD, 0.9)}/>` +
    `<path d="M14.4 19.4 H45.6 V68.6 H14.4 Z" ${style(SLATE, INK, 1)}/>` +
    `<circle cx="30" cy="16.7" r="1.1" ${style(DARK)}/>` +
    `<path d="M18.6 64.4 C24 61.6 31 62.6 40.4 60.4" ${style('none', LIGHT_SLATE, 2.6, ';opacity:0.55')}/>` +
    `<text x="30" y="52.4" text-anchor="middle" style="fill:${CHALK};font:700 29px 'Chalkboard SE',Chalkboard,'Comic Sans MS',system-ui,sans-serif">${number}</text>` +
    `<path d="M21 57.6 C26 56.8 33 56.8 39 57.4" ${style('none', CHALK, 1.3, ';opacity:0.9')}/>`
  );
}

// ------------------------------------------------------- everything else

const ART = {
  // A squirrel sitting up on his haunches, his bushy tail curling up his
  // back and over at its tip, an acorn held up in his paws to his mouth.
  vampire: () =>
    `<ellipse cx="31" cy="75" rx="21" ry="2.2" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<path d="M26 70 C13 71 5 62 6.4 50 C7.4 41 13.6 36 13.2 27.6 C12.8 20 9.4 16 11.6 11.2 C14 6 23.6 5.6 26.4 11.6 C27.8 14.8 26 18.4 22.4 17.4 C20.6 22.6 25 27 24.6 33.4 C24.2 41 18.4 45 18.6 53 C18.8 60 22.4 63.6 28 64 Z" ${style(SQUIRREL, INK, 1.3)}/>` +
    `<path d="M22.6 66.6 C14 65 10.6 58 11.6 50 C12.6 42.6 18.4 37.4 18.2 29.4 C18 23 15.4 19 16.4 14.6" ${style('none', LIGHT_SQUIRREL, 2.6, ';opacity:0.9')}/>` +
    `<path d="M7.6 56 l-2.6 0.8 M7.2 46 l-2.6 -0.4 M10.8 38.4 l-2.4 -1.4 M12.4 22 l-2.6 -0.8 M14 9.4 l-1.2 -2.2 M22.4 8.2 l1 -2.4" ${style('none', DEEP_SQUIRREL, 1)}/>` +
    `<path d="M24.4 72.6 C17.6 70.6 17.4 58.6 21.4 50.4 C25.4 42.4 31.4 38 37.6 38.4 C43.6 38.8 46 44 45.2 50.4 C44.2 58.4 40 66.4 35.6 70.4 C32.6 72.8 28.4 73.6 24.4 72.6 Z" ${style(SQUIRREL, INK, 1.3)}/>` +
    `<path d="M38.4 41.4 C42.6 43 43.2 49.6 41.4 56 C39.8 61.6 36.6 66.4 33.2 68.8 C35.2 60.8 36.2 50.4 38.4 41.4 Z" ${style(BELLY)}/>` +
    `<path d="M28.4 73.6 C30 69.6 34.4 69.4 40 71.2 C43.4 72.4 43.8 74.4 41.4 74.8 C37 75.4 31.4 75.2 28.4 73.6 Z" ${style(SQUIRREL, INK, 1.1)}/>` +
    `<path d="M20.4 63.2 C21.4 56 27 53.6 31.6 56.6 C35.4 59.2 35 66.6 30.6 70 C26.4 73 20.6 70.6 20.4 63.2 Z" ${style(SQUIRREL, INK, 1.1)}/>` +
    `<path d="M35.6 24.8 L36 17.4 L39.8 22.4" ${style(SQUIRREL, INK, 1.1)}/>` +
    `<path d="M34 30.8 C33.6 25 38.4 22.4 42.8 23.4 C46.8 24.4 49.6 27.6 51.2 31 C51.8 32.8 50.6 34.6 48.4 35.2 C44.4 36.6 35.2 37.8 34 30.8 Z" ${style(SQUIRREL, INK, 1.3)}/>` +
    `<path d="M41 34.6 C44.6 35 47.6 34.6 49.6 33.8" ${style('none', BELLY, 1.4)}/>` +
    `<circle cx="43.6" cy="28.8" r="1.7" ${style(DARK)}/>` +
    `<circle cx="44.2" cy="28.2" r="0.55" ${style(WHITE)}/>` +
    `<circle cx="51" cy="31.4" r="1" ${style(DARK)}/>` +
    `<ellipse cx="48.4" cy="45.8" rx="3.8" ry="4.6" ${style(ACORN, INK, 1.1)}/>` +
    `<path d="M44.2 43.4 C44.2 40 46 38.8 48.4 38.8 C50.8 38.8 52.6 40 52.6 43.4 C50 44.6 46.8 44.6 44.2 43.4 Z" ${style(CAP, INK, 1)}/>` +
    `<path d="M45.6 41.6 L50 43.8 M47 40 L51.6 42.6 M51.2 40.8 L46.4 43.8 M49.4 39.4 L45 42.2" ${style('none', '#a8783c', 0.6)}/>` +
    `<path d="M48.4 38.8 V36.8" ${style('none', INK, 1.1)}/>` +
    `<path d="M40.4 46.2 C42.4 48.2 44.2 49 45.6 48.4 M40.8 42.8 C42.6 43.4 43.6 44.2 44.6 45" ${style('none', INK, 3.4)}/>` +
    `<path d="M40.4 46.2 C42.4 48.2 44.2 49 45.6 48.4 M40.8 42.8 C42.6 43.4 43.6 44.2 44.6 45" ${style('none', SQUIRREL, 1.8)}/>`,
  // A Canada goose, standing: his long black neck and his black head, the
  // white chinstrap across his cheek, his brown back and wings, his pale
  // breast, his black tail and the white under it.
  werewolf: () =>
    `<ellipse cx="35" cy="75.4" rx="18" ry="2" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<path d="M32.6 60 L30.6 73.4 M38.6 60 L39.4 73.4" ${style('none', DARK, 1.8)}/>` +
    `<path d="M26.6 74.6 L30.6 72.6 L33.6 74.8 Z M35.4 74.8 L39.4 72.6 L43 74.4 Z" ${style(DARK, INK, 0.8)}/>` +
    `<path d="M18.4 52 C18.4 44.4 26 40.2 36 40.2 C45.6 40.2 53.4 44 57 48.6 L58.6 52.2 C55.6 55.6 50 58.6 44 60.2 C36 62.6 24.6 62.2 20.4 58.2 C19 56.8 18.4 54.6 18.4 52 Z" ${style(GOOSE, INK, 1.3)}/>` +
    `<path d="M18.4 52 C18.4 46.4 21.6 42.4 26.6 41.2 C25.6 46.4 25.8 54.4 27.8 60.8 C22.8 60.2 18.4 57.2 18.4 52 Z" ${style(BREAST, INK, 1)}/>` +
    `<path d="M27.6 46 C33.4 42 44.4 42 52 45.6 C55.6 47.4 57 49.6 56 51.6 C50.4 54 40.4 55.4 32.4 54.2 C28.6 53.4 26.8 50 27.6 46 Z" ${style(DEEP_GOOSE, INK, 1)}/>` +
    `<path d="M32.6 49.4 q3 2 6 0 M39.6 49.8 q3 2 6 0 M46.4 49.4 q3 1.8 6 -0.2 M35.4 45.6 q3 1.6 6 0 M42.6 45.8 q3 1.6 6 0" ${style('none', '#b5a68e', 0.9)}/>` +
    `<path d="M47.6 57.2 C51.6 56.2 55 54.4 57.4 52 L58.4 54 C55.4 57 51.4 58.8 47.8 58.8 Z" ${style(WHITE, INK, 0.8)}/>` +
    `<path d="M56 47.6 L59.8 49 L59.4 53.2 L56.6 52.2 Z" ${style(DARK, INK, 0.8)}/>` +
    `<path d="M17.2 46.4 C14.6 38.4 13.2 30.4 13 22.4 L19.2 22 C19.4 29 20.8 37 24 44.2 Z" ${style(DARK, INK, 1.1)}/>` +
    `<path d="M8.6 21.8 C8.6 17.4 11.6 14.8 15.4 14.8 C19 14.8 20.8 17.4 20.4 20.8 C20 24 17 25.2 14 25.2 C11.6 25.2 8.6 24.6 8.6 21.8 Z" ${style(DARK, INK, 1.1)}/>` +
    `<path d="M9.6 19.6 L3.2 21.2 C2.6 22.2 3 23 4 23.2 L9.8 23.6 Z" ${style(DARK, INK, 0.9)}/>` +
    `<path d="M13 21.6 C15.2 20.6 18.6 21 20 22.6 C19 24.8 15.8 26.2 12.6 25.4 C12.2 24 12.2 22.6 13 21.6 Z" ${style(WHITE)}/>` +
    `<circle cx="12.4" cy="18.6" r="0.7" ${style(WHITE)}/>`,
  // A crow on a fence rail, black, the sheen on his feathers blue, his
  // heavy beak and his bright eye.
  mummy: () =>
    `<path d="M2 62.4 H58 V69.4 H2 Z" ${style(WOOD, INK, 1.2)}/>` +
    `<path d="M5 65.4 H21 M27 66.6 H41 M45 64.8 H55" ${style('none', DEEP_WOOD, 0.9)}/>` +
    welded(['M21 55.6 L5.6 67.6 L9.4 70.6 L25.4 60.4 Z', 'M16.4 57 C19 48.4 26.4 40.6 34.6 38.6 C40.4 37.2 45.4 39.6 45.8 44.6 C46.2 50 41.6 55.8 35 59 C28.4 62.2 20.6 62.2 16.4 57 Z', ring(41, 31.4, 7.4)], DARK, 2.8) +
    `<path d="M46.4 28.2 C50 27.6 54 28.8 56.8 31 C53.8 32.4 50 33.4 46.6 33.6 Z" ${style(DARK, INK, 1)}/>` +
    `<path d="M47 30.8 C50.4 30.8 53.4 31 56 31.2" ${style('none', GLOSS, 0.7)}/>` +
    `<path d="M21.6 52.4 C25.6 46 32 42.6 38.4 43.4 C41.4 44 42 46.4 40.2 49 C37 53.6 29.6 57.6 21 58.6" ${style('none', GLOSS, 1.2)}/>` +
    `<path d="M24.6 55.6 C29 53.4 33 51 36 47.6 M17.8 61.4 L11.4 66.6" ${style('none', GLOSS, 0.9, ';opacity:0.8')}/>` +
    `<path d="M35.6 27 C38 25 41.6 24.8 44 26.4" ${style('none', GLOSS, 1.1)}/>` +
    `<circle cx="43.4" cy="29.8" r="1.6" ${style('#5a4a62')}/>` +
    `<circle cx="43.9" cy="29.3" r="0.6" ${style(WHITE)}/>` +
    `<path d="M30.2 58.6 L29.4 63.4 M35.6 57.4 L35.8 63.4" ${style('none', DARK, 1.6)}/>` +
    `<path d="M26.4 63.6 L32 63.6 M33 63.6 L38.6 63.6" ${style('none', DARK, 1.3)}/>`,
  // A deer, a white-tailed buck, his head turned to the left: his antlers
  // up, his ear back, the white round his eye, at his muzzle and at his
  // throat.
  zombie: () => {
    const antler = 'M32.6 28.4 C31.6 21.4 26.4 15.4 17.4 13.2 M27.6 18.6 L29.2 9.6 M22.6 15 L22 6.4 M31.4 24 L25.6 21.8';
    const far = 'M36.2 27.4 C37.4 20 35.6 13 30.6 8.6 M36.4 19.4 L41.6 13.6 M33.6 12 L36.6 5.6';
    return (
      `<path d="${far}" ${style('none', INK, 3.6)}/>` +
      `<path d="${far}" ${style('none', ANTLER, 2)}/>` +
      `<path d="M29.6 79 C30 70 31.6 60 29.6 50 L42 43.4 C47.4 52 50.6 64 54 79 Z" ${style(DEER, INK, 1.3)}/>` +
      `<path d="M42 43.4 C46 52 49 64 51.6 79 H54 C50.6 64 47.4 52 42 43.4 Z" ${style(DEEP_DEER)}/>` +
      `<path d="M29.4 52 C33.2 50.6 37.4 51.4 39.6 54.2 C37.6 57.4 32.6 58.6 29.8 56.6 Z" ${style(PALE_DEER)}/>` +
      `<path d="M38.4 30.4 C34.4 27.4 28.4 28 24.2 31.2 C18.2 36 12.2 42 9.2 46 C7.8 48 8.6 50.6 10.8 51.2 C14.2 52.2 18.2 51.2 22.2 49.2 C28.2 46.4 34.4 46.4 40.4 44.2 C44.6 42.2 44.6 34.4 38.4 30.4 Z" ${style(DEER, INK, 1.3)}/>` +
      `<path d="M37.6 31 C40.4 24.6 46.4 20.6 52.6 20.4 C51.6 26.6 46.4 32.4 40.4 34.4 Z" ${style(DEER, INK, 1.2)}/>` +
      `<path d="M40.4 31.6 C42.6 26.8 46.4 23.8 49.8 23.2 C48.8 27 45.4 30.4 41.4 32.4 Z" ${style(PALE_DEER)}/>` +
      `<path d="${antler}" ${style('none', INK, 3.8)}/>` +
      `<path d="${antler}" ${style('none', ANTLER, 2.2)}/>` +
      `<ellipse cx="26" cy="36.4" rx="3.2" ry="2.3" transform="rotate(-24 26 36.4)" ${style(PALE_DEER)}/>` +
      `<ellipse cx="26" cy="36.4" rx="1.9" ry="1.4" transform="rotate(-24 26 36.4)" ${style(DARK)}/>` +
      `<circle cx="26.5" cy="35.9" r="0.5" ${style(WHITE)}/>` +
      `<path d="M13.4 43.6 C15 45.6 15.2 48.6 13.8 51" ${style('none', PALE_DEER, 2.2)}/>` +
      `<path d="M8.4 46.2 C8.4 44.2 10.4 43.4 12 44.6 C12.8 46 12.2 48.6 10.4 49 C9 49 8.4 47.8 8.4 46.2 Z" ${style(DARK)}/>` +
      `<path d="M11.6 50.4 C13.6 50.6 15.6 50.2 17.6 49.4" ${style('none', DEEP_DEER, 0.9)}/>`
    );
  },
  // A red barn: its gambrel roof, dark, the white trim along it and at its
  // corners, its boards, its big doors, braced with a white X, and its
  // hayloft door, open on the hay.
  lantern: () =>
    `<ellipse cx="30" cy="75.2" rx="27" ry="2.4" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<path d="M4.4 43 L11.6 26.4 L30 13 L48.4 26.4 L55.6 43" ${style('none', INK, 6.6)}/>` +
    `<path d="M4.4 43 L11.6 26.4 L30 13 L48.4 26.4 L55.6 43" ${style('none', ROOF, 4.4)}/>` +
    `<path d="M8 42 L13.6 28.6 L30 17 L46.4 28.6 L52 42 V74 H8 Z" ${style(RED, INK, 1.3)}/>` +
    `<path d="M13 44 V73 M17.6 38 V73 M42.4 38 V73 M47 44 V73 M22.4 30 V45 M37.6 30 V45" ${style('none', DEEP_RED, 0.9)}/>` +
    `<path d="M9.4 42.4 L14.6 29.6 L30 18.8 L45.4 29.6 L50.6 42.4" ${style('none', PAPER, 1.6)}/>` +
    `<path d="M9 43 V73.4 M51 43 V73.4" ${style('none', PAPER, 1.8)}/>` +
    `<path d="M19.4 48.6 H40.6 V73.6 H19.4 Z M30 48.6 V73.6 M19.4 48.6 L30 73.6 M30 48.6 L19.4 73.6 M30 48.6 L40.6 73.6 M40.6 48.6 L30 73.6" ${style('none', PAPER, 1.7)}/>` +
    `<path d="M17.4 46.4 H42.6" ${style('none', PAPER, 2)}/>` +
    `<path d="M25.2 27.6 H34.8 V38.8 H25.2 Z" ${style(DARK, PAPER, 1.6)}/>` +
    `<path d="M26 38 C27.4 34.6 28.8 36.2 30 34.4 C31.4 36.4 32.6 34.8 34 38 Z" ${style(STRAW, INK, 0.8)}/>`,
  // A school crossing sign in its yellow-green, five-sided, its two
  // schoolchildren walking across it, on its post.
  brew: () =>
    `<path d="M28.4 50 H31.6 V78 H28.4 Z" ${style(STEEL, INK, 1.1)}/>` +
    `<path d="M30 4.6 L53.4 21.6 V51.4 C53.4 52.8 52.4 53.8 51 53.8 H9 C7.6 53.8 6.6 52.8 6.6 51.4 V21.6 Z" ${style(SIGN, INK, 1.4)}/>` +
    `<path d="M30 8.4 L50.2 23 V50.6 H9.8 V23 Z" ${style('none', DARK, 1.2)}/>` +
    `<circle cx="22.4" cy="24.4" r="3.1" ${style(DARK)}/>` +
    `<path d="M19.8 28.4 H25 L25.8 38.6 H19 Z" ${style(DARK)}/>` +
    `<path d="M20.6 38 L16.6 47.6 M24.2 38 L27.6 47.6 M20.4 30.2 L16.2 36.4 M24.6 30.2 L28 35.6" ${style('none', DARK, 2.6)}/>` +
    `<circle cx="37" cy="29.4" r="2.6" ${style(DARK)}/>` +
    `<path d="M34.8 32.8 H39.2 L39.8 41 H34.2 Z" ${style(DARK)}/>` +
    `<path d="M35.4 40.6 L32.6 47.6 M38.8 40.6 L41.6 47.6 M35 34.4 L32 39.4 M39 34.4 L42 38.8" ${style('none', DARK, 2.2)}/>`,
  // The harvest moon, full and pale, its seas grey on it, rising over the
  // stubble and the corn shocks of a field.
  ghost: () =>
    `<circle cx="30" cy="36" r="25.6" ${style(MOON, 'none', 0, ';opacity:0.35')}/>` +
    `<circle cx="30" cy="36" r="21" ${style(MOON, INK, 1.4)}/>` +
    `<path d="M17 28 C18 23 24 22 27 25 C29 28 26 32 22 32 C19 33 16.6 31 17 28 Z M31 24 C33 21 38 21 40 24 C41 27 38 29 35 29 C32.6 29 30.4 26.6 31 24 Z M36 31 C39 29 44 30 45 34 C46 38 42 40 39 39 C36 38 34.6 34 36 31 Z M14 36 C15 33 19 33 21 36 C22.6 40 20 45 16.6 44.6 C14 44 13 39 14 36 Z M27 42 C29 40 33 41 33 44 C33 47 29 48 27.6 46.6 C26.6 45.4 26.4 43.4 27 42 Z" ${style(MARE)}/>` +
    `<circle cx="27.6" cy="51.4" r="1.6" ${style('none', MARE, 1)}/><circle cx="38.6" cy="46.6" r="1.1" ${style('none', MARE, 0.9)}/><circle cx="21.4" cy="22" r="1" ${style('none', MARE, 0.9)}/>` +
    field(64.4) +
    `<path d="M6 70 l-0.4 -2.2 M11 71.6 l-0.4 -2.2 M24 70.6 l-0.4 -2.2 M29 72.4 l-0.4 -2.2 M34 70.4 l-0.4 -2.2 M52 70.6 l-0.4 -2.2 M47 73.4 l-0.4 -2.2" ${style('none', DEEP_STRAW, 1)}/>` +
    `<path d="M12.6 66.6 L17 52.4 L21.4 66.6 Z M38.6 66.6 L43 54.4 L47.4 66.6 Z" ${style(STRAW, INK, 1.1)}/>` +
    `<path d="M14.8 59.4 H19.2 M40.8 60.4 H45.2 M17 52.4 V66 M43 54.4 V66" ${style('none', DEEP_STRAW, 1)}/>`,
  // Goldenrod: its plume of tiny yellow flowers on arching sprays, at the
  // top of its stem, and its narrow leaves.
  nightshade: () => {
    const sprays = [
      [[30, 44], [25, 38], [17, 36], [9, 39.4]],
      [[30, 40], [25.4, 33], [18, 30], [11.4, 31.4]],
      [[30, 36], [27, 29], [23, 25], [18.6, 23]],
      [[30, 44], [35, 38], [43, 36], [51, 39.4]],
      [[30, 40], [34.6, 33], [42, 30], [48.6, 31.4]],
      [[30, 36], [33, 29], [37, 25], [41.4, 23]],
      [[30, 38], [30, 30], [30, 22], [30, 13]],
    ];
    const florets = sprays.flatMap(([a, b, c, d]) =>
      [0.32, 0.44, 0.56, 0.68, 0.8, 0.92, 1].map((t, k) => {
        const [x, y] = along(a, b, c, d, t);
        const up = k % 2 ? -1.6 : 0.8;
        return `<circle cx="${n(x)}" cy="${n(y + up)}" r="1.8" ${style(GOLD, DEEP_GOLD, 0.6)}/>`;
      }),
    );
    return (
      `<path d="M30 77 C30.6 66 29.4 54 30 36" ${style('none', INK, 3.4)}/>` +
      `<path d="M30 77 C30.6 66 29.4 54 30 36" ${style('none', STEM, 1.8)}/>` +
      `<path d="M30 67 C26 63.6 20 62.6 14.6 63.6 C18.6 66.6 24.6 67.6 30 67 Z M30 58.6 C34 55.4 40 54.4 45.4 55.4 C41.4 58.4 35.4 59.4 30 58.6 Z M30 50.4 C27 47.8 22.6 47 18.6 47.8 C21.6 50.2 26 51 30 50.4 Z" ${style(STEM, INK, 1)}/>` +
      `<path d="${sprays.map(([a, b, c, d]) => `M${a.join(' ')} C${b.join(' ')} ${c.join(' ')} ${d.join(' ')}`).join(' ')}" ${style('none', DEEP_STEM, 1)}/>` +
      florets.join('')
    );
  },
  // A black-eyed Susan: its golden petals round its dark brown eye, on its
  // stem, a leaf at its foot.
  foxglove: () =>
    `<path d="M30 77 C30.4 68 31 58 30 46" ${style('none', INK, 3.4)}/>` +
    `<path d="M30 77 C30.4 68 31 58 30 46" ${style('none', STEM, 1.8)}/>` +
    `<path d="M30.4 66.6 C25.6 62.4 18.4 62.2 13.6 64.4 C18 68.4 25.2 68.8 30.4 66.6 Z" ${style(STEM, INK, 1)}/>` +
    `<path d="M29.6 66.4 C24.6 65.2 19.6 64.8 15.6 64.8" ${style('none', DEEP_STEM, 0.7)}/>` +
    Array.from({ length: 13 }, (_, k) => `<g transform="rotate(${n((k * 360) / 13)} 30 34)"><ellipse cx="30" cy="21.4" rx="3.3" ry="9.2" ${style(SUSAN, INK, 0.9)}/><path d="M30 15 V27" ${style('none', DEEP_SUSAN, 0.7)}/></g>`).join('') +
    `<circle cx="30" cy="34" r="6.6" ${style(CONE, INK, 1.1)}/>` +
    `<path d="M26.4 31.4 A4.4 4.4 0 0 1 31.6 29.8" ${style('none', '#8a5a30', 1.1)}/>` +
    `<circle cx="28.4" cy="35.6" r="0.6" ${style('#7a4a24')}/><circle cx="31.6" cy="36.4" r="0.6" ${style('#7a4a24')}/><circle cx="32.4" cy="32.6" r="0.6" ${style('#7a4a24')}/>`,
  // Queen Anne's lace: its flat head of tiny white flowers, made of little
  // heads on rays from the top of its stem, the one dark flower at its
  // heart, and its feathery leaves.
  hemlock: () => {
    const ends = Array.from({ length: 9 }, (_, k) => [10 + k * 5, 31 - 5.4 * Math.sin((Math.PI * k) / 8)]);
    const rays = ends.map(([x, y]) => `M30 47 L${n(x)} ${n(y)}`).join(' ');
    const lace = ends
      .flatMap(([x, y]) => [[-2.6, 0.4], [0, -0.8], [2.6, 0.4], [-1.3, -3], [1.3, -3], [0, 1.8]].map(([dx, dy]) => `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="1.45" ${style(PAPER, INK, 0.55)}/>`))
      .join('');
    return (
      `<path d="M30 77 C30.4 66 29.6 56 30 47" ${style('none', INK, 2.8)}/>` +
      `<path d="M30 77 C30.4 66 29.6 56 30 47" ${style('none', STEM, 1.4)}/>` +
      `<path d="M30 70 C25 65.6 20 64 13.6 64.4 M25.6 66.4 l-1.4 -3 M25.6 66.4 l0.2 3.2 M21 64.8 l-1.6 -2.8 M21 64.8 l-0.2 3 M16.6 64.4 l-1.8 -2.4 M16.6 64.4 l-0.8 2.8 M30 60 C34 56.4 38.4 55.4 43.6 56 M34.4 57.4 l0.6 -3 M34.4 57.4 l1 2.6 M38.8 56 l1 -2.8 M38.8 56 l1.4 2.4" ${style('none', STEM, 1.1)}/>` +
      `<path d="${rays}" ${style('none', STEM, 0.8)}/>` +
      `<path d="M30 47 l-4 2.6 M30 47 l4 2.6 M30 47 l-1.6 3.4 M30 47 l1.6 3.4" ${style('none', STEM, 0.8)}/>` +
      lace +
      `<circle cx="30" cy="22.4" r="1.5" ${style('#5a2a5a', INK, 0.5)}/>`
    );
  },
  // Chicory: its sky-blue flowers, their petals square at the tip and
  // fringed, along its stiff, branching stem.
  wolfsbane: () => {
    const petal = (r) => `M-1.5 ${n(-r * 0.26)} L${n(-r * 0.2)} ${n(-r)} L-1.5 ${n(-r * 0.94)} L-0.75 ${n(-r * 1.03)} L0 ${n(-r * 0.94)} L0.75 ${n(-r * 1.03)} L1.5 ${n(-r * 0.94)} L${n(r * 0.2)} ${n(-r)} L1.5 ${n(-r * 0.26)} Z`;
    const flower = (cx, cy, r, count) =>
      Array.from({ length: count }, (_, k) => `<path d="${petal(r)}" transform="translate(${cx} ${cy}) rotate(${n((k * 360) / count)})" ${style(CHICORY, INK, 0.6)}/>`).join('') +
      `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.24)}" ${style(DEEP_CHICORY, INK, 0.6)}/>` +
      `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.1)}" ${style(WHITE)}/>`;
    return (
      `<path d="M30 77 L29 61 L31 46 L30 30 M29.4 59 L19.4 51 M30.6 48.4 L41 42.4" ${style('none', INK, 3)}/>` +
      `<path d="M30 77 L29 61 L31 46 L30 30 M29.4 59 L19.4 51 M30.6 48.4 L41 42.4" ${style('none', STEM, 1.6)}/>` +
      `<path d="M29.2 70 C25 67 20.6 66.6 17 68 C20.4 70.6 25 71 29.2 70 Z" ${style(STEM, INK, 0.9)}/>` +
      flower(30, 28, 13.4, 15) +
      flower(18.6, 50.4, 7.8, 12) +
      `<path d="M40.4 43.2 C39.4 40.4 40 37.6 42 36.2 C43.8 38 44 40.8 42.6 43 Z" ${style(CHICORY, INK, 0.8)}/>` +
      `<path d="M40.4 43.2 C41.4 44.4 42.6 44.2 42.6 43" ${style('none', STEM, 1.2)}/>`
    );
  },
  // Cotton candy: a cloud of pink spun sugar on its paper cone, its wisps
  // swirled through it.
  'new-moon': () =>
    `<path d="M24.2 49.4 L30 77 L35.8 49.4 Z" ${style(PAPER, INK, 1.2)}/>` +
    `<path d="M25.4 55 L35 52.6 M26.6 61 L34 59 M27.8 67 L32.8 65.6 M29 72.6 L31.4 72" ${style('none', DEEP_PINK, 1.3)}/>` +
    welded([ring(30, 31, 14.6), ring(17, 35, 10), ring(43, 35, 10), ring(20.4, 23, 9.4), ring(39.6, 23, 9.4), ring(30, 17, 10), ring(22, 44, 8.6), ring(38, 44, 8.6), ring(30, 46.4, 8)], PINK, 2.8) +
    `<path d="M14.6 33.4 q5 -5.6 10.4 -1 M28 20 q5 -5 10 -0.6 M22 42.4 q5.4 -4.4 11 0 M33.6 32 q4.4 -4.4 9.4 -0.6 M18 25 q2.6 -3.4 6 -2.4" ${style('none', DEEP_PINK, 1.1, ';opacity:0.85')}/>` +
    `<ellipse cx="22.4" cy="17.6" rx="3.6" ry="2" transform="rotate(-24 22.4 17.6)" ${style(LIGHT_PINK)}/>` +
    `<ellipse cx="12.4" cy="31.4" rx="2.4" ry="1.5" transform="rotate(-40 12.4 31.4)" ${style(LIGHT_PINK)}/>`,
  // A corn dog: its sausage in golden batter, fried, a zigzag of mustard
  // down it, on its stick.
  'waxing-moon': () =>
    `<g transform="rotate(-12 30 42)">` +
    `<path d="M28.4 58 H31.6 V79 H28.4 Z" ${style(CEDAR, INK, 1.1)}/>` +
    `<rect x="19" y="12" width="22" height="50" rx="11" ${style(BATTER, INK, 1.4)}/>` +
    `<path d="M22.6 22 C21.8 30 21.8 44 22.8 54" ${style('none', LIGHT_BATTER, 2.2)}/>` +
    `<path d="M30 18.6 L25.8 22.6 L34.2 26.6 L25.8 30.6 L34.2 34.6 L25.8 38.6 L34.2 42.6 L25.8 46.6 L34.2 50.6 L30 54.6" ${style('none', INK, 3.8)}/>` +
    `<path d="M30 18.6 L25.8 22.6 L34.2 26.6 L25.8 30.6 L34.2 34.6 L25.8 38.6 L34.2 42.6 L25.8 46.6 L34.2 50.6 L30 54.6" ${style('none', MUSTARD, 2.2)}/>` +
    [[36.4, 20], [37.2, 31], [23.4, 36], [36.8, 45], [24.4, 50.4], [33, 58.4], [26.6, 16.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.75" ${style(DEEP_BATTER)}/>`).join('') +
    `</g>`,
  // A funnel cake: its fried batter in a tangle of loops on a paper plate,
  // dusted with powdered sugar.
  'full-moon': () => {
    const loops = [[22, 52, 9, 5.4], [36, 51, 10, 5.8], [29, 58, 11, 5], [41, 57, 7.6, 4.4], [18.4, 58.4, 7.4, 4], [30, 45.6, 9, 5.2], [23.6, 46.6, 6, 3.6], [37.4, 45, 6.4, 3.8]];
    const d = loops.map(([cx, cy, rx, ry]) => `M${n(cx - rx)} ${cy} a${rx} ${ry} 0 1 0 ${n(2 * rx)} 0 a${rx} ${ry} 0 1 0 ${n(-2 * rx)} 0`).join(' ');
    const sugar = [[20, 47.6], [26.4, 45.2], [33.6, 44.4], [40.4, 47.6], [17.4, 53.6], [24.6, 51], [31, 50.4], [38.4, 52.6], [45, 54.6], [21.6, 57.8], [28, 56], [34.4, 57.4], [40.6, 59.6], [14.6, 57.2], [30, 61.6], [24.4, 61.4]];
    return (
      `<g transform="translate(30 49) scale(1.06) translate(-30 -55)">` +
      `<ellipse cx="30" cy="62" rx="26.4" ry="9.4" ${style(PAPER, INK, 1.3)}/>` +
      `<ellipse cx="30" cy="61.2" rx="20" ry="6.4" ${style('none', '#d2ccbe', 0.9)}/>` +
      `<path d="${d}" ${style('none', INK, 5.6)}/>` +
      `<path d="${d}" ${style('none', BATTER, 3.6)}/>` +
      `<path d="${d}" ${style('none', LIGHT_BATTER, 1, ';opacity:0.7')}/>` +
      sugar.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" ${style(WHITE)}/>`).join('') +
      `<path d="M21 49.4 C25 47.4 30 47.4 34 48.6 M27 53.6 C31 52.6 36 53 39 54.6" ${style('none', WHITE, 1.8, ';opacity:0.9')}/>` +
      `</g>`
    );
  },
  // A bag of kettle corn, striped red and white, heaped over with popcorn,
  // a kernel or two fallen beside it.
  'waning-moon': () => {
    const stripes = [0, 2, 4, 6].map((k) => `M${n(14 + 4 * k)} 41 H${n(18 + 4 * k)} L${n(16.4 + 3.4 * k + 3.4)} 76 H${n(16.4 + 3.4 * k)} Z`).join(' ');
    const kernel = (x, y, s) => welded([ring(x - s * 0.5, y, s * 0.6), ring(x + s * 0.5, y - s * 0.2, s * 0.6), ring(x, y - s * 0.65, s * 0.58), ring(x + s * 0.1, y + s * 0.42, s * 0.55)], POPCORN, 1.6) + `<circle cx="${n(x + s * 0.1)}" cy="${n(y - s * 0.1)}" r="${n(s * 0.3)}" ${style(BUTTER)}/>`;
    const heap = [[18.4, 38.6], [25, 37.4], [31.6, 37], [38.4, 37.4], [43.4, 39.4], [21, 31.6], [28, 30.4], [35, 30.8], [40.6, 33.4], [24.6, 24.6], [32, 23.8], [37.6, 26.6], [29.4, 18]];
    return (
      `<ellipse cx="30" cy="76.4" rx="17" ry="1.8" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
      `<path d="M14 41 H46 L43.6 76 H16.4 Z" ${style(PAPER, INK, 1.3)}/>` +
      `<path d="${stripes}" ${style(STRIPE)}/>` +
      `<path d="M14 41 H46 L43.6 76 H16.4 Z" ${style('none', INK, 1.3)}/>` +
      heap.map(([x, y]) => kernel(x, y, 4.8)).join('') +
      kernel(8.6, 73.4, 4) +
      kernel(51.6, 71.6, 4)
    );
  },
  // Still green: a maple leaf that hasn't turned, holding on to summer, its
  // five lobes, its veins and its stem.
  'lost-soul': () => {
    const right = [[50, 2], [55, 13], [61, 10], [59, 30], [72, 23], [74, 30], [92, 26], [85, 41], [91, 47], [68, 55], [72, 66], [55, 63], [52, 70]];
    const outline = [...right, ...right.slice().reverse().map(([x, y]) => [100 - x, y])].filter((p, k, all) => k === 0 || p.join() !== all[k - 1].join());
    // Drawn on a square a hundred across, set on the tile and tipped a
    // little to the left.
    const [cos, sin] = [Math.cos(-0.21), Math.sin(-0.21)];
    const P = ([x, y]) => {
      const [dx, dy] = [2.6 + x * 0.55 - 30, 10 + y * 0.55 - 42];
      return `${n(30 + dx * cos - dy * sin)} ${n(42 + dx * sin + dy * cos)}`;
    };
    const veins = [[50, 6], [88, 28], [12, 28], [70, 62], [30, 62]].map((p) => `M${P([50, 68])} L${P(p)}`).join(' ');
    const stem = `M${P([50, 68])} C${P([50, 80])} ${P([51, 88])} ${P([55, 98])}`;
    return (
      `<path d="${stem}" ${style('none', INK, 3.4)}/>` +
      `<path d="${stem}" ${style('none', DEEP_GREEN, 1.8)}/>` +
      `<path d="M${outline.map(P).join(' L')} Z" ${style(GREEN, INK, 1.4)}/>` +
      `<path d="${veins}" ${style('none', LIGHT_GREEN, 1.1)}/>`
    );
  },
};
