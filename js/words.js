// The words a board is told in, in its holiday's own: its treats, and its
// turning over. A holiday's own boards speak its words wherever they are
// played; a board outside them all speaks those of the tiles it wears: the
// turtle its own pond's, and one of the night's played by its address the
// holiday chosen's: no black cats at Christmas.

// The treats a board gives, in its own words. The game knows them as
// candle, key and cat: a free hint, a blocked tile freed, and a free
// shuffle. Each holiday's tiles bring their own, left by the pairs that
// leave treats, the jack-o'-lanterns, as each set draws them:
//
// - Halloween's candle, skeleton key and black cat, which the
//   jack-o'-lanterns leave;
// - the gifts friends bring at Thanksgiving, a tip, a saved seat and
//   musical chairs, from the potluck's dishes on Friendsgiving and from the
//   turkeys elsewhere;
// - Christmas's star, Santa's key and sleigh ride, in the stockings;
// - New Year's sparkler, party popper and rattle, the party hats' party
//   favours;
// - Groundhog Day's sunshine, warm spell and gust of wind, the suns' change
//   in the weather;
// - Valentine's matchmaker, key to your heart and speed dating, the
//   boxes of chocolates' sweet surprises;
// - April Showers' rainbow, seedling and spring shower, the splashes of
//   luck that rain boots splash up;
// - the Start of Spring's kite, lamb and March gust, the robins' gifts of
//   the spring;
// - the beach season's lifeguard, sand crab and wave, the gifts of summer
//   that pails and spades bring;
// - Independence Day's Uncle Sam, fire hose and drum roll, the gifts of
//   the Fourth that fire engines bring;
// - Labor Day's foreman, claw hammer and coffee break, from its toolboxes;
// - the Start of Fall's farmer, orchard ladder and hayride, from its red
//   barns;
// - and the turtle's own, from its pond: a firefly, a frog and a ripple,
//   brought by the koi.
//
// For each: its icon, which a tile freed by its key wears too; its name, as
// a toast gives it when one comes; its button on the card when no pairs are
// left; what it does, for a player who taps one with none in hand, and
// where they come from; what it says when used; and its key's name, for
// when the key can't be used.
const POTLUCK = {
  icons: { candle: '💬', key: '🪑', cat: '🎶' },
  names: { candle: 'a tip, to show you a match', key: 'a saved seat, to free a blocked tile', cat: 'musical chairs, for a free shuffle' },
  buttons: { key: 'Saved seat', cat: 'Musical chairs' },
  help: { candle: "A friend's tip shows you a match, for free.", key: 'A saved seat frees one blocked tile.', cat: 'Musical chairs shuffles the tiles for free.' },
  came: (name) => `A friend brought ${name}.`,
  from: () => 'Each pair of turkeys, green beans or mashed potatoes leaves a gift.',
  used: { candle: "A friend's tip: there's a match.", cat: 'Musical chairs: everyone moves round, a free shuffle.', key: 'Choose a blocked tile for the saved seat.' },
  keyName: 'saved seat',
};

export const GIFTS = {
  halloween: {
    icons: { candle: '🕯️', key: '🗝️', cat: '🐈‍⬛' },
    names: { candle: 'a candle, to show you a match', key: 'a skeleton key, to free a blocked tile', cat: 'a black cat, for a free shuffle' },
    buttons: { key: 'Skeleton key', cat: 'Black cat' },
    help: { candle: 'A candle shows you a match, for free.', key: 'A skeleton key frees one blocked tile.', cat: 'A black cat shuffles the tiles for free.' },
    came: (name) => `The jack-o'-lanterns left ${name}.`,
    from: (on) => (on ? "Each pair of jack-o'-lanterns leaves a treat." : 'Treats begin at 7 pm.'),
    used: { candle: 'The candle shows you a match, for free.', cat: 'The black cat knocks the tiles about: a free shuffle.', key: 'Choose a blocked tile for the skeleton key.' },
    keyName: 'key',
  },
  potluck: POTLUCK,
  thanksgiving: { ...POTLUCK, from: () => 'Each pair of turkeys leaves a gift.' },
  christmas: {
    icons: { candle: '⭐', key: '🗝️', cat: '🛷' },
    names: { candle: 'a star, to show you a match', key: "Santa's key, to free a blocked tile", cat: 'a sleigh ride, for a free shuffle' },
    buttons: { key: "Santa's key", cat: 'Sleigh ride' },
    help: { candle: 'A star shows you a match, for free.', key: "Santa's key frees one blocked tile.", cat: 'A sleigh ride shuffles the tiles for free.' },
    came: (name) => `In the stockings: ${name}.`,
    from: () => 'Each pair of stockings holds a gift.',
    used: { candle: 'The star shows you the way to a match, for free.', cat: 'The sleigh takes the tiles for a ride: a free shuffle.', key: "Choose a blocked tile for Santa's key." },
    keyName: 'key',
  },
  'new-year': {
    icons: { candle: '🎇', key: '🎉', cat: '🪇' },
    names: { candle: 'a sparkler, to show you a match', key: 'a party popper, to free a blocked tile', cat: 'a rattle, for a free shuffle' },
    buttons: { key: 'Party popper', cat: 'Rattle' },
    help: { candle: 'A sparkler lights up a match, for free.', key: 'A party popper pops one blocked tile free.', cat: 'A rattle shakes the tiles up, for free.' },
    came: (name) => `A party favour: ${name}.`,
    from: () => 'Each pair of party hats brings a party favour.',
    used: { candle: 'The sparkler lights up a match, for free.', cat: 'The rattle shakes the tiles up: a free shuffle.', key: 'Choose a blocked tile for the party popper.' },
    keyName: 'party popper',
  },
  groundhog: {
    icons: { candle: '☀️', key: '🌡️', cat: '🌬️' },
    names: { candle: 'sunshine, to show you a match', key: 'a warm spell, to free a blocked tile', cat: 'a gust of wind, for a free shuffle' },
    buttons: { key: 'Warm spell', cat: 'Gust of wind' },
    help: { candle: 'Sunshine shows you a match, for free.', key: 'A warm spell thaws one blocked tile free.', cat: 'A gust of wind blows the tiles about, for free.' },
    came: (name) => `The forecast: ${name}.`,
    from: () => 'Each pair of suns brings a change in the weather.',
    used: { candle: 'The sun comes out and shows you a match, for free.', cat: 'A gust of wind blows the tiles about: a free shuffle.', key: 'Choose a blocked tile for the warm spell.' },
    keyName: 'warm spell',
  },
  valentines: {
    icons: { candle: '💕', key: '🔑', cat: '⏱️' },
    names: { candle: 'a matchmaker, to show you a match', key: 'the key to your heart, to free a blocked tile', cat: 'speed dating, for a free shuffle' },
    buttons: { key: 'Key to your heart', cat: 'Speed dating' },
    help: { candle: 'A matchmaker shows you a match, for free.', key: 'The key to your heart frees one blocked tile.', cat: 'Speed dating shuffles the tiles for free.' },
    came: (name) => `A sweet surprise: ${name}.`,
    from: () => 'Each pair of boxes of chocolates hides a sweet surprise.',
    used: { candle: 'The matchmaker shows you a match, for free.', cat: 'The bell rings, and everyone moves on to someone new: a free shuffle.', key: 'Choose a blocked tile for the key to your heart.' },
    keyName: 'key',
  },
  showers: {
    icons: { candle: '🌈', key: '🌱', cat: '🌧️' },
    names: { candle: 'a rainbow, to show you a match', key: 'a seedling, to push a blocked tile free', cat: 'a spring shower, for a free shuffle' },
    buttons: { key: 'Seedling', cat: 'Spring shower' },
    help: { candle: 'A rainbow shows you a match, for free.', key: 'A seedling pushes up one blocked tile, free.', cat: 'A spring shower washes the tiles about, for free.' },
    came: (name) => `A splash of luck: ${name}.`,
    from: () => 'Each pair of rain boots splashes up a treat.',
    used: { candle: 'The rainbow points you to a match, for free.', cat: 'A spring shower washes the tiles about: a free shuffle.', key: 'Choose a blocked tile for the seedling to push free.' },
    keyName: 'seedling',
  },
  turtle: {
    icons: { candle: '✨', key: '🐸', cat: '🌊' },
    names: { candle: 'a firefly, to show you a match', key: 'a frog, to hop a blocked tile free', cat: 'a ripple, for a free shuffle' },
    buttons: { key: 'Frog', cat: 'Ripple' },
    help: { candle: 'A firefly lights up a match, for free.', key: 'A frog hops one blocked tile free.', cat: 'A ripple across the pond shuffles the tiles, for free.' },
    came: (name) => `From the pond: ${name}.`,
    from: () => 'Each pair of koi brings something from the pond.',
    used: { candle: 'The firefly lights up a match, for free.', cat: 'A ripple runs across the pond: a free shuffle.', key: 'Choose a blocked tile for the frog to hop free.' },
    keyName: 'frog',
  },
  spring: {
    icons: { candle: '🪁', key: '🐑', cat: '🌬️' },
    names: { candle: 'a kite, to spot you a match', key: 'a lamb, to nudge a blocked tile free', cat: 'a March gust, for a free shuffle' },
    buttons: { key: 'Lamb', cat: 'Gust' },
    help: { candle: 'A kite flies up and spots you a match, for free.', key: 'A lamb nudges one blocked tile free.', cat: 'A March gust blows the tiles about, for free.' },
    came: (name) => `A gift of the spring: ${name}.`,
    from: () => 'Each pair of robins brings a gift of the spring.',
    used: { candle: 'The kite spots you a match from up high, for free.', cat: 'A March gust blows the tiles about: a free shuffle.', key: 'Choose a blocked tile for the lamb to nudge free.' },
    keyName: 'lamb',
  },
  summer: {
    icons: { candle: '🛟', key: '🦀', cat: '🌊' },
    names: { candle: 'a lifeguard, to spot you a match', key: 'a sand crab, to nudge a blocked tile free', cat: 'a wave, for a free shuffle' },
    buttons: { key: 'Crab', cat: 'Wave' },
    help: { candle: 'A lifeguard spots you a match from the tower, for free.', key: 'A sand crab nudges one blocked tile free.', cat: 'A wave washes the tiles about, for free.' },
    came: (name) => `A gift of summer: ${name}.`,
    from: () => 'Each pair of pails and spades brings a gift of summer.',
    used: { candle: 'The lifeguard spots you a match from the tower, for free.', cat: 'A wave washes the tiles about: a free shuffle.', key: 'Choose a blocked tile for the sand crab to nudge free.' },
    keyName: 'crab',
  },
  independence: {
    icons: { candle: '🎩', key: '🚒', cat: '🥁' },
    names: { candle: 'Uncle Sam, to point you to a match', key: 'a fire hose, to wash a blocked tile free', cat: 'a drum roll, for a free shuffle' },
    buttons: { key: 'Fire hose', cat: 'Drum roll' },
    help: { candle: 'Uncle Sam points you to a match, for free.', key: 'A fire hose washes one blocked tile free.', cat: 'A drum roll marches the tiles about, for free.' },
    came: (name) => `A gift of the Fourth: ${name}.`,
    from: () => 'Each pair of fire engines brings a gift of the Fourth.',
    used: { candle: 'Uncle Sam wants you for this match, and points it out, for free.', cat: 'A drum roll, and the tiles march about: a free shuffle.', key: 'Choose a blocked tile for the fire hose to wash free.' },
    keyName: 'fire hose',
  },
  labor: {
    icons: { candle: '👷', key: '🔨', cat: '☕' },
    names: { candle: 'the foreman, to point you to a match', key: 'a claw hammer, to pry a blocked tile free', cat: 'a coffee break, for a free shuffle' },
    buttons: { key: 'Claw hammer', cat: 'Coffee break' },
    help: { candle: 'The foreman points you to a match, for free.', key: 'A claw hammer pries one blocked tile free.', cat: 'A coffee break shuffles the tiles for free.' },
    came: (name) => `On the job: ${name}.`,
    from: () => 'Each pair of toolboxes has something for the job.',
    used: { candle: 'The foreman points out a match, for free.', cat: 'Coffee break! Everyone downs tools, and the tiles get moved about: a free shuffle.', key: 'Choose a blocked tile for the claw hammer to pry free.' },
    keyName: 'claw hammer',
  },
  fall: {
    icons: { candle: '🧑‍🌾', key: '🪜', cat: '🌾' },
    names: { candle: 'the farmer, to point you to a match', key: 'an orchard ladder, to reach a blocked tile', cat: 'a hayride, for a free shuffle' },
    buttons: { key: 'Orchard ladder', cat: 'Hayride' },
    help: { candle: 'The farmer points you to a match, for free.', key: 'An orchard ladder reaches one blocked tile and frees it.', cat: 'A hayride bumps the tiles about, for free.' },
    came: (name) => `From the farm: ${name}.`,
    from: () => 'Each pair of red barns brings something from the farm.',
    used: { candle: 'The farmer points out a match, for free.', cat: 'All aboard the hayride! The tiles bump about over the fields: a free shuffle.', key: 'Choose a blocked tile for the orchard ladder to reach.' },
    keyName: 'ladder',
  },
};

// How a board's turning over is told: Halloween's midnight, or its sunrise
// on a board that starts on its night side; the Sunday Scaries' sundown,
// when the weekend turns over to Monday and its lost souls are worries;
// Christmas's Twelfth Night, when the drummers drum, the tiles turn over,
// and its lost souls are lumps of coal, for the board that is left; New
// Year's midnight, on the 1, when the ball lands, the clock strikes twelve
// and the new year comes in, its lost souls sleepyheads who missed it;
// Valentine's question, on Be mine, when the ring comes out and the
// question is popped, its lost souls broken hearts; the turtle's dusk, on
// its pond, its lost souls shy turtles, tucked into their shells; April
// Showers' May morning, on May Day, when dawn breaks and April turns to
// May, its lost souls flowers that wilted; March's lamb, as it goes out
// like one, its lost souls snowmen that melted; the beach season's
// sunset, its lost souls flip-flops lost on the sand; Independence Day's
// fireworks, on its last board, when night falls over the town and the
// fireworks begin, its lost souls duds, firecrackers that fizzled; Labor
// Day's quitting time, on its last board, when the factory's whistle
// blows at the end of the day, its lost souls tiles kept on overtime; the
// Start of Fall's leaves turning, on its last board, when the maple turns
// from summer's green to fall's gold, its lost souls leaves still green,
// and its autumn, on a board in its tiles turning over outside its own,
// the leaves turning there too, though with no maple to turn gold its
// tiles turn over to the night; and Groundhog Day's forecast, on a board in its tiles turning over outside
// its own, when the groundhog comes out to look for his shadow, its lost
// souls shadows. For each: the clock in the top bar, before the turn and
// after; what its lost souls are; what it says at the turn, and three
// matches before; the moon's title; the score's words; the sound it
// rings, by its name in sound.js; and on New Year's and the Fourth,
// fireworks over the board: how long after the turn they go up, with the
// sound on, and what goes up.
export const TURNS = {
  midnight: {
    ahead: (n, night) => `${night ? '🕛' : '🌅'} <b>${n}</b> to ${night ? 'midnight' : 'sunrise'}`,
    after: (night) => (night ? '🌙 night' : '☀️ day'),
    soul: '👻',
    soulsAhead: 'Lost souls if the tiles turned over now',
    soulsWoke: 'Lost souls that woke',
    turned: (night) => (night ? 'Midnight! The tiles turn over.' : 'Sunrise! The tiles turn back to day.'),
    woke: (n) => (n ? `${n} lost ${n === 1 ? 'soul wakes' : 'souls wake'}: lost souls match each other.` : 'Not one lost soul.'),
    prompt: 'Three matches to midnight. Hold the moon to see the night side, and take pairs that match on both sides.',
    moon: 'Hold to see the night side (or hold Space)',
    score: { night: 'Midnight', day: 'Sunrise', souls: 'Lost souls', none: 'no lost souls' },
    ring: (night) => (night ? 'midnight' : 'sunrise'),
  },
  sundown: {
    ahead: (n) => `🌇 <b>${n}</b> to sundown`,
    after: () => '😟 Monday',
    soul: '😟',
    soulsAhead: 'Worries if the tiles turned over now',
    soulsWoke: 'Worries that woke',
    turned: () => "Sundown! The weekend's over, and the tiles turn over to Monday.",
    woke: (n) => (n ? `${n} ${n === 1 ? 'worry wakes' : 'worries wake'}: worries match each other.` : 'Not one worry.'),
    prompt: 'Three matches to sundown. Hold the moon to see Monday coming, and take pairs that match on both sides.',
    moon: "Hold to see Monday's side (or hold Space)",
    score: { night: 'Sundown', day: 'Sundown', souls: 'Worries', none: 'no worries' },
    ring: () => 'alarm',
  },
  twelfth: {
    ahead: (n) => `🌟 <b>${n}</b> to Twelfth Night`,
    after: () => '🎭 Twelfth Night',
    soul: '🪨',
    soulsAhead: 'Lumps of coal if the tiles turned over now',
    soulsWoke: 'Lumps of coal on the board',
    turned: () => 'Twelfth Night! The drummers drum, and the tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'tile turns' : 'tiles turn'} to coal: coal matches coal.` : 'Not one lump of coal.'),
    prompt: 'Three matches to Twelfth Night. Hold the moon to see the other side, and take pairs that match on both sides.',
    moon: "Hold to see Twelfth Night's side (or hold Space)",
    score: { night: 'Twelfth Night', day: 'Twelfth Night', souls: 'Lumps of coal', none: 'no coal' },
    ring: () => 'drums',
  },
  newyear: {
    ahead: (n) => `🕛 <b>${n}</b> to midnight`,
    after: () => '🎆 New Year',
    soul: '😴',
    soulsAhead: 'Sleepyheads if the tiles turned over now',
    soulsWoke: 'Sleepyheads on the board',
    turned: () => 'Happy New Year! The ball lands, the clock strikes twelve, and the tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'tile' : 'tiles'} missed midnight, fast asleep: sleepyheads match each other.` : 'Everyone made it to midnight.'),
    prompt: "Three matches to midnight. Hold the moon to see the new year's side, and take pairs that match on both sides.",
    moon: "Hold to see the new year's side (or hold Space)",
    score: { night: 'Midnight', day: 'Midnight', souls: 'Sleepyheads', none: 'everyone awake' },
    ring: () => 'newYear',
    fireworks: { at: 3600, sparks: ['🎆', '🎉', '🎇', '🥳', '🎆'] }, // as the clock finishes striking twelve
  },
  question: {
    ahead: (n) => `💍 <b>${n}</b> to the question`,
    after: () => '💍 Be mine?',
    soul: '💔',
    soulsAhead: 'Broken hearts if the tiles turned over now',
    soulsWoke: 'Broken hearts on the board',
    turned: () => 'The question is popped: will you be mine? The tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'heart breaks' : 'hearts break'}: broken hearts match each other.` : 'Not one broken heart.'),
    prompt: 'Three matches to the question. Hold the moon to see the other side coming, and take pairs that match on both sides.',
    moon: 'Hold to see the other side (or hold Space)',
    score: { night: 'The answer is yes,', day: 'The answer is yes,', souls: 'Broken hearts', none: 'no broken hearts' },
    ring: () => 'question',
  },
  may: {
    ahead: (n) => `🌸 <b>${n}</b> to May`,
    after: () => '🌸 May Day',
    soul: '🥀',
    soulsAhead: 'Wilted flowers if the tiles turned over now',
    soulsWoke: 'Wilted flowers on the board',
    turned: () => 'May morning! April turns to May, and the tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'flower wilts' : 'flowers wilt'}: wilted flowers match each other.` : 'Not one flower wilted.'),
    prompt: "Three matches to May. Hold the moon to see May's side coming, and take pairs that match on both sides.",
    moon: "Hold to see May's side (or hold Space)",
    score: { night: 'May Day', day: 'May Day', souls: 'Wilted flowers', none: 'no wilted flowers' },
    ring: () => 'mayDay',
  },
  dusk: {
    ahead: (n) => `🌅 <b>${n}</b> to dusk`,
    after: () => '🌙 dusk on the pond',
    soul: '🐢',
    soulsAhead: 'Shy turtles if the tiles turned over now',
    soulsWoke: 'Shy turtles on the board',
    turned: () => 'Dusk falls on the pond, and the tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'turtle tucks into his shell' : 'turtles tuck into their shells'}: shy turtles match each other.` : 'Not one shy turtle.'),
    prompt: "Three matches to dusk. Hold the moon to see dusk's side coming, and take pairs that match on both sides.",
    moon: "Hold to see dusk's side (or hold Space)",
    score: { night: 'Dusk', day: 'Dawn', souls: 'Shy turtles', none: 'no shy turtles' },
    ring: () => 'dusk',
  },
  lamb: {
    ahead: (n) => `🦁 <b>${n}</b> to the lamb`,
    after: () => '🐑 out like a lamb',
    soul: '⛄',
    soulsAhead: 'Melted snowmen if the tiles turned over now',
    soulsWoke: 'Melted snowmen on the board',
    turned: () => 'March goes out like a lamb, and the tiles turn over to spring.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'snowman melts' : 'snowmen melt'}: melted snowmen match each other.` : 'Not one snowman melted.'),
    prompt: "Three matches to the lamb. Hold the moon to see spring's side coming, and take pairs that match on both sides.",
    moon: "Hold to see spring's side (or hold Space)",
    score: { night: 'Out like a lamb', day: 'Out like a lamb', souls: 'Melted snowmen', none: 'no melted snowmen' },
    ring: () => 'lamb',
  },
  sunset: {
    ahead: (n) => `☀️ <b>${n}</b> to sunset`,
    after: () => '🌅 the sun has set',
    soul: '🩴',
    soulsAhead: 'Lost flip-flops if the tiles turned over now',
    soulsWoke: 'Lost flip-flops on the board',
    turned: () => 'The sun sets into the sea, and the tiles turn over to the evening.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'flip-flop is' : 'flip-flops are'} lost: lost flip-flops match each other.` : 'Not one flip-flop lost.'),
    prompt: "Three matches to sunset. Hold the moon to see the evening's side coming, and take pairs that match on both sides.",
    moon: "Hold to see the evening's side (or hold Space)",
    score: { night: 'Sunset', day: 'Sunset', souls: 'Lost flip-flops', none: 'no lost flip-flops' },
    ring: () => 'sunset',
  },
  fireworks: {
    ahead: (n) => `🌆 <b>${n}</b> to the fireworks`,
    after: () => '🎆 the fireworks',
    soul: '🧨',
    soulsAhead: 'Duds if the tiles turned over now',
    soulsWoke: 'Duds on the board',
    turned: () => 'Night falls, the fireworks begin, and the tiles turn over to the night.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'firecracker fizzles' : 'firecrackers fizzle'}: duds match each other.` : 'Not one dud.'),
    prompt: "Three matches to the fireworks. Hold the moon to see the night's side coming, and take pairs that match on both sides.",
    moon: "Hold to see the night's side (or hold Space)",
    score: { night: 'The fireworks', day: 'The fireworks', souls: 'Duds', none: 'no duds' },
    ring: () => 'nightfall',
    fireworks: { at: 450, sparks: ['🎆', '🎇', '✨', '🎆', '🎇'] }, // as the first rocket bursts
  },
  quitting: {
    ahead: (n) => `🕓 <b>${n}</b> to the whistle`,
    after: () => '🏭 quitting time',
    soul: '⏰',
    soulsAhead: 'Tiles kept on overtime if the whistle blew now',
    soulsWoke: 'Tiles kept on overtime',
    turned: () => "The whistle blows! It's quitting time, and the tiles turn over to the evening.",
    woke: (n) => (n ? `${n} ${n === 1 ? 'tile is' : 'tiles are'} kept on overtime: tiles on overtime match each other.` : 'Everyone clocks out on time.'),
    prompt: "Three matches to the whistle. Hold the moon to see the evening's side coming, and take pairs that match on both sides.",
    moon: "Hold to see the evening's side (or hold Space)",
    score: { night: 'Quitting time', day: 'Quitting time', souls: 'Overtime', none: 'no overtime' },
    ring: () => 'quittingTime',
  },
  leaves: {
    ahead: (n) => `🌳 <b>${n}</b> to fall`,
    after: () => '🍁 the leaves turn',
    soul: '🍃',
    soulsAhead: 'Leaves still green if the maple turned now',
    soulsWoke: 'Leaves still green',
    turned: () => "The maple turns! Every tile turns over from summer's green to fall's gold.",
    woke: (n) => (n ? `${n} ${n === 1 ? 'leaf is' : 'leaves are'} still green: green leaves match each other.` : 'Every leaf has turned.'),
    prompt: "Three matches till the leaves turn. Hold the moon to see fall's side coming, and take pairs that match on both sides.",
    moon: "Hold to see fall's side (or hold Space)",
    score: { night: 'The leaves turn', day: 'The leaves turn', souls: 'Still green', none: 'none left green' },
    ring: () => 'mapleTurns',
  },
  autumn: {
    ahead: (n) => `🌳 <b>${n}</b> to fall`,
    after: () => '🍁 the leaves turn',
    soul: '🍃',
    soulsAhead: 'Leaves still green if fall came now',
    soulsWoke: 'Leaves still green',
    turned: () => 'The leaves turn! Fall is here, and the tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'leaf is' : 'leaves are'} still green: green leaves match each other.` : 'Every leaf has turned.'),
    prompt: "Three matches till the leaves turn. Hold the moon to see fall's side coming, and take pairs that match on both sides.",
    moon: "Hold to see fall's side (or hold Space)",
    score: { night: 'The leaves turn', day: 'The leaves turn', souls: 'Still green', none: 'none left green' },
    ring: () => 'mapleTurns',
  },
  forecast: {
    ahead: (n) => `⛅ <b>${n}</b> to the forecast`,
    after: () => '⛅ the forecast',
    soul: '👤',
    soulsAhead: 'Shadows if the tiles turned over now',
    soulsWoke: 'Shadows on the board',
    turned: () => 'The groundhog comes out to look for his shadow, and the tiles turn over.',
    woke: (n) => (n ? `${n} ${n === 1 ? 'shadow falls' : 'shadows fall'}: shadows match each other.` : 'Not one shadow: an early spring.'),
    prompt: 'Three matches to the forecast. Hold the moon to see the other side coming, and take pairs that match on both sides.',
    moon: 'Hold to see the other side (or hold Space)',
    score: { night: 'The forecast', day: 'The forecast', souls: 'Shadows', none: 'no shadows' },
    ring: () => 'sunrise',
  },
};

// The turning over each holiday's tiles are told in, on a board outside
// its own that turns over.
const TURN_OF = { halloween: 'midnight', thanksgiving: 'sundown', christmas: 'twelfth', 'new-year': 'newyear', groundhog: 'forecast', valentines: 'question', showers: 'may', turtle: 'dusk', spring: 'lamb', summer: 'sunset', independence: 'fireworks', labor: 'quitting', fall: 'autumn' };

// The words a board outside the holidays' own is told in: those of the
// tiles it wears, or Halloween's for tiles with none of their own.
export const wordsOf = (faces) => ({
  treatSet: GIFTS[faces] ? faces : 'halloween',
  turnSet: TURN_OF[faces] || 'midnight',
});
