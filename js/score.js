// The score for a board, worked out from what the game already records, so
// it holds through undo and reloads. Each pair taken is worth points, and a
// cleared board more, with a bonus for every second under par. Shuffles and
// hints cost points. When the tiles turn over, a board that wakes no lost
// souls earns a bonus, and each lost soul costs a little. On a board with a
// shopping list, each thing crossed off it earns points, and the whole list
// more; on a board with doorbusters, each one bought does, though the pairs
// another shopper grabs are not the player's; on a football board, a
// touchdown earns more; and on a board of turtle doves, so does each pair of
// lovebirds, on a board of songbirds each pair that flocks together, on the
// board of gold rings each ring turned to gold, its jewel left till the
// rest of it was taken, on the board of geese each line of goslings, on the
// lake each swan, a tile and its reflection taken together, and on
// the milk pail each pail of milk taken while it's fresh, its two tiles
// together, on the crown each lord taken while still held down, a leap, on
// the bagpipes each tile that follows a piper out, on New Year's 9 each lit
// pair, two tiles lit by rockets' bursts taken together, on New Year's 8
// each pair that dances in the disco ball's beam, on New Year's 7 the lucky
// coin, worth more the sooner it's found, on New Year's 6 each balloon
// popped before the next net opens, on New Year's 5 each sparkler taken
// while it still burns, the more the more of it is left, on New Year's 4
// each perfect match, a couple of a colour of confetti taken together, on
// New Year's 3 each wish made on a shooting star, and on New Year's 2 the
// toast, as the two glasses meet, worth more the more pairs are still on
// the board; on New Year's Day each match the resolution held through
// January, leaving the sweets alone, and the whole month more; and on
// Valentine's pierced heart each couple Cupid's arrow strikes, taken
// together before his next arrow flies: love at first sight; and on
// Valentine's envelope each sweet nothing said, the pairs with its two
// halves taken one straight after the other; on Valentine's vase of roses
// each rose gathered into the bouquet, taken while it's in bloom; on
// Valentine's first date each candlelit pair, a tile in each candle's glow;
// on Valentine's box of chocolates each chocolate savoured, eaten whole
// before biting into another; on Valentine's hugs and kisses each XOXO,
// kisses from the X and hugs from the O taken in turn, four in a row; on
// April Showers' umbrella each raindrop caught, the tile it was on taken as
// it ran down the canopy; and on its rain boots each splash, a pair from
// the puddle, worth the more the higher it splashed, its place in a run of
// splashes taken one straight after another; on its rainbow each colour
// caught, a pair from the band lit as it was taken; on its seed tray each
// seedling picked in bloom, watered by pairs taken beside it; and on its
// watering can each pour, a pair of its drops taken with water in the can;
// and on its flower bed each pot of honey, the tulip the bee is on taken;
// and on the Start of Spring's thaw, the snow knocked off a tile; and on its
// first robin, each of her songs sung back, pairs of its three kinds taken
// in her order; on its kite, each pair that caught the wind, a tile of it on
// the edge the wind blows on; on its luck of the Irish, each four-leaf
// clover found, its tile taken while it keeps; on its spring cleaning, each
// row swept clean from the top down, by its tiles; and on its day and night,
// each equinox pair, a tile from each half of the board; and on the beach
// season's footprints in the sand, each crab startled back into its burrow,
// on its ice cream, the cherry on top saved for the last pair, and on its
// beach ball, each cool pair, taken before either tile burnt in the sun;
// and on Independence Day's flag, each pair counted off, the next number
// in turn, one to nine; on its marching band, each step in step, a pair
// from the side the band steps on next, left, right; on its Liberty Bell,
// each crack drilled to a stop, a pair with the tile at its tip; on its
// Lady Liberty, each chain broken, a pair taken of the kind of a tile in
// chains; and on its big balloon, the balloon brought down, the top of the
// hat taken while a rope still held it; and on Labor Day's hard hat, each
// safe job, a hazard taken, both its sides open; on its hammer, each nail
// hit on the head, its tile taken before the tile beside it; on its lunch
// pail, each sandwich, a pair taken from either side of one tile; on its
// tractor, each pair that plows a furrow on, taken from the furrow's row,
// worth the more the longer the furrow runs; on its gears, each mesh, a
// pair with a tile from each gear's rim; and on its locomotive, each pair
// taken under steam, the boiler's gauge above nothing; and on the Start of
// Fall's apple picking, each peck weighed in; on its county fair, each
// ride in lights, a car taken after dark; on its corn maze, each step
// along the way through, and the middle reached; on its scarecrow, each
// crow scattered by a pair from the scarecrow himself, and each whole flock
// of six scattered at once; on its flying south, each lead handed over
// smoothly, a pair with a tile of the goose next in line taken before the
// lead goose tires; and on its harvest moon, each pair brought in by
// moonlight, both its tiles in the moonlit row.
// Treats are free, and so is undo, though a pair taken back takes its points
// with it.

import { inPuddle } from './engine/splash.js';
import { EVERY as CROW_EVERY, FLOCK } from './engine/crows.js';
import { sparksOf } from './engine/fireworks.js';

export const POINTS = {
  pair: 10,
  clear: 250,
  second: 2, // for each second under par
  shuffle: -100,
  hint: -25,
  clean: 150, // turning over without one lost soul
  soul: -10, // each lost soul that wakes
  listed: 25, // each thing crossed off the shopping list
  list: 100, // the whole list, before checkout
  buster: 50, // each doorbuster bought
  touchdown: 60, // each pair taken from the two end zones: six, as in football, times ten
  lovebirds: 10, // each pair of the same suit as the pair just before it, in couples
  flock: 20, // each pair whose two tiles touch: birds of a feather
  ring: 50, // each ring whose every tile is taken, its jewel last, turning to gold
  brood: 60, // each line of six goslings, pairs each taken beside or under the one before
  swan: 50, // each swan: a tile and its own reflection in the lake, taken together
  milk: 40, // each pail of milk taken while it's fresh, its two tiles together
  leap: 20, // each lord taken while still held down by the usual rule
  piped: 15, // each tile that follows a piper out
  lit: 30, // each lit pair: two tiles lit by rockets' bursts, taken together
  spotlight: 30, // each pair taken with both its tiles in the disco ball's beam
  balloon: 15, // each balloon popped, its tile taken before the next net opens
  coin: 200, // the lucky coin, found as the first match frees its tile,
  coinFade: 5, // less this for every match before it is found,
  coinLeast: 25, // and never less than this
  spark: 10, // each match a sparkler still had left to burn when it was taken
  perfect: 5, // each couple of a colour of confetti taken together
  wish: 15, // each wish made on a shooting star, a pair from the row it crossed
  toast: 5, // each pair still on the board as the two glasses meet and clink, a toast
  held: 5, // each match of January the resolution held, the sweets left alone,
  resolution: 100, // and holding it through the whole month
  love: 30, // each couple Cupid's arrow strikes, taken together before his next flies
  message: 40, // each sweet nothing said: the pairs with its two halves, one straight after the other
  rose: 20, // each rose taken in bloom, with any tile of its kind, for the bouquet
  candlelit: 20, // each pair with a tile in each candle's glow, his and hers
  savoured: 30, // each chocolate eaten whole, cup and all, before biting into another
  xoxo: 15, // each XOXO: kisses from the X and hugs from the O taken in turn, four in a row
  raindrop: 20, // each raindrop caught on the umbrella: the tile it was on taken as it ran down
  splash: 10, // each splash, a pair from the puddle, times how high it splashed: its place in a run of them
  colour: 15, // each colour caught on the rainbow: a pair from the band lit as it was taken
  bloom: 30, // each seedling picked in bloom, watered three times by pairs taken beside it
  pour: 20, // each pour of the watering can: a pair of its drops taken with water in it
  honey: 20, // each pot of honey on the flower bed: the tulip the bee is on, taken
  snow: 15, // on the thaw, the snow knocked off a tile, a pair taken beside it
  song: 30, // on the first robin, each of her songs sung back: pairs of its three kinds, taken in her order
  wind: 5, // on the kite, each pair that caught the wind: a tile of it on the edge the wind blows on
  luck: 25, // on luck of the Irish, each four-leaf clover found: its tile taken within five matches of its showing
  sweep: 5, // on spring cleaning, each tile of a row swept clean, every row above it swept already
  equinox: 5, // on day and night, each equinox pair: a tile from the day side and one from the night side
  crab: 10, // on the beach season's footprints in the sand, each crab startled back into its burrow by a pair right beside it
  cherry: 50, // on its ice cream, the cherry on top saved for the board's last pair
  cool: 5, // on its beach ball, each cool pair: taken before either of its tiles burnt, left free in the sun too long
  count: 10, // on Independence Day's flag, each pair counted off: a pair of the next number in turn, one to nine
  step: 5, // on its marching band, each step in step: a pair from the side of the board the band steps on next, left, right
  drill: 20, // on its Liberty Bell, each crack drilled to a stop: a pair with the tile at its tip, before it climbs past the crown
  chain: 20, // on its Lady Liberty, each chain broken: a pair taken of the kind of a tile in chains, setting it free
  hat: 50, // on its big balloon, the balloon brought down: the top of the hat taken while a rope still held it
  safe: 20, // on Labor Day's hard hat, each safe job: a hazard taken, free only with both its sides open
  nail: 20, // on its hammer, each nail hit on the head: its tile taken before the tile beside it
  sandwich: 20, // on its lunch pail, each sandwich: a pair taken from either side of one tile, in its row
  furrow: 10, // on its tractor, each pair that plows a furrow on, from the furrow's row: this for the furrow's second pair, twice it for the third, and so on
  mesh: 20, // on its gears, each mesh: a pair with a tile from each gear's rim, turning the gears a notch
  steam: 5, // on its locomotive, each pair taken under steam, the boiler's gauge above nothing
  peck: 20, // on the Start of Fall's apple picking, each peck weighed in: pairs of the numbered suits making exactly ten pounds in the basket
  ride: 20, // on its county fair, each car round the Ferris wheel taken after dark: a ride in lights
  footstep: 10, // on its corn maze, each step along the way through: a pair with the next of the way's tiles, from the gate
  middle: 50, // and the step onto the middle, the way through found
  crow: 10, // on its scarecrow, each crow scattered: a pair from the scarecrow himself flapping his arms
  wholeFlock: 30, // and each whole flock of six scattered at once, before a seventh lands
  handover: 15, // on its flying south, each lead handed over smoothly: a pair with a tile of the goose next in line before the lead goose tires
  moonlight: 10, // on its harvest moon, each pair brought in by moonlight: both its tiles in the moonlit row
};

// What the lucky coin is worth, found as the match given frees its tile.
export const coinWorth = (match) => Math.max(POINTS.coinLeast, POINTS.coin - POINTS.coinFade * (match - 1));

// The tiles a board has: on a board with a fridge, the table's, its
// containers aside.
const tilesOf = (game) => game.tableCount ?? game.layout.count;

// On New Year's 2, the pairs still on the board as the glasses met, and
// what the toast is worth: so much for each of them.
export const pairsAtToast = (game) => tilesOf(game) / 2 - game.toastAt;
export const toastWorth = (game) => POINTS.toast * pairsAtToast(game);

// Par: five seconds a tile, or six on a board that turns over, as that wants planning.
export const par = (game) => tilesOf(game) * (game.sides.length > 1 ? 6 : 5);

// The words a board's turning over is told in, for its rows: Halloween's,
// unless a board says otherwise (main.js has the Sunday Scaries').
const TURN = { night: 'Midnight', day: 'Sunrise', souls: 'Lost souls', none: 'no lost souls' };

// The score so far, as { total, rows }, each row [what, how, points]. The
// clearing and the speed bonus come in once the board is clear.
export function scoreOf(game, seconds, words = TURN) {
  const times = (n, each) => `${n} × ${Math.abs(each)}`;
  const pairs = game.matches; // the player's own: none another shopper grabbed
  const rows = [['Pairs', times(pairs, POINTS.pair), pairs * POINTS.pair]];
  const turn = game.history.find((e) => e.souls);
  if (turn) {
    const n = turn.souls.length;
    const when = game.sideNames[1] === 'night' ? words.night : words.day;
    rows.push(n ? [words.souls, times(n, POINTS.soul), n * POINTS.soul] : [`${when} with ${words.none}`, '', POINTS.clean]);
  }
  if (game.list) {
    const n = game.crossed.length;
    const all = n > 0 && n === game.list.kinds.length;
    rows.push(['Shopping list', `${n} of ${game.list.kinds.length}${all ? ', the lot' : ''}`, n * POINTS.listed + (all ? POINTS.list : 0)]);
  }
  if (game.busters) {
    const mine = game.busters.filter((d) => d.state === 'mine').length;
    const gone = game.busters.filter((d) => d.state === 'gone').length;
    rows.push(['Doorbusters', `${mine} of ${game.busters.length}${gone ? `, ${gone} grabbed` : ''}`, mine * POINTS.buster]);
  }
  if (game.zones) rows.push(['Touchdowns', times(game.touchdowns, POINTS.touchdown), game.touchdowns * POINTS.touchdown]);
  if (game.rules.lovebirds) rows.push(['Lovebirds', times(game.lovebirds, POINTS.lovebirds), game.lovebirds * POINTS.lovebirds]);
  if (game.rules.flock) rows.push(['Birds of a feather', times(game.flocks, POINTS.flock), game.flocks * POINTS.flock]);
  if (game.rings) rows.push(['Gold rings', times(game.goldRings, POINTS.ring), game.goldRings * POINTS.ring]);
  if (game.rules.goslings) rows.push(['Lines of goslings', times(game.broods, POINTS.brood), game.broods * POINTS.brood]);
  if (game.swans) rows.push(['Swans', times(game.swansFound, POINTS.swan), game.swansFound * POINTS.swan]);
  if (game.pails) {
    const lost = [
      [game.pailsIn('sour'), 'soured'],
      [game.pailsIn('spilt'), 'spilt'],
    ].filter(([n]) => n);
    rows.push(['Fresh milk', [`${game.pailsTaken} of ${game.pails.length}`, ...lost.map(([n, how]) => `${n} ${how}`)].join(', '), game.pailsTaken * POINTS.milk]);
  }
  if (game.lords) rows.push(['Leaping lords', times(game.leaps, POINTS.leap), game.leaps * POINTS.leap]);
  if (game.pipers) rows.push(['Pied pipers', times(game.piped, POINTS.piped), game.piped * POINTS.piped]);
  if (game.rockets) rows.push(['Lit pairs', times(game.litPairs, POINTS.lit), game.litPairs * POINTS.lit]);
  if (game.rules.disco) rows.push(['In the spotlight', times(game.spotlights, POINTS.spotlight), game.spotlights * POINTS.spotlight]);
  if (game.balloons) {
    const how = [`${game.popped} of ${game.dropped} popped`, game.floated && `${game.floated} floated away`].filter(Boolean).join(', ');
    rows.push(['Balloons', how, game.popped * POINTS.balloon]);
  }
  if (game.coin >= 0) rows.push(['Lucky coin', game.foundAt ? `found on match ${game.foundAt}` : 'still hidden', game.foundAt ? coinWorth(game.foundAt) : 0]);
  if (game.sparklers) {
    const taken = game.sparklers.filter((s) => s.state === 'taken');
    const out = game.sparklers.filter((s) => s.state === 'out').length;
    const how = [`${taken.length} of ${game.sparklers.length} taken burning`, out && `${out} burnt out`].filter(Boolean).join(', ');
    rows.push(['Sparklers', how, taken.reduce((sum, s) => sum + s.left, 0) * POINTS.spark]);
  }
  if (game.confetti) rows.push(['Perfect matches', times(game.perfects, POINTS.perfect), game.perfects * POINTS.perfect]);
  if (game.starEvery) rows.push(['Wishes', `${game.wishes} of ${game.starCount} stars`, game.wishes * POINTS.wish]);
  if (game.arrowEvery) {
    const how = [`${game.loves} of ${game.arrowsFlown} couples`, game.heartbreaks && `${game.heartbreaks} ${game.heartbreaks === 1 ? 'heart' : 'hearts'} broken`].filter(Boolean).join(', ');
    rows.push(['Love at first sight', how, game.loves * POINTS.love]);
  }
  if (game.messages) {
    const unsaid = game.messages.filter((m) => m.state === 'unsaid').length;
    const how = [`${game.messagesSaid} of ${game.messages.length} said`, unsaid && `${unsaid} unsaid`].filter(Boolean).join(', ');
    rows.push(['Sweet nothings', how, game.messagesSaid * POINTS.message]);
  }
  if (game.candles) rows.push(['Candlelit pairs', times(game.candlelitPairs, POINTS.candlelit), game.candlelitPairs * POINTS.candlelit]);
  if (game.xoxo) rows.push(['XOXOs', times(game.xoxos, POINTS.xoxo), game.xoxos * POINTS.xoxo]);
  if (game.rain) rows.push(['Raindrops', `${game.dropsCaught} of ${game.dropsLanded} caught`, game.dropsCaught * POINTS.raindrop]);
  if (typeof game.puddleEdge === 'number') {
    const n = game.splashCount;
    rows.push(['Splashes', n ? `${n} ${n === 1 ? 'splash' : 'splashes'}, ${game.splashBest} in a row at the most` : 'none yet', game.splashHeights * POINTS.splash]);
  }
  if (typeof game.colourClouds === 'number') rows.push(['Colours caught', times(game.coloursCaught, POINTS.colour), game.coloursCaught * POINTS.colour]);
  if (game.garden) {
    const [n, pulled] = [game.seedlingsIn('picked'), game.seedlingsIn('pulled')];
    rows.push(['Blooms', [`${n} of ${game.garden.seedlings.length} picked`, pulled && `${pulled} pulled up`].filter(Boolean).join(', '), n * POINTS.bloom]);
  }
  if (game.tulips) rows.push(['Honey', `${game.honey} of ${game.tulips.length} tulips`, game.honey * POINTS.honey]);
  if (game.snowEvery) rows.push(['Snow knocked off', `${game.snowKnocked} of ${game.snowLanded}`, game.snowKnocked * POINTS.snow]);
  if (game.robin) rows.push(['Songs sung back', `${game.robin.sung} of ${game.robin.songs}`, game.robin.sung * POINTS.song]);
  if (game.windEvery) rows.push(['Caught the wind', times(game.windCaught, POINTS.wind), game.windCaught * POINTS.wind]);
  if (game.cloverWithin) rows.push(['Four-leaf clovers', `${game.cloversFound} found${game.cloversLost ? `, ${game.cloversLost} blown away` : ''}`, game.cloversFound * POINTS.luck]);
  if (game.sweepRows) rows.push(['Rows swept clean', `${game.rowsSweptClean} of ${game.sweepRows.rows.length}`, game.sweptTiles * POINTS.sweep]);
  if (game.rules.equinox) rows.push(['Equinox pairs', times(game.equinoxPairs, POINTS.equinox), game.equinoxPairs * POINTS.equinox]);
  if (game.crabEvery) rows.push(['Crabs startled', times(game.crabsStartled, POINTS.crab), game.crabsStartled * POINTS.crab]);
  if (game.cherry >= 0) rows.push(['Cherry on top', game.cherrySaved ? 'saved for last' : game.cherryAt >= 0 ? 'eaten too soon' : 'still on top', game.cherrySaved ? POINTS.cherry : 0]);
  if (game.sunAt) rows.push(['Cool pairs', times(game.coolPairs, POINTS.cool), game.coolPairs * POINTS.cool]);
  if (game.countOff) rows.push(['Counted off', times(game.countOffs, POINTS.count), game.countOffs * POINTS.count]);
  if (game.march) rows.push(['Steps in step', times(game.marchSteps, POINTS.step), game.marchSteps * POINTS.step]);
  if (game.bell) rows.push(['Cracks drilled', [times(game.cracksDrilled, POINTS.drill), game.cracksThrough && `${game.cracksThrough} cracked through`].filter(Boolean).join(', '), game.cracksDrilled * POINTS.drill]);
  if (game.chains) rows.push(['Chains broken', `${game.chainsBroken} of ${game.chainsBroken + game.chainsLeft}`, game.chainsBroken * POINTS.chain]);
  if (game.ropeHandlers) {
    const held = game.ropesHeld;
    rows.push(['The big balloon', game.hatDown ? 'brought down' : game.hatFlewAt >= 0 ? 'floated away' : `held by ${held} ${held === 1 ? 'rope' : 'ropes'}`, game.hatDown ? POINTS.hat : 0]);
  }
  if (game.hazards) rows.push(['Safe jobs', `${game.safeJobs} of ${game.hazards.length} hazards`, game.safeJobs * POINTS.safe]);
  if (game.nails) rows.push(['Nails hit on the head', [`${game.nailsHit} of ${game.nails.length}`, game.nailsBent && `${game.nailsBent} bent`].filter(Boolean).join(', '), game.nailsHit * POINTS.nail]);
  if (game.packed) rows.push(['Sandwiches made', `${game.sandwiches}`, game.sandwiches * POINTS.sandwich]);
  if (game.furrowsDealt) rows.push(['Straight furrows', [`${game.plowedOn} ${game.plowedOn === 1 ? 'pair' : 'pairs'} plowed on`, game.longestFurrow >= 2 && `the longest ${game.longestFurrow} pairs`].filter(Boolean).join(', '), game.plowSteps * POINTS.furrow]);
  if (game.gears) rows.push(['Gears meshed', [`${game.meshes}`, game.gearTurns && `turning ${game.gearTurns} ${game.gearTurns === 1 ? 'notch' : 'notches'}`].filter(Boolean).join(', '), game.meshes * POINTS.mesh]);
  if (game.coal) rows.push(['Under steam', [`${game.underSteam} of ${game.matches} ${game.matches === 1 ? 'pair' : 'pairs'}`, `stoked ${game.stokings} ${game.stokings === 1 ? 'time' : 'times'}`].join(', '), game.underSteam * POINTS.steam]);
  if (game.weighIn) rows.push(['Weighed in', [`${game.pecks} ${game.pecks === 1 ? 'peck' : 'pecks'}`, game.spills && `spilled ${game.spills} ${game.spills === 1 ? 'time' : 'times'}`].filter(Boolean).join(', '), game.pecks * POINTS.peck]);
  if (game.way) rows.push(['The way through', [`${game.steps} of ${game.way.length} steps`, game.wayFound && 'the middle reached', game.wrongTurns && `${game.wrongTurns} wrong ${game.wrongTurns === 1 ? 'turn' : 'turns'}`].filter(Boolean).join(', '), game.steps * POINTS.footstep + (game.wayFound ? POINTS.middle : 0)]);
  if (game.geese) rows.push(['Changes of lead', [`${game.leadSmooth} smooth`, game.leadRagged && `${game.leadRagged} ragged`].filter(Boolean).join(', '), game.leadSmooth * POINTS.handover]);
  if (game.moonEvery) rows.push(['By moonlight', `${game.harvest} ${game.harvest === 1 ? 'pair' : 'pairs'} brought in`, game.harvest * POINTS.moonlight]);
  if (game.him) rows.push(['Crows scattered', [`${game.crowsScattered} ${game.crowsScattered === 1 ? 'crow' : 'crows'}`, game.wholeFlocks && `${game.wholeFlocks} whole ${game.wholeFlocks === 1 ? 'flock' : 'flocks'}`, game.crowsFed && `${game.crowsFed} ate their fill`].filter(Boolean).join(', '), game.crowsScattered * POINTS.crow + game.wholeFlocks * POINTS.wholeFlock]);
  if (game.cars) rows.push(['Rides in lights', [`${game.rides} ${game.rides === 1 ? 'ride' : 'rides'}`, game.carsByDay && `${game.carsByDay} ${game.carsByDay === 1 ? 'car' : 'cars'} taken by day`].filter(Boolean).join(', '), game.rides * POINTS.ride]);
  if (game.can) rows.push(['Pours', [`${game.pours} of ${game.dropPairs}`, game.dryPours && `${game.dryPours} dry`].filter(Boolean).join(', '), game.pours * POINTS.pour]);
  if (game.chocolates) {
    const n = game.chocolatesIn('savoured');
    const eaten = game.chocolatesIn('eaten');
    rows.push(['Chocolates', [`${n} of ${game.chocolates.length} savoured`, eaten && `${eaten} just eaten`].filter(Boolean).join(', '), n * POINTS.savoured]);
  }
  if (game.roses) {
    const lost = [
      [game.rosesIn('wasted'), 'wasted in bud'],
      [game.rosesIn('wilted'), 'wilted'],
    ].filter(([n]) => n);
    rows.push(['Roses', [`${game.bouquet} of ${game.roses.length} in the bouquet`, ...lost.map(([n, how]) => `${n} ${how}`)].join(', '), game.bouquet * POINTS.rose]);
  }
  if (game.sweets) {
    const held = game.daysHeld;
    const days = `${held} ${held === 1 ? 'day' : 'days'}`;
    const how = game.brokenAt ? `broken on day ${game.brokenAt}, after ${days}` : game.resolutionKept ? 'kept through January' : `${days} of ${game.january} so far`;
    rows.push(['Resolution', how, held * POINTS.held + (game.resolutionKept ? POINTS.resolution : 0)]);
  }
  if (game.path) {
    const n = pairsAtToast(game);
    rows.push(['A toast', game.toastAt ? `on match ${game.toastAt}, with ${n} ${n === 1 ? 'pair' : 'pairs'} left` : 'the glasses still apart', game.toastAt ? toastWorth(game) : 0]);
  }
  if (game.shuffles) rows.push(['Shuffles', times(game.shuffles, POINTS.shuffle), game.shuffles * POINTS.shuffle]);
  if (game.hints) rows.push(['Hints', times(game.hints, POINTS.hint), game.hints * POINTS.hint]);
  if (game.won) {
    const under = Math.max(0, Math.floor(par(game) - seconds));
    rows.push(['Board cleared', '', POINTS.clear]);
    rows.push(['Speed', under ? `${under} s under par` : 'not under par', under * POINTS.second]);
  }
  return { total: rows.reduce((sum, row) => sum + row[2], 0), rows };
}

// The most a board's deal could score, its speed aside, worked out as the
// deal starts: every pair taken by the player, the board cleared, turned
// over with no lost soul, and every bonus its twist gives at its fullest,
// each counted no more often than the board allows it: a pail no more
// than once, a pair's bonus no more than once a pair, a bonus that comes
// round every so many matches no more than once each time. A board's
// layout and rules settle it, not its deal. It may be more than any player
// could make, but never less: firestore.rules holds it for every board,
// with the board's tiles and par, so that the leaderboard takes no score a
// board couldn't give (leaderboard.js).
export function mostOf(game) {
  const tiles = tilesOf(game);
  const pairs = tiles / 2;
  const count = (marks) => marks.reduce((n, m) => n + (m === 1 ? 1 : 0), 0);
  const rounds = (every) => Math.floor(pairs / every) + 1; // the board's start, and every so many matches after
  let most = pairs * POINTS.pair + POINTS.clear;
  if (game.sides.length > 1) most += POINTS.clean;
  if (game.list) most += game.list.kinds.length * POINTS.listed + POINTS.list;
  if (game.busters) most += game.busters.length * POINTS.buster;
  if (game.zones) most += Math.min(count(game.zones.map((z) => -z)), count(game.zones)) * POINTS.touchdown; // a tile from each end zone
  if (game.rules.lovebirds) most += Math.floor(pairs / 2) * POINTS.lovebirds; // in couples
  if (game.rules.flock) most += pairs * POINTS.flock;
  if (game.rings) most += game.rings.length * POINTS.ring;
  if (game.rules.goslings) most += Math.floor(pairs / game.rules.goslings) * POINTS.brood;
  if (game.swans) most += game.swans.length * POINTS.swan;
  if (game.pails) most += game.pails.length * POINTS.milk;
  if (game.lords) most += count(game.lords) * POINTS.leap;
  if (game.pipers) most += 2 * count(game.pipers) * POINTS.piped; // the two left of his kind follow each piper
  if (game.rockets) {
    // Two tiles lit by the rockets' bursts, each lighting the tiles touching
    // it or under it: at most as many as the rockets could light wherever
    // the deal puts them, each on a tile with the most round it.
    const all = new Uint8Array(tiles).fill(1);
    const round = Array.from({ length: tiles }, (_, t) => sparksOf(game.layout, all, t).length).sort((x, y) => y - x);
    const lit = round.slice(0, count(game.rockets)).reduce((n, k) => n + k, 0);
    most += Math.floor(Math.min(lit, tiles) / 2) * POINTS.lit;
  }
  if (game.rules.disco) most += pairs * POINTS.spotlight;
  if (game.balloons) most += rounds(game.drops.every) * game.drops.drop * POINTS.balloon;
  if (game.coin >= 0) most += coinWorth(1);
  if (game.sparklers) most += game.sparklers.length * game.burns * POINTS.spark;
  if (game.confetti) most += pairs * POINTS.perfect;
  if (game.starEvery) most += rounds(game.starEvery) * POINTS.wish; // a wish to a star
  if (game.arrowEvery) most += rounds(game.arrowEvery) * POINTS.love; // a couple to an arrow
  if (game.messages) most += game.messages.length * POINTS.message;
  if (game.candles) most += pairs * POINTS.candlelit;
  if (game.xoxo) most += Math.floor(pairs / 4) * POINTS.xoxo;
  if (game.rain) most += rounds(game.rain.every) * POINTS.raindrop; // a drop caught no more than once
  if (typeof game.puddleEdge === 'number') {
    // A run of splashes is worth 1, 2, 3 and so on: most if every pair in
    // the puddle is taken in one run.
    let puddle = 0;
    for (let i = 0; i < tiles; i++) if (inPuddle(game.layout, i, game.puddleEdge)) puddle++;
    const n = Math.floor(puddle / 2);
    most += ((n * (n + 1)) / 2) * POINTS.splash;
  }
  if (typeof game.colourClouds === 'number') most += pairs * POINTS.colour;
  if (game.garden) most += game.garden.seedlings.length * POINTS.bloom;
  if (game.tulips) most += game.tulips.length * POINTS.honey;
  if (game.snowEvery) most += rounds(game.snowEvery) * POINTS.snow; // a snowball's snow knocked off once
  if (game.robin) most += Math.floor(pairs / 3) * POINTS.song; // a pair of each of three kinds a song
  if (game.windEvery) most += pairs * POINTS.wind;
  if (game.cloverWithin) most += Math.floor(pairs / 2) * POINTS.luck; // a match to free its tile, and one to take it
  if (game.sweepRows) most += tiles * POINTS.sweep;
  if (game.rules.equinox) most += pairs * POINTS.equinox;
  if (game.crabEvery) most += rounds(game.crabEvery) * POINTS.crab; // one crab out at a time
  if (game.cherry >= 0) most += POINTS.cherry;
  if (game.sunAt) most += pairs * POINTS.cool;
  if (game.countOff) most += pairs * POINTS.count;
  if (game.march) most += pairs * POINTS.step;
  if (game.bell) most += rounds(game.bellShape.every) * POINTS.drill; // a crack drilled once
  if (game.chains) most += count(game.chains) * POINTS.chain;
  if (game.ropeHandlers) most += POINTS.hat;
  if (game.hazards) most += game.hazards.length * POINTS.safe;
  if (game.nails) most += game.nails.length * POINTS.nail;
  if (game.packed) most += pairs * POINTS.sandwich;
  if (game.furrowsDealt) {
    // A furrow of n pairs is worth 1, 2 and so on to n - 1: most if each
    // row's pairs, by its tiles' tops, are taken in one furrow.
    const rows = new Map();
    for (let i = 0; i < tiles; i++) rows.set(game.layout.y[i], (rows.get(game.layout.y[i]) || 0) + 1);
    for (const n of rows.values()) {
      const p = Math.floor(n / 2);
      most += ((p * (p - 1)) / 2) * POINTS.furrow;
    }
  }
  if (game.gears) most += Math.min(...game.gears.map(([teeth, rim]) => teeth.length + rim.length)) * POINTS.mesh; // a tile from each gear's rim
  if (game.coal) most += pairs * POINTS.steam;
  if (game.weighIn) most += Math.floor(pairs / 2) * POINTS.peck; // ten pounds is two pairs or more
  if (game.way) most += game.way.length * POINTS.footstep + POINTS.middle;
  if (game.geese) most += rounds(game.leadEvery) * POINTS.handover;
  if (game.moonEvery) most += pairs * POINTS.moonlight;
  if (game.him) {
    const crows = rounds(CROW_EVERY);
    most += crows * POINTS.crow + Math.floor(crows / FLOCK) * POINTS.wholeFlock;
  }
  if (game.cars) most += count(game.cars) * POINTS.ride;
  if (game.can) most += game.dropPairs * POINTS.pour;
  if (game.chocolates) most += game.chocolates.length * POINTS.savoured;
  if (game.roses) most += game.roses.length * POINTS.rose;
  if (game.sweets) most += game.january * POINTS.held + POINTS.resolution;
  if (game.path) most += pairs * POINTS.toast;
  return most;
}
