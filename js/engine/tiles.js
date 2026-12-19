// The 144 tiles of a set: 42 faces, and which of them match.
//
// Eyes, bones and graves stand in for dots, bamboo and characters, and the
// monsters for the four winds. The jack-o'-lantern, witch's brew and ghost
// take the places of the red, green and white dragons, the poison garden the
// flowers' and the moons the seasons'. Any two flowers match, and any two
// moons; every other face matches only itself. Those are Halloween's names:
// other sets draw and name the same faces their own way, as Thanksgiving's
// does (thanksgiving-faces.js), and match them just the same.

const NUMBERS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const SUITS = [
  ['eyes', 'Eyes'],
  ['bones', 'Bones'],
  ['graves', 'Graves'],
];
const MONSTERS = [
  ['vampire', 'Vampire', 'E'],
  ['werewolf', 'Werewolf', 'S'],
  ['mummy', 'Mummy', 'W'],
  ['zombie', 'Zombie', 'N'],
];
const DRAGONS = [
  ['lantern', "Jack-o'-lantern"],
  ['brew', "Witch's brew"],
  ['ghost', 'Ghost'],
];
const FLOWERS = [
  ['nightshade', 'Nightshade'],
  ['foxglove', 'Foxglove'],
  ['hemlock', 'Hemlock'],
  ['wolfsbane', 'Wolfsbane'],
];
const MOONS = [
  ['new-moon', 'New moon'],
  ['waxing-moon', 'Waxing moon'],
  ['full-moon', 'Full moon'],
  ['waning-moon', 'Waning moon'],
];

// Each face has an id, a key, a name, its group, the small index printed in
// its corner, and its kind: faces of one kind match each other.
export const FACES = [];
export const KINDS = [];

function kind(key, name) {
  const k = { id: KINDS.length, key, name, faces: [] };
  KINDS.push(k);
  return k;
}

function face(k, key, name, group, index) {
  const f = { id: FACES.length, key, name, group, index, kind: k.id };
  FACES.push(f);
  k.faces.push(f.id);
}

for (const [suit, title] of SUITS) {
  NUMBERS.forEach((number, n) => {
    const key = `${suit}-${n + 1}`;
    const name = `${number} of ${title}`;
    face(kind(key, name), key, name, suit, String(n + 1));
  });
}
for (const [key, name, index] of MONSTERS) face(kind(key, name), key, name, 'monster', index);
for (const [key, name] of DRAGONS) face(kind(key, name), key, name, 'dragon', '');
const flower = kind('flower', 'Flower');
FLOWERS.forEach(([key, name], n) => face(flower, key, name, 'flower', String(n + 1)));
const moon = kind('moon', 'Moon');
MOONS.forEach(([key, name], n) => face(moon, key, name, 'moon', String(n + 1)));

// The kinds a set is made of. One more face is never dealt: a tile left
// without a partner when the tiles turn over at midnight wakes as a lost
// soul, and lost souls match each other.
export const SET = KINDS.slice();
const lost = kind('lost', 'Lost soul');
face(lost, 'lost-soul', 'Lost soul', 'soul', '');

export const FACE = Object.fromEntries(FACES.map((f) => [f.key, f.id]));
export const MATCH = Int8Array.from(FACES, (f) => f.kind);

// The suit of each kind: eyes, bones or graves, as Halloween's names them
// (Ornaments, Candy Canes and Presents on Christmas's tiles), or null for the
// winds, the dragons, the flowers and the moons, which are of none.
export const SUIT = KINDS.map((k) => (SUITS.some(([suit]) => suit === FACES[k.faces[0]].group) ? FACES[k.faces[0]].group : null));
export const GHOST = FACE.ghost;
export const LANTERN = FACE.lantern;
export const LOST = FACE['lost-soul'];

// The pairs a deal is made from: n of the 72 pairs in a full set. A board of
// fewer than 144 tiles takes one pair of every kind before any kind twice, so
// a small board still shows the whole set; or, whole, both pairs of every
// kind it takes, as many kinds as that needs, so that every kind on the
// board has two pairs.
export function dealPairs(r, n, whole = false) {
  if (n > 72) throw new Error(`A set has 72 pairs, not ${n}`);
  const first = [];
  const second = [];
  for (const k of SET) {
    if (k.faces.length === 1) {
      const f = k.faces[0];
      first.push([f, f]);
      second.push([f, f]);
    } else {
      const [a, b, c, d] = r.shuffle(k.faces.slice());
      first.push([a, b]);
      second.push([c, d]);
    }
  }
  if (whole) return r.shuffle([...first.keys()]).slice(0, Math.ceil(n / 2)).flatMap((k) => [first[k], second[k]]).slice(0, n);
  return r.shuffle(first).concat(r.shuffle(second)).slice(0, n);
}
