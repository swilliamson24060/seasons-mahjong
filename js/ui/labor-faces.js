import { INK, PAPER, DARK, LEAF, PIPS, STICKS, style, n } from './draw.js';

// Labor Day's set of faces: the same 43 as Halloween's, which match just as
// those do, drawn as the working day's. The eyes are hex nuts, steel grey,
// the one a great cog, its hub held by a brass nut; the bones nails, copper,
// their heads at the top, the one a claw hammer driving one into a plank;
// and the graves time cards, each with its number punched on it in the time
// clock's violet. The four monsters, which stand for the winds, are four at
// work: a builder in a hard hat, a farmer in a straw hat, a railroad
// engineer in a striped cap and a riveter in a red bandana. The
// jack-o'-lantern, the witch's brew and the ghost, where a set's red, green
// and white dragons stand, are a toolbox, a tractor and a work glove. The
// poison garden is the tools, a wrench, a saw, a screwdriver and a pair of
// pliers, and the moons are lunch from the pail, a sandwich, an apple, a
// thermos and a cookie, any two of which match, as any two flowers and any
// two moons do; and the lost soul is overtime, a time card punched late, for
// the tiles kept on at quitting time. Drawn as faces.js draws Halloween's,
// on a tile 60 by 80, whole: faces.js shrinks a drawing to make room for its
// index.

const NUMBERS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const SUITS = { eyes: 'Hex Nuts', bones: 'Nails', graves: 'Time Cards' };

// Each face's name, by its key in tiles.js, and the kinds' that have more
// than one face.
const names = {
  vampire: 'Builder',
  werewolf: 'Farmer',
  mummy: 'Railroad engineer',
  zombie: 'Riveter',
  lantern: 'Toolbox',
  brew: 'Tractor',
  ghost: 'Work glove',
  nightshade: 'Wrench',
  foxglove: 'Saw',
  hemlock: 'Screwdriver',
  wolfsbane: 'Pliers',
  'new-moon': 'Sandwich',
  'waxing-moon': 'Apple',
  'full-moon': 'Thermos',
  'waning-moon': 'Cookie',
  'lost-soul': 'Overtime',
};
for (const [suit, title] of Object.entries(SUITS)) NUMBERS.forEach((number, k) => (names[`${suit}-${k + 1}`] = `${number} of ${title}`));
const kinds = { flower: 'Tool', moon: 'Lunch' };

function draw(f) {
  if (f.group === 'eyes') return f.index === '1' ? greatCog() : PIPS[f.index].map((p) => nut(...p)).join('');
  if (f.group === 'bones') return f.index === '1' ? hammer() : STICKS[f.index].map((s) => nail(...s)).join('');
  if (f.group === 'graves') return timeCard(f.index);
  return ART[f.key]();
}

export const LABOR_FACES = { draw, names, kinds };

const STEEL = '#a7b1bc';
const DEEP_STEEL = '#5c6874';
const LIGHT_STEEL = '#eef2f6';
const BRASS = '#dcaa3a';
const DEEP_BRASS = '#8f6a1c';
const COPPER = '#cf7a42';
const DEEP_COPPER = '#8c4a22';
const LIGHT_COPPER = '#f7c9a2';
const CARD = '#f2e2b6';
const DEEP_CARD = '#cdb478';
const STAMP = '#5b2f8e';
const LATE = '#d0302a';
const RED = '#cc3a2c';
const DEEP_RED = '#8e2219';
const LIGHT_RED = '#f08a7c';
const GREEN = '#3f8f3e';
const DEEP_GREEN = '#25602a';
const YELLOW = '#f4c03a';
const LIGHT_YELLOW = '#fde08a';
const ORANGE = '#f28a26';
const DENIM = '#3d6595';
const HICKORY = '#34507e';
const CHAMBRAY = '#6f98c6';
const LIGHT_CHAMBRAY = '#a7c4e4';
const BLUE = '#2f64a6';
const SKIN = '#f4caa6';
const HAIR = '#4a2c1a';
const STRAW = '#ecc767';
const DEEP_STRAW = '#b98d2c';
const WOOD = '#c38c50';
const DEEP_WOOD = '#8a5a2b';
const BREAD = '#f6e3b4';
const CRUST = '#c98a3e';
const COOKIE = '#dca35a';
const CHIP = '#5a3418';

// ------------------------------------------------------------------ nuts

// A hex nut where a pip stands: steel, six-sided, a corner at its top, its
// face's chamfer ringed, a glint along its upper left side, and its
// threaded hole, through which the tile shows; the middle one of the five
// and the nine brass, as a dots tile's middle dot is red.
function nut(cx, cy, r, middle = false) {
  const [fill, deep] = middle ? [BRASS, DEEP_BRASS] : [STEEL, DEEP_STEEL];
  const corner = (k, R = r) => {
    const a = ((k * 60 - 90) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const p = ([x, y]) => `${n(x)} ${n(y)}`;
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const line = n(Math.max(1, r / 7));
  const hole = r * 0.4;
  const [c4, c5, c0] = [corner(4, r * 0.84), corner(5, r * 0.84), corner(0, r * 0.84)];
  return (
    `<path d="M${[0, 1, 2, 3, 4, 5].map((k) => p(corner(k))).join(' L')} Z" ${style(fill, INK, line)}/>` +
    `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.72)}" ${style('none', deep, n(line * 0.7))}/>` +
    `<path d="M${p(along(c4, c5, 0.3))} L${p(c5)} L${p(along(c5, c0, 0.7))}" ${style('none', LIGHT_STEEL, n(line * 0.8), ';opacity:0.85')}/>` +
    `<circle cx="${cx}" cy="${cy}" r="${n(hole)}" ${style('var(--face-1)', INK, line)}/>` +
    `<path d="M${n(cx - hole * 0.62)} ${n(cy + hole * 0.24)} A${n(hole * 0.66)} ${n(hole * 0.66)} 0 0 1 ${n(cx + hole * 0.24)} ${n(cy - hole * 0.62)}" ${style('none', deep, n(line * 0.8))}/>`
  );
}

// The one of hex nuts: a great cog, steel, its twelve teeth, the rim
// inside them, six holes round its web, through which the tile shows, and
// its hub, held by a brass nut.
function greatCog() {
  const [cx, cy] = [30, 44];
  const step = (2 * Math.PI) / 12;
  const at = (r, a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  let d = '';
  for (let k = 0; k < 12; k++) {
    const a = k * step - Math.PI / 2 - step * 0.25;
    d += `${k ? ' L' : 'M'}${at(21.6, a)} L${at(27, a + step * 0.1)} L${at(27, a + step * 0.4)} L${at(21.6, a + step * 0.5)} A21.6 21.6 0 0 1 ${at(21.6, a + step)}`;
  }
  const holes = Array.from({ length: 6 }, (_, k) => {
    const a = ((k * 60 - 60) * Math.PI) / 180;
    return `<circle cx="${n(cx + 12.6 * Math.cos(a))}" cy="${n(cy + 12.6 * Math.sin(a))}" r="3.6" ${style('var(--face-1)', INK, 1.1)}/>`;
  }).join('');
  return (
    `<path d="${d} Z" ${style(STEEL, INK, 1.4)}/>` +
    `<circle cx="${cx}" cy="${cy}" r="18.4" ${style('none', DEEP_STEEL, 1.1)}/>` +
    `<path d="M${at(19.9, -2.75)} A19.9 19.9 0 0 1 ${at(19.9, -1.75)}" ${style('none', LIGHT_STEEL, 1.5)}/>` +
    holes +
    `<circle cx="${cx}" cy="${cy}" r="7.8" ${style(LIGHT_STEEL, INK, 1.2)}/>` +
    nut(cx, cy, 5.6, true)
  );
}

// ------------------------------------------------------------------ nails

// A nail where a stick stands, [x, y, length, width]: copper, its flat
// head at the top, the grip rings under it, its shank glinting down one
// side, and its point.
function nail(cx, cy, len, w) {
  const top = cy - len / 2;
  const foot = cy + len / 2;
  const s = w * 0.28;
  const hw = w * 0.7;
  const hh = Math.max(1.8, w * 0.36);
  const tip = w * 1.05;
  const line = n(Math.max(0.8, w / 7));
  const neck = top + hh;
  return (
    `<path d="M${n(cx - s)} ${n(neck)} V${n(foot - tip)} L${n(cx)} ${n(foot)} L${n(cx + s)} ${n(foot - tip)} V${n(neck)} Z" ${style(COPPER, INK, line)}/>` +
    `<path d="M${n(cx - s * 0.3)} ${n(neck + w * 0.85)} V${n(foot - tip)}" ${style('none', LIGHT_COPPER, n(Math.max(0.6, w * 0.13)))}/>` +
    `<path d="M${n(cx - s)} ${n(neck + w * 0.28)} h${n(2 * s)} M${n(cx - s)} ${n(neck + w * 0.52)} h${n(2 * s)}" ${style('none', DEEP_COPPER, n(Math.max(0.5, w * 0.09)))}/>` +
    `<path d="M${n(cx - hw)} ${n(neck)} V${n(top + hh * 0.5)} Q${n(cx - hw)} ${n(top)} ${n(cx)} ${n(top)} Q${n(cx + hw)} ${n(top)} ${n(cx + hw)} ${n(top + hh * 0.5)} V${n(neck)} Z" ${style(COPPER, INK, line)}/>`
  );
}

// The one of nails: a claw hammer driving one home into a plank, its steel
// face square on the nail's head, its wooden handle and black grip, and
// the knock of it. The hammer is drawn upright, its face to the right, and
// turned so that its face comes down on the nail.
function hammer() {
  const handle = 'M-18.6 3 H-12.4 V31.4 C-12.4 33.4 -13.8 34.4 -15.5 34.4 C-17.2 34.4 -18.6 33.4 -18.6 31.4 Z';
  return (
    `<path d="M3 60 H57 V73 H3 Z" ${style(WOOD, INK, 1.3)}/>` +
    `<path d="M6 64.4 C18 62.8 30 66 42 64.2 C48 63.4 52 64.6 55 64 M8 69 C20 70.6 34 67.8 54 69.6" ${style('none', DEEP_WOOD, 1)}/>` +
    nail(38, 54, 13, 7.4) +
    `<path d="M30.6 47.6 L25.6 45.6 M30.8 51 L25.8 52.2 M45.4 47.6 L50.4 45.6 M45.2 51 L50.2 52.2" ${style('none', INK, 1.2)}/>` +
    `<path d="M47.4 15.4 C52 20 53.2 26.4 50.6 32.6 M44 12.6 C47.4 15.6 49 19.4 48.6 23.4" ${style('none', INK, 1, ';opacity:0.55')}/>` +
    `<g transform="translate(38 46.4) rotate(90)">` +
    `<path d="${handle}" ${style(WOOD, INK, 1.2)}/>` +
    `<path d="M-14 6 V22" ${style('none', '#e7b77c', 1)}/>` +
    `<path d="M-18.6 22 H-12.4 V31.4 C-12.4 33.4 -13.8 34.4 -15.5 34.4 C-17.2 34.4 -18.6 33.4 -18.6 31.4 Z" ${style(DARK, INK, 1.1)}/>` +
    `<path d="M-19.2 -4.8 C-24.4 -4.6 -29.4 -0.4 -31.6 8.6 C-28.6 6.4 -26.4 3.6 -23.4 2.6 C-22 2.2 -20.4 3 -19.2 4.4 Z" ${style(STEEL, INK, 1.2)}/>` +
    `<path d="M-21 -0.4 L-29 7" ${style('none', INK, 1)}/>` +
    `<path d="M-19.4 -4.8 H-11.8 V-3.6 H-4.8 V-5.8 C-4.8 -6.4 -4.4 -6.8 -3.8 -6.8 H-0.6 C0 -6.8 0.4 -6.4 0.4 -5.8 V5.8 C0.4 6.4 0 6.8 -0.6 6.8 H-3.8 C-4.4 6.8 -4.8 6.4 -4.8 5.8 V3.6 H-11.8 V4.8 H-19.4 Z" ${style(STEEL, INK, 1.2)}/>` +
    `<path d="M-17.4 -2.6 H-6" ${style('none', LIGHT_STEEL, 1.1)}/>` +
    `</g>`
  );
}

// -------------------------------------------------------------- time cards

// A time card where a grave stands: manila, its header band, its number
// punched on it in the time clock's violet, boxed, and under it the week's
// punches, in and out, day by day.
function timeCard(number) {
  const rows = [52.4, 58.6, 64.8, 71];
  return (
    `<path d="M13 8 H47 V76 H13 Z" ${style(CARD, INK, 1.3)}/>` +
    `<path d="M13 8 H47 V18 H13 Z" ${style(DEEP_CARD, INK, 1.1)}/>` +
    `<path d="M17 13 H34" ${style('none', INK, 1.1)}/>` +
    `<path d="M18.4 22.4 H41.6 V45.4 H18.4 Z" ${style('none', STAMP, 1.2)}/>` +
    `<text x="30" y="41.8" text-anchor="middle" style="fill:${STAMP};font:700 22px 'Courier New',Courier,monospace">${number}</text>` +
    `<path d="M13 49.4 H47 M30 49.4 V76 ${rows.map((y) => `M13 ${n(y + 3.1)} H47`).join(' ')}" ${style('none', DEEP_CARD, 0.8)}/>` +
    `<path d="${rows.map((y) => `M17 ${y} H26 M34 ${y} H43`).join(' ')}" ${style('none', STAMP, 1.8)}/>`
  );
}

// ------------------------------------------------------ everything else

// The shoulders of a coat, across the foot, from y down, and its colour.
const shoulders = (y, fill) => `<path d="M5 80 C7 ${y + 7} 17 ${y} 30 ${y} C43 ${y} 53 ${y + 7} 55 80 Z" ${style(fill, INK, 1.4)}/>`;

// A face, round (cx, cy), and its eyes, dark by day and by night.
const face = (cx, cy, rx, ry) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${style(SKIN, INK, 1.3)}/>` +
  `<circle cx="${n(cx - rx * 0.4)}" cy="${n(cy - ry * 0.08)}" r="1.3" ${style(DARK)}/>` +
  `<circle cx="${n(cx + rx * 0.4)}" cy="${n(cy - ry * 0.08)}" r="1.3" ${style(DARK)}/>`;

// A shape outlined once, round all its parts together: each part drawn in
// ink a little larger, then in its colour.
const welded = (parts, fill, width = 2.8) => parts.map((d) => `<path d="${d}" ${style(INK, INK, width)}/>`).join('') + parts.map((d) => `<path d="${d}" ${style(fill)}/>`).join('');

// A jaw of a wrench round (hx, hy), R across, its mouth s either side of
// the way it opens, at deg degrees: from one corner of the mouth round the
// back to the other, in to the floor of the slot, round it and out again.
function jaw(hx, hy, R, s, deg) {
  const t = (deg * Math.PI) / 180;
  const [ux, uy, vx, vy] = [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t)];
  const d = Math.sqrt(R * R - s * s);
  const p = (a, b) => `${n(hx + ux * a + vx * b)} ${n(hy + uy * a + vy * b)}`;
  return `M${p(d, s)} A${R} ${R} 0 1 1 ${p(d, -s)} L${p(0, -s)} A${s} ${s} 0 0 0 ${p(0, s)} Z`;
}

const ART = {
  // A builder in his yellow hard hat, its ridge down the middle and its
  // brim all round, and his orange safety vest, its silver stripes, over a
  // blue work shirt.
  vampire: () =>
    shoulders(62, DENIM) +
    `<path d="M24.2 62 L30 69.6 L35.8 62 Z" ${style(SKIN, INK, 1)}/>` +
    `<path d="M5.4 80 C6.6 71 11.6 65 19 62.6 L24.4 64.4 V80 Z M54.6 80 C53.4 71 48.4 65 41 62.6 L35.6 64.4 V80 Z" ${style(ORANGE, INK, 1.2)}/>` +
    `<path d="M7.4 72.6 H24.4 M35.6 72.6 H52.6" ${style('none', INK, 3.6)}/>` +
    `<path d="M7.4 72.6 H24.4 M35.6 72.6 H52.6" ${style('none', LIGHT_STEEL, 2)}/>` +
    face(30, 51, 9, 10.2) +
    `<path d="M26.4 56.4 Q30 59 33.6 56.4" ${style('none', DARK, 1)}/>` +
    `<path d="M19.4 45 C19.4 34 24 28 30 28 C36 28 40.6 34 40.6 45 Z" ${style(YELLOW, INK, 1.3)}/>` +
    `<path d="M28 28.4 C27.6 34 27.6 40 28 45 H32 C32.4 40 32.4 34 32 28.4 Z" ${style(LIGHT_YELLOW, INK, 0.9)}/>` +
    `<path d="M22.4 40.4 C22.4 35.4 23.8 32 25.8 30.6" ${style('none', '#fff6cc', 1.3)}/>` +
    `<path d="M13.6 45.6 C13.6 43.2 46.4 43.2 46.4 45.6 C46.4 48 13.6 48 13.6 45.6 Z" ${style(YELLOW, INK, 1.2)}/>`,
  // A farmer in his straw hat, its band red, a stalk of straw in his
  // mouth, and his denim overalls, their brass buttons, over a red plaid
  // shirt.
  werewolf: () =>
    shoulders(62, RED) +
    `<path d="M9.6 70 H50.4 M7 76.4 H53 M14 66.6 V80 M46 66.6 V80" ${style('none', DEEP_RED, 1.3)}/>` +
    `<path d="M8.4 73.2 H51.6 M11 68 V80 M49 68 V80" ${style('none', '#f4b5a6', 0.8)}/>` +
    `<path d="M16.6 63.4 L22.6 68.6 M43.4 63.4 L37.4 68.6" ${style('none', INK, 4.4)}/>` +
    `<path d="M16.6 63.4 L22.6 68.6 M43.4 63.4 L37.4 68.6" ${style('none', DENIM, 2.6)}/>` +
    `<path d="M20.6 67 H39.4 V80 H20.6 Z" ${style(DENIM, INK, 1.2)}/>` +
    `<path d="M25 71 H35 V76.6 H25 Z" ${style('none', '#a9c3e2', 0.9, ';stroke-dasharray:1.2 1')}/>` +
    `<circle cx="22.8" cy="69" r="1.5" ${style(BRASS, INK, 0.7)}/><circle cx="37.2" cy="69" r="1.5" ${style(BRASS, INK, 0.7)}/>` +
    face(30, 51, 9, 10.2) +
    `<path d="M26.6 56.4 Q29.6 58.6 32.6 56.6" ${style('none', DARK, 1)}/>` +
    `<path d="M32.4 57.2 L45 52.6" ${style('none', INK, 2.6)}/>` +
    `<path d="M32.4 57.2 L45 52.6" ${style('none', STRAW, 1.3)}/>` +
    `<ellipse cx="30" cy="42.6" rx="23.4" ry="4.8" ${style(STRAW, INK, 1.3)}/>` +
    `<path d="M10.4 43.2 l3 0.8 M16.6 45.6 l3 0.4 M40.4 46 l3 -0.4 M46.6 44 l3 -0.8 M24.4 46.8 h3.2 M32.4 46.8 h3.2" ${style('none', DEEP_STRAW, 0.9)}/>` +
    `<path d="M19.4 42 C19.4 33 22.6 28.6 30 28.6 C37.4 28.6 40.6 33 40.6 42 Z" ${style(STRAW, INK, 1.3)}/>` +
    `<path d="M24.4 30.8 Q30 33.6 35.6 30.8" ${style('none', DEEP_STRAW, 1.1)}/>` +
    `<path d="M19.6 38.2 H40.4 V42 H19.6 Z" ${style(RED, INK, 0.9)}/>`,
  // A railroad engineer in his striped cap, blue and white, its bill
  // blue, his grey moustache, the red bandana knotted at his neck, and his
  // striped jacket.
  mummy: () =>
    shoulders(62, HICKORY) +
    `<path d="M9.6 72 V80 M13.8 68 V80 M18 65.4 V80 M42 65.4 V80 M46.2 68 V80 M50.4 72 V80" ${style('none', '#d3deee', 1)}/>` +
    `<path d="M20.4 61 H39.6 L30 74 Z" ${style(RED, INK, 1.2)}/>` +
    [[25, 63.8], [30, 66.6], [35, 63.8], [30, 70.6], [27.4, 67.8], [32.6, 67.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" ${style(PAPER)}/>`).join('') +
    face(30, 50.6, 9, 10.2) +
    `<path d="M24.4 55.4 C26.6 53.2 28.6 53.4 30 54.6 C31.4 53.4 33.4 53.2 35.6 55.4 C33.6 57.4 31.4 57 30 56 C28.6 57 26.4 57.4 24.4 55.4 Z" ${style('#8c9099', INK, 0.9)}/>` +
    `<path d="M18.4 43.4 C16.4 35 20.6 28.4 30 28.4 C39.4 28.4 43.6 35 41.6 43.4 Z" ${style(PAPER, INK, 1.3)}/>` +
    `<path d="M22 32.4 V43 M25.2 30.2 V43 M28.4 29.2 V43 M31.6 29.2 V43 M34.8 30.2 V43 M38 32.4 V43" ${style('none', HICKORY, 1.5)}/>` +
    `<path d="M18.4 43.4 C16.4 35 20.6 28.4 30 28.4 C39.4 28.4 43.6 35 41.6 43.4 Z" ${style('none', INK, 1.3)}/>` +
    `<circle cx="30" cy="28.6" r="1.6" ${style(HICKORY, INK, 0.8)}/>` +
    `<path d="M16.8 42.4 C21 48.4 39 48.4 43.2 42.4 C38.4 44.8 21.6 44.8 16.8 42.4 Z" ${style(HICKORY, INK, 1.2)}/>`,
  // A riveter in her red bandana, its white polka dots, knotted on top,
  // her dark curls under it, her blue work shirt, its collar open, her
  // sleeve rolled up and her arm raised, fist clenched.
  zombie: () =>
    shoulders(62, CHAMBRAY) +
    `<path d="M22.6 62.4 L27.4 69.6 L30 63.2 Z M37.4 62.4 L32.6 69.6 L30 63.2 Z" ${style(LIGHT_CHAMBRAY, INK, 1)}/>` +
    `<path d="M10.4 71 C9.4 62 9.6 53 11 45.6" ${style('none', INK, 9.6)}/>` +
    `<path d="M10.4 71 C9.4 62 9.6 53 11 45.6" ${style('none', SKIN, 7.2)}/>` +
    `<path d="M4.6 72 C6.6 68.4 13.4 67.8 15.6 71 L16 76.4 C12.4 73.8 7.4 74.2 5 76.6 Z" ${style(LIGHT_CHAMBRAY, INK, 1.1)}/>` +
    `<path d="M5.4 43.8 C5 38.6 7.6 35.4 11 35.4 C14.6 35.4 16.8 38.4 16.2 43.4 C15.8 46.6 13.2 48.2 10.6 48.2 C8 48.2 5.8 46.8 5.4 43.8 Z" ${style(SKIN, INK, 1.2)}/>` +
    `<path d="M7.4 39.4 Q9 38 10.6 39.4 M10.8 39.2 Q12.4 37.8 14 39.2" ${style('none', '#c98d68', 1)}/>` +
    face(30, 51, 9, 10.2) +
    `<path d="M26.6 56.2 Q30 59.2 33.4 56.2 Q30 57.4 26.6 56.2 Z" ${style('#c0303a', '#c0303a', 1)}/>` +
    `<path d="M21.2 46.6 C20.4 42.4 21.8 40.2 23.8 40.6 C24.4 38.8 26.8 38.6 27.8 40.2 C28.8 38.6 31.2 38.6 32.2 40.2 C33.2 38.6 35.6 38.8 36.2 40.6 C38.2 40.2 39.6 42.4 38.8 46.6 C36.2 43.6 23.8 43.6 21.2 46.6 Z" ${style(HAIR, INK, 0.9)}/>` +
    `<path d="M19.8 44 C18.6 34 23 28.8 30 28.8 C37 28.8 41.4 34 40.2 44 C37.4 40.6 22.6 40.6 19.8 44 Z" ${style(RED, INK, 1.3)}/>` +
    [[24, 34.6], [30, 32.6], [36, 34.6], [26.6, 38.6], [33.4, 38.6], [22.2, 40.6], [37.8, 40.6], [30, 36.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" ${style(PAPER)}/>`).join('') +
    `<path d="M30 30 C26 25 24 22 26.4 20.6 C28.4 19.6 30 23 30 30 Z M30 30 C34 25 36 22 33.6 20.6 C31.6 19.6 30 23 30 30 Z" ${style(RED, INK, 1.1)}/>` +
    `<circle cx="30" cy="30" r="2.3" ${style(RED, INK, 1)}/>`,
  // A red toolbox, its steel handle and latches, the seam of its lid and
  // the ribs pressed along its side.
  lantern: () =>
    `<ellipse cx="30" cy="72.8" rx="26" ry="2.6" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<path d="M19 38 V33 C19 26.6 41 26.6 41 33 V38" ${style('none', INK, 5.4)}/>` +
    `<path d="M19 38 V33 C19 26.6 41 26.6 41 33 V38" ${style('none', LIGHT_STEEL, 3.2)}/>` +
    `<path d="M16.2 35.4 H21.8 V40 H16.2 Z M38.2 35.4 H43.8 V40 H38.2 Z" ${style(STEEL, INK, 1)}/>` +
    `<path d="M6.4 40.6 C6.4 39 7.4 38.2 9 38.2 H51 C52.6 38.2 53.6 39 53.6 40.6 V48 H6.4 Z" ${style(RED, INK, 1.4)}/>` +
    `<path d="M7.4 48 H52.6 V68.4 C52.6 70 51.6 71 50 71 H10 C8.4 71 7.4 70 7.4 68.4 Z" ${style(RED, INK, 1.4)}/>` +
    `<path d="M9.8 41.2 H50.2" ${style('none', LIGHT_RED, 1.3)}/>` +
    `<path d="M10.6 56 H49.4 M10.6 62.6 H49.4" ${style('none', DEEP_RED, 1.4)}/>` +
    `<path d="M10.6 57.6 H49.4 M10.6 64.2 H49.4" ${style('none', LIGHT_RED, 0.9)}/>` +
    `<path d="M12.6 44 H18 V52.4 H12.6 Z M42 44 H47.4 V52.4 H42 Z" ${style(STEEL, INK, 1)}/>` +
    `<path d="M15.3 48.6 V51 M44.7 48.6 V51" ${style('none', INK, 1.1)}/>`,
  // A green tractor, facing left: its big back wheel and its small front
  // one, their treads and their yellow hubs, its long bonnet and its
  // grille, its exhaust pipe puffing, its seat and steering wheel, and
  // the mudguard over its back wheel.
  brew: () => {
    const lugs = (cx, cy, r0, r1, count) =>
      Array.from({ length: count }, (_, k) => {
        const a = (k * 2 * Math.PI) / count;
        return `M${n(cx + r0 * Math.cos(a))} ${n(cy + r0 * Math.sin(a))} L${n(cx + r1 * Math.cos(a))} ${n(cy + r1 * Math.sin(a))}`;
      }).join(' ');
    return (
      `<ellipse cx="31" cy="73" rx="27" ry="2.4" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
      `<circle cx="20.4" cy="22.4" r="3.2" ${style('#b9bcc4', 'none', 0, ';opacity:0.75')}/>` +
      `<circle cx="25" cy="17.4" r="2.4" ${style('#b9bcc4', 'none', 0, ';opacity:0.6')}/>` +
      `<circle cx="29.6" cy="14" r="1.7" ${style('#b9bcc4', 'none', 0, ';opacity:0.45')}/>` +
      `<path d="M16.4 45 V28.6" ${style('none', INK, 3.8)}/>` +
      `<path d="M16.4 45 V28.6" ${style('none', STEEL, 2.2)}/>` +
      `<path d="M14.4 26.4 H18.4 V29.4 H14.4 Z" ${style(DARK, INK, 0.9)}/>` +
      `<path d="M31 45 L27.6 37.6" ${style('none', INK, 2)}/>` +
      `<ellipse cx="27" cy="36.8" rx="5" ry="1.8" transform="rotate(-18 27 36.8)" ${style('none', INK, 1.7)}/>` +
      `<path d="M38 40 V36.4 H44 V30.6 C44 29.6 44.6 29 45.6 29 H46.4 C47.4 29 48 29.6 48 30.6 V40 Z" ${style(DARK, INK, 1)}/>` +
      `<path d="M5.6 46.6 C5.6 45 6.6 44 8.2 44 H38 V58 H5.6 Z" ${style(GREEN, INK, 1.4)}/>` +
      `<path d="M10 48.2 H34" ${style('none', YELLOW, 1.6)}/>` +
      `<path d="M5.6 46.4 H9.6 V57.6 H5.6 Z" ${style(DARK, INK, 1)}/>` +
      `<path d="M6.6 49 H8.6 M6.6 51.4 H8.6 M6.6 53.8 H8.6 M6.6 56.2 H8.6" ${style('none', STEEL, 0.9)}/>` +
      `<path d="M10 58 H27 V63 H13 Z" ${style(DEEP_GREEN, INK, 1.1)}/>` +
      `<path d="M23.4 58 A17.2 17.2 0 0 1 56.6 54.4 L53.2 55 A13.8 13.8 0 0 0 26.6 58 Z" ${style(GREEN, INK, 1.3)}/>` +
      `<circle cx="40" cy="58.2" r="13.4" ${style(DARK, INK, 1.3)}/>` +
      `<path d="${lugs(40, 58.2, 10.6, 13, 18)}" ${style('none', '#555a64', 1.8)}/>` +
      `<circle cx="40" cy="58.2" r="7.6" ${style(YELLOW, INK, 1.2)}/>` +
      `<circle cx="40" cy="58.2" r="2.8" ${style(DEEP_BRASS, INK, 0.9)}/>` +
      `<circle cx="13.6" cy="64.4" r="8" ${style(DARK, INK, 1.2)}/>` +
      `<path d="${lugs(13.6, 64.4, 5.8, 7.6, 12)}" ${style('none', '#555a64', 1.4)}/>` +
      `<circle cx="13.6" cy="64.4" r="4.2" ${style(YELLOW, INK, 1)}/>` +
      `<circle cx="13.6" cy="64.4" r="1.4" ${style(DEEP_BRASS, INK, 0.8)}/>`
    );
  },
  // A white work glove, its four fingers and its thumb, their seams
  // stitched, and its knit cuff, ribbed, a blue band round it.
  ghost: () => {
    const finger = (x, top, w, turn) =>
      `<path d="M${x} 46 V${n(top + w / 2)} A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w)} ${n(top + w / 2)} V46 Z" transform="rotate(${turn} ${n(x + w / 2)} 46)" ${style(PAPER, INK, 1.3)}/>`;
    return (
      finger(11.6, 23.6, 7.6, -8) +
      finger(18.8, 14.4, 8.2, -3) +
      finger(26.6, 10.4, 8.4, 1) +
      finger(34.6, 14, 8.2, 5) +
      `<path d="M12.2 42.4 C11.2 50 12.6 57 15.4 61.6 H40.6 C42.6 57 44.4 50 43.6 41.4 C36 38.8 20 38.8 12.2 42.4 Z" ${style(PAPER, INK, 1.3)}/>` +
      `<path d="M41.2 60.4 C44 55 45.6 49.6 47.6 43.6 C48.8 40 50.4 36.8 53 36.2 C55.8 35.6 57.6 38 57 41.2 C56 46.6 53 53 48.6 59.6 Z" ${style(PAPER, INK, 1.3)}/>` +
      `<path d="M22.4 44.6 C22.8 49.6 22.6 54.4 21.8 58.4 M30.4 44 V58.6 M46.6 56.4 C48.6 51 50.6 45.6 52.8 40.4" ${style('none', '#aab4c0', 1, ';stroke-dasharray:1.4 1.2')}/>` +
      `<path d="M44.2 54.4 C42.8 56.2 41.8 58 41.2 60.4" ${style('none', INK, 1)}/>` +
      `<path d="M14.6 60.8 H41.4 V76.8 H14.6 Z" ${style(PAPER, INK, 1.3)}/>` +
      `<path d="${[17.6, 20.6, 23.6, 26.6, 29.6, 32.6, 35.6, 38.6].map((x) => `M${x} 69 V75.8 M${x} 61.8 V63.4`).join(' ')}" ${style('none', '#aab4c0', 0.9)}/>` +
      `<path d="M14.6 64.4 H41.4 V67.8 H14.6 Z" ${style(BLUE, INK, 0.9)}/>`
    );
  },
  // A wrench, steel, open at both ends, its jaws set at a slant as an
  // open-ended wrench's are, a glint down its shaft.
  nightshade: () =>
    `<g transform="translate(30 44) rotate(52)">` +
    welded([jaw(-25.4, 0, 8.6, 3.8, 195), jaw(25.4, 0, 7.4, 3.2, 15), 'M-21 -3.6 L21 -3 V3 L-21 3.6 Z'], STEEL) +
    `<path d="M-15.6 -1.2 L15.6 -1" ${style('none', LIGHT_STEEL, 1.4)}/>` +
    `<path d="M-13 1.4 H13" ${style('none', DEEP_STEEL, 0.9)}/>` +
    `</g>`,
  // A handsaw, its steel blade toothed along its edge, and its wooden
  // handle, open to grip, held on with two brass rivets.
  foxglove: () => {
    const [x0, y0, x1, y1] = [-29, 1.4, 13, 8.6];
    const teeth = [];
    for (let k = 15; k >= 0; k--) teeth.push(`${n(x0 + ((x1 - x0) * k) / 15)} ${n(y0 + ((y1 - y0) * k) / 15 + (k % 2 ? 2.4 : 0))}`);
    return (
      `<g transform="translate(29 45) rotate(36)">` +
      `<path d="M-29.6 -4.6 H14 V${y1} L${teeth.join(' L')} Q-31.6 -1.6 -29.6 -4.6 Z" ${style(STEEL, INK, 1.2)}/>` +
      `<path d="M-26 -2.8 H8" ${style('none', LIGHT_STEEL, 1.3)}/>` +
      `<path d="M10 -9 C18 -12.6 27 -11 29.4 -3.6 C31.6 3.4 29.6 11 23 13.6 L10.4 12.6 C9.4 6 9.4 -3 10 -9 Z" ${style(WOOD, INK, 1.3)}/>` +
      `<path d="M15.6 -4.6 C19.6 -6.8 24 -5.6 24.4 -1.2 C24.8 3 23 6.6 19.6 7.6 H15.6 Z" ${style('var(--face-1)', INK, 1.1)}/>` +
      `<path d="M12.6 -7.4 C17.6 -9.8 24 -9.4 26.6 -5" ${style('none', '#e7b77c', 1)}/>` +
      `<circle cx="12.6" cy="-5" r="1.3" ${style(BRASS, INK, 0.7)}/><circle cx="12.6" cy="9.4" r="1.3" ${style(BRASS, INK, 0.7)}/>` +
      `</g>`
    );
  },
  // A screwdriver: its flat tip, its steel shaft, and its yellow handle,
  // fluted for the grip, a glint along it.
  hemlock: () =>
    `<g transform="translate(30 44) rotate(50)">` +
    `<path d="M-31 -1 L-26 -2.6 V2.6 L-31 1 Z" ${style(STEEL, INK, 1.1)}/>` +
    `<path d="M-26.4 -2 H3 V2 H-26.4 Z" ${style(STEEL, INK, 1.1)}/>` +
    `<path d="M-22 -0.7 H1" ${style('none', LIGHT_STEEL, 0.9)}/>` +
    `<path d="M2 -3.8 H7.6 V3.8 H2 Z" ${style(STEEL, INK, 1)}/>` +
    `<path d="M7 -6.2 C7 -7.4 8.2 -8 10 -8 H27 C31 -8 33.4 -4.4 33.4 0 C33.4 4.4 31 8 27 8 H10 C8.2 8 7 7.4 7 6.2 Z" ${style(YELLOW, INK, 1.3)}/>` +
    `<path d="M11 -3.6 H28 M11 0 H29.6 M11 3.6 H28" ${style('none', DEEP_BRASS, 1.1)}/>` +
    `<path d="M11 -5.8 H27" ${style('none', '#fff4c0', 1.1)}/>` +
    `</g>`,
  // A pair of pliers, steel, their jaws shut, ridged to grip, the rivet
  // they turn on, and their handles in red grips.
  wolfsbane: () => {
    const grip = 'M20.4 52 C18.6 60 16.2 68 12.6 76.4 Q13 79 16.4 79.4 Q19.4 79.6 20.4 77.4 C23.4 68.6 25.6 60.4 27.6 52.6 Z';
    return (
      welded(
        [
          'M25.6 33 C25 23 26.8 14 29.2 7.4 H30.8 C33.2 14 35 23 34.4 33 Z',
          'M24 35 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z',
          'M25.4 37 C22 50 17.6 62 13.4 76 L19.6 77.4 C23 64 26.6 52 30.4 41 Z',
          'M34.6 37 C38 50 42.4 62 46.6 76 L40.4 77.4 C37 64 33.4 52 29.6 41 Z',
        ],
        STEEL,
      ) +
      `<path d="M30 8.6 V29.6" ${style('none', INK, 1)}/>` +
      `<path d="M27.2 14 H32.8 M26.8 18 H33.2 M26.4 22 H33.6" ${style('none', DEEP_STEEL, 0.9)}/>` +
      `<path d="M27.4 26.6 C27.2 20 28 14 29.2 10" ${style('none', LIGHT_STEEL, 1)}/>` +
      `<path d="${grip}" ${style(RED, INK, 1.2)}/>` +
      `<path d="${grip}" transform="translate(60 0) scale(-1 1)" ${style(RED, INK, 1.2)}/>` +
      `<circle cx="30" cy="35" r="2.6" ${style(LIGHT_STEEL, INK, 1)}/>`
    );
  },
  // A sandwich, cut corner to corner: its top, the crust round its two
  // outer edges, and at the cut, lettuce, ham and cheese between its
  // slices, the crust at each end; and a cocktail pick, its frill red,
  // holding it together.
  'new-moon': () =>
    `<ellipse cx="30" cy="69.4" rx="26" ry="2.4" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<path d="M31.6 34 L29.6 14.6" ${style('none', INK, 2.2)}/>` +
    `<path d="M31.6 34 L29.6 14.6" ${style('none', '#e9d3a8', 1)}/>` +
    `<path d="M6.4 44 L34 26 L53.6 44 Z" ${style(CRUST, INK, 1.3)}/>` +
    `<path d="M12.2 44 L33.8 29.6 L49 44 Z" ${style(BREAD)}/>` +
    `<path d="M6.4 44 H53.6 V51 H6.4 Z" ${style(BREAD, INK, 1.2)}/>` +
    `<path d="M4.8 52.2 C6.4 49.6 8.4 53.4 10.4 51.2 C12.4 49 14.4 53 16.6 50.8 C18.8 48.8 20.6 53 23 50.8 C25.2 48.8 27 53 29.4 50.8 C31.6 48.8 33.4 53 35.8 50.8 C38 48.8 39.8 53 42.2 50.8 C44.4 48.8 46.2 53 48.6 50.8 C50.6 49 52.8 52.8 55.2 51 L54 55 H6 Z" ${style(LEAF, INK, 1.1)}/>` +
    `<path d="M6.2 54.6 H53.8 V58 H6.2 Z" ${style('#f29a9a', INK, 1)}/>` +
    `<path d="M6.2 58 H53.8 L56.6 61.6 L53.8 60.8 V61 H6.2 Z" ${style('#f7cd3c', INK, 1)}/>` +
    `<path d="M6.4 61 H53.6 V65.6 C53.6 66.8 52.8 67.6 51.6 67.6 H8.4 C7.2 67.6 6.4 66.8 6.4 65.6 Z" ${style(BREAD, INK, 1.2)}/>` +
    `<path d="M6.4 44.6 V50.6 M53.6 44.6 V50.6 M6.4 61.4 V66 M53.6 61.4 V66" ${style('none', CRUST, 2.4)}/>` +
    `<path d="M29.6 15.6 L25.4 12.6 L26.4 16.4 L22.6 15.2 L25 18.2 L29.8 17.4 Z M29.6 15.6 L33.6 12.4 L32.8 16.2 L36.6 15 L34.2 18.2 L29.8 17.4 Z" ${style(RED, INK, 0.8)}/>`,
  // A red apple, its stem and a leaf, a glint on its cheek.
  'waxing-moon': () =>
    `<path d="M30 30 C24 25 13 25.4 9.6 35 C6.6 43.6 9 56 14.6 64.4 C19 71 24.6 73.6 30 70.4 C35.4 73.6 41 71 45.4 64.4 C51 56 53.4 43.6 50.4 35 C47 25.4 36 25 30 30 Z" ${style('#d6342c', INK, 1.4)}/>` +
    `<path d="M30.2 31 C29.8 26 30.6 21.4 33.2 17.4" ${style('none', INK, 3)}/>` +
    `<path d="M30.2 31 C29.8 26 30.6 21.4 33.2 17.4" ${style('none', '#7a4a22', 1.6)}/>` +
    `<path d="M32.6 22.6 C35.2 16.2 42 14.6 46.6 16.2 C44.6 21.8 38 24.8 32.6 22.6 Z" ${style(LEAF, INK, 1.1)}/>` +
    `<path d="M33.8 21.6 C37.2 19.6 40.6 18.2 44 17.2" ${style('none', '#26663a', 0.9)}/>` +
    `<path d="M15.6 42 C16.2 37.6 18.8 34.6 22.4 33.6" ${style('none', '#ffffff', 2.2, ';opacity:0.7')}/>`,
  // A thermos: its cup for a lid, red, its steel bands, its blue flask, a
  // plaid band round it, and its handle.
  'full-moon': () =>
    `<ellipse cx="30" cy="75.4" rx="17" ry="2" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<path d="M42.6 37 C50.6 37 50.6 60 42.6 60" ${style('none', INK, 4.6)}/>` +
    `<path d="M42.6 37 C50.6 37 50.6 60 42.6 60" ${style('none', BLUE, 2.6)}/>` +
    `<path d="M17 30 C17 28.4 18 27.4 19.6 27.4 H40.4 C42 27.4 43 28.4 43 30 V70.6 C43 72.6 41.6 74 39.6 74 H20.4 C18.4 74 17 72.6 17 70.6 Z" ${style(BLUE, INK, 1.4)}/>` +
    `<path d="M17 30.2 H43 V33.8 H17 Z M17 67.2 H43 V70.8 H17 Z" ${style(STEEL, INK, 1)}/>` +
    `<path d="M17 44 H43 V56.4 H17 Z" ${style(PAPER, INK, 1)}/>` +
    `<path d="M17 47.2 H43 M17 53.2 H43 M22.4 44 V56.4 M30 44 V56.4 M37.6 44 V56.4" ${style('none', RED, 1.6)}/>` +
    `<path d="M17 50.2 H43" ${style('none', DEEP_GREEN, 0.8)}/>` +
    `<path d="M21 36.6 V41 M21 59.4 V64" ${style('none', '#ffffff', 1.6, ';opacity:0.6')}/>` +
    `<path d="M18.8 15 H41.2 L40 25.8 C40 26.8 39.4 27.4 38.4 27.4 H21.6 C20.6 27.4 20 26.8 20 25.8 Z" ${style(RED, INK, 1.4)}/>` +
    `<path d="M18 12 H42 V15.4 H18 Z" ${style(RED, INK, 1.2)}/>` +
    `<path d="M20.8 19.4 H39.2 M21.2 23 H38.8" ${style('none', DEEP_RED, 1)}/>` +
    `<path d="M22.6 13.6 H37.4" ${style('none', LIGHT_RED, 1)}/>`,
  // A chocolate chip cookie, golden, a bite out of it and the crumbs
  // beside it.
  'waning-moon': () => {
    const [cx, cy, R] = [30, 45, 22];
    const at = (deg, r = R) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
    const p = ([x, y]) => `${n(x)} ${n(y)}`;
    const bite = [at(-74), at(-52, R - 4.6), at(-31, R - 4.6), at(-10)];
    const d = `M${p(bite[3])} A${R} ${R} 0 1 1 ${p(bite[0])}` + bite.slice(1).map((q) => ` A6.4 6.4 0 0 0 ${p(q)}`).join('') + ' Z';
    const chips = [[20.4, 33.4, 20], [29, 30.6, -30], [27, 41, 10], [16.6, 47, -20], [37.4, 47.4, 40], [25, 56, 0], [43.6, 56.4, -40], [33.4, 62, 20], [18.6, 60, 30], [36, 37.4, -10]];
    return (
      `<ellipse cx="30" cy="69.6" rx="21" ry="2.2" ${style(DARK, 'none', 0, ';opacity:0.2')}/>` +
      `<path d="${d}" ${style(COOKIE, INK, 1.4)}/>` +
      `<circle cx="${cx}" cy="${cy}" r="17.6" ${style('none', '#e9bd7c', 1.4, ';opacity:0.8')}/>` +
      chips.map(([x, y, t]) => `<path d="M${n(x - 2.6)} ${y} C${n(x - 2.4)} ${n(y - 2.2)} ${n(x + 1.8)} ${n(y - 2.6)} ${n(x + 2.6)} ${n(y - 0.4)} C${n(x + 3)} ${n(y + 1.8)} ${n(x - 1)} ${n(y + 2.6)} ${n(x - 2.6)} ${y} Z" transform="rotate(${t} ${x} ${y})" ${style(CHIP, INK, 0.6)}/>`).join('') +
      `<circle cx="50.6" cy="27.6" r="1.2" ${style(COOKIE, INK, 0.6)}/><circle cx="54.2" cy="32.4" r="0.9" ${style(COOKIE, INK, 0.6)}/>`
    );
  },
  // Overtime: a time card punched late, its last punch red, before the
  // time clock's dial, its hands at ten to midnight, and the moon up.
  'lost-soul': () => {
    const rows = [40, 47, 54, 61, 68];
    return (
      `<g transform="rotate(-9 25 50)">` +
      `<path d="M9 18 H41 V78 H9 Z" ${style(CARD, INK, 1.3)}/>` +
      `<path d="M9 18 H41 V27 H9 Z" ${style(DEEP_CARD, INK, 1.1)}/>` +
      `<path d="M13 22.6 H27" ${style('none', INK, 1.1)}/>` +
      `<path d="M9 33.4 H41 M25 33.4 V78 ${rows.map((y) => `M9 ${y + 3.4} H41`).join(' ')}" ${style('none', DEEP_CARD, 0.8)}/>` +
      `<path d="${rows.slice(0, -1).map((y) => `M12.6 ${y} H21.6 M28.4 ${y} H37.4`).join(' ')} M12.6 68 H21.6" ${style('none', STAMP, 1.8)}/>` +
      `<path d="M27.6 68 H38.4" ${style('none', LATE, 2.6)}/>` +
      `</g>` +
      `<circle cx="42.6" cy="24.6" r="13" ${style(DEEP_STEEL, INK, 1.4)}/>` +
      `<circle cx="42.6" cy="24.6" r="10.4" ${style(PAPER, INK, 1)}/>` +
      `<path d="M42.6 15.6 V17.6 M51.6 24.6 H49.6 M42.6 33.6 V31.6 M33.6 24.6 H35.6" ${style('none', INK, 1.3)}/>` +
      `<path d="M42.6 24.6 L41.9 17.8 M42.6 24.6 L35.9 20.7" ${style('none', DARK, 1.6)}/>` +
      `<circle cx="42.6" cy="24.6" r="1.3" ${style(LATE)}/>` +
      `<path d="M13.6 5.4 A6 6 0 1 0 19.8 13.6 A4.8 4.8 0 1 1 13.6 5.4 Z" ${style(YELLOW, INK, 1)}/>`
    );
  },
};
