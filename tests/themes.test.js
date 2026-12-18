import { test, check, equal } from './run.js';
import { THEMES, theme, when, calendar, isOpen, openToAll, season, opensOn, today, menuList, lastCame, boardsFor, mendSeen } from '../js/themes.js';

const day = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
const ids = (list) => list.map((e) => e.theme.id).join(' ');
// The menu on a day, to a player who has seen the holidays in `seen` open
// to all, by default a new player: its holidays in order, those not open in
// brackets.
const listed = (date, seen = {}) => menuList(date, seen).map((e) => (e.open ? e.theme.id : `(${e.theme.id})`)).join(' ');
// A player who saw each holiday open to all in its turn in 2026, in the
// Holidays menu.
const MET = { valentines: '2026-02-10', spring: '2026-03-10', showers: '2026-04-10', summer: '2026-06-10', independence: '2026-06-10', labor: '2026-08-10', fall: '2026-08-10', halloween: '2026-10-10', thanksgiving: '2026-11-10', christmas: '2026-12-20', 'new-year': '2026-12-20' };

test("there are the twelve holidays and seasons, each once, all twelve ready to play: Halloween, Thanksgiving, Christmas, New Year's, Groundhog Day, Valentine's Day, the Start of Spring, April Showers, the Summer Beach Season, Independence Day, Labor Day and the Start of Fall", () => {
  equal(THEMES.length, 12, 'themes');
  equal(new Set(THEMES.map((t) => t.id)).size, 12, 'different themes');
  const names = THEMES.map((t) => t.name);
  for (const name of ['Thanksgiving', 'Christmas', "New Year's", 'Groundhog Day', "Valentine's Day", 'Start of Spring', 'April Showers', 'Summer Beach Season', 'Independence Day', 'Labor Day', 'Start of Fall', 'Halloween']) {
    check(names.includes(name), `${name} is missing`);
  }
  equal(THEMES.filter((t) => t.ready).map((t) => t.id).join(), 'new-year,groundhog,valentines,spring,showers,summer,independence,labor,fall,halloween,thanksgiving,christmas', 'the ones ready');
});

test('the holidays that move fall on their weekdays', () => {
  equal(day(theme('thanksgiving').on(2026)), '2026-11-26', 'Thanksgiving, the fourth Thursday of November');
  equal(day(theme('thanksgiving').on(2027)), '2027-11-25', 'and the next year');
  equal(day(theme('labor').on(2026)), '2026-9-7', 'Labor Day, the first Monday of September');
  equal(day(theme('summer').on(2026)), '2026-5-25', 'the beach season, from Memorial Day');
  equal(day(theme('summer').on(2027)), '2027-5-31', 'Memorial Day when the 31st is a Monday');
  equal(day(theme('summer').until(2026)), '2026-9-7', 'to Labor Day');
});

test('the calendar runs from today, with a season on now first', () => {
  const november = calendar(new Date(2026, 10, 11, 15));
  equal(ids(november), 'thanksgiving christmas new-year groundhog valentines spring showers summer independence labor fall halloween', 'from the 11th of November');
  equal(day(november[2].start), '2027-1-1', "next New Year's");
  const july = calendar(new Date(2026, 6, 10));
  equal(july[0].theme.id, 'summer', 'the beach in July');
  check(july[0].now, 'on now');
  equal(july.at(-1).theme.id, 'independence', 'the Fourth just gone, so last');
  const christmas = when(theme('christmas'), new Date(2026, 11, 25, 20));
  check(christmas.now && day(christmas.start) === '2026-12-25', 'Christmas, on the day itself');
});

test('April Showers is a season, April and May, between the Start of Spring and the beach season', () => {
  const showers = theme('showers');
  equal(day(showers.on(2027)), '2027-4-1', 'from the 1st of April');
  equal(day(showers.until(2027)), '2027-5-31', 'to the 31st of May');
  const april = calendar(new Date(2027, 3, 15));
  equal(april[0].theme.id, 'showers', 'in April it comes first');
  check(april[0].now, 'on now');
  check(when(showers, new Date(2027, 4, 31, 20)).now, 'still on on the 31st of May');
  const june = when(showers, new Date(2027, 5, 1));
  check(!june.now && day(june.start) === '2028-4-1', 'and in June, next April');
  equal(ids(calendar(new Date(2027, 2, 21))).split(' ').slice(0, 3).join(' '), 'showers summer independence', 'just after the Start of Spring, the showers come next');
});

test('the menu lists every holiday, in the order they come round from the current one, those not open to the player in their places, each saying when it opens, or soon', () => {
  const november = menuList(new Date(2026, 10, 18, 12), MET);
  equal(november.length, THEMES.length, 'the holidays listed');
  equal(listed(new Date(2026, 10, 18, 12), MET), 'halloween thanksgiving (christmas) (new-year) groundhog valentines spring showers summer independence labor fall', 'on the 18th of November, to a player who saw each open in its turn: Halloween, just past, then Thanksgiving, counting down to its day, then the rest in the order they come round');
  equal(listed(new Date(2026, 10, 18, 12)), 'thanksgiving (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween)', 'and to a new player, Thanksgiving, counting down, first, and only it and Groundhog Day open, Halloween gone by');
  const note = (id) => november.find((e) => e.theme.id === id).note;
  equal(note('thanksgiving'), 'Playable now.', 'an open holiday, its boards open ahead of its day');
  equal(note('christmas'), 'Opens Dec 13.', 'a holiday whose boards are made, not yet open');
  equal(note('new-year'), 'Opens Dec 18.', "New Year's, likewise");
  equal(note('valentines'), 'Playable now.', "another, its day come and gone, open to the year's end to a player who saw it");
  equal(note('spring'), 'Playable now.', 'the Start of Spring, likewise');
  equal(note('independence'), 'Playable now.', 'Independence Day, likewise');
  equal(note('labor'), 'Playable now.', 'Labor Day, likewise');
  equal(note('fall'), 'Playable now.', 'the Start of Fall, likewise');
  equal(note('showers'), 'Playable now.', 'a season, open, over for the year');
  equal(note('summer'), 'Playable now.', 'the beach season, likewise');
  equal(note('groundhog'), 'Always the same.', 'Groundhog Day, open all year, the day that comes round again and again');
  const fresh = (id) => menuList(new Date(2026, 10, 18, 12)).find((e) => e.theme.id === id).note;
  equal(fresh('valentines'), 'Opens Feb 1.', "to a new player, Valentine's Day, gone by, opens again next year");
  equal(fresh('halloween'), 'Opens Oct 1.', 'and Halloween, likewise');
  // With every holiday's boards made, none says soon now; one whose boards
  // were still to come would, as each did while its boards were being made.
  const fall = theme('fall');
  fall.ready = false;
  try {
    equal(menuList(new Date(2026, 10, 18, 12), MET).find((e) => e.theme.id === 'fall').note, 'Sep 22 · soon', 'a holiday whose boards are still to come');
  } finally {
    fall.ready = true;
  }
  equal(listed(new Date(2027, 0, 10, 12), MET), 'groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year)', "with the new year, Groundhog Day alone, open, and next to come, and New Year's, closed, last");
  equal(listed(new Date(2027, 1, 5, 12)), 'groundhog valentines (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year)', "from the 1st of February, Valentine's Day too, counting down, after Groundhog Day, just past");
  equal(listed(new Date(2027, 2, 5, 12)), 'spring (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines)', "from the 1st of March, the Start of Spring too, weeks ahead, first to a new player, Valentine's Day gone by");
  equal(listed(new Date(2027, 2, 5, 12), { valentines: '2027-02-10' }), 'valentines spring (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog', "and Valentine's Day, just past, first to one who saw it");
  equal(listed(new Date(2027, 2, 10, 12)), 'spring showers (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines)', 'from the 8th of March, a week after, April Showers too');
  equal(listed(new Date(2027, 4, 5, 12)), 'showers summer (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring)', 'from the 1st of May, the beach season too, weeks ahead, after April Showers, on now');
  equal(listed(new Date(2027, 5, 5, 12)), 'summer independence (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers)', 'from the 1st of June, Independence Day too, a month ahead, after the beach season, on now');
  equal(listed(new Date(2027, 7, 5, 12)), 'summer (independence) labor (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers)', 'from the 1st of August, Labor Day too, weeks ahead, after the beach season, on now, and Independence Day, gone by');
  equal(listed(new Date(2027, 7, 10, 12)), 'summer (independence) labor fall (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers)', 'from the 8th of August, a week after, the Start of Fall too');
});

test('an open holiday is playable now, from the day it opens, through the run-up to its day, on its day and after it, to the end of the year to a player who saw it open', () => {
  const note = (date, id, seen = {}) => menuList(date, seen).find((e) => e.theme.id === id).note;
  equal(note(new Date(2027, 9, 1, 9), 'halloween'), 'Playable now.', 'Halloween, the day it opens');
  equal(note(new Date(2027, 9, 12, 9), 'halloween'), 'Playable now.', 'Halloween, in the run-up');
  equal(note(new Date(2027, 9, 30, 9), 'halloween'), 'Playable now.', "Halloween's eve");
  equal(note(new Date(2027, 9, 31, 9), 'halloween'), 'Playable now.', 'Halloween itself');
  equal(note(new Date(2026, 10, 18, 12), 'halloween', MET), 'Playable now.', 'Halloween, still open, its day come and gone, to a player who saw it');
  equal(note(new Date(2026, 10, 18, 12), 'halloween'), 'Opens Oct 1.', 'and to a new player, closed till next year');
  equal(note(new Date(2026, 10, 26, 12), 'thanksgiving'), 'Playable now.', 'Thanksgiving itself');
  equal(note(new Date(2026, 10, 27, 12), 'thanksgiving', MET), 'Playable now.', 'Thanksgiving, the day after');
  equal(note(new Date(2026, 10, 27, 12), 'thanksgiving'), 'Opens Nov 1.', 'but not to a new player');
  equal(note(new Date(2026, 11, 31, 12), 'thanksgiving', MET), 'Playable now.', "and to the year's end");
  equal(note(new Date(2026, 11, 12, 12), 'christmas'), 'Opens Dec 13.', 'Christmas, the day before it opens');
  equal(note(new Date(2026, 11, 13, 12), 'christmas'), 'Playable now.', 'Christmas, the day it opens, twelve days before');
  equal(note(new Date(2026, 11, 18, 12), 'christmas'), 'Playable now.', 'and a week before, the same, with no days counted');
  equal(note(new Date(2026, 11, 24, 12), 'christmas'), 'Playable now.', 'and on Christmas Eve');
  equal(note(new Date(2026, 11, 25, 12), 'christmas'), 'Playable now.', 'Christmas Day');
  equal(note(new Date(2026, 11, 31, 12), 'christmas', MET), 'Playable now.', "and to New Year's Eve, six days more, to a player who saw it");
  equal(note(new Date(2026, 11, 26, 12), 'christmas'), 'Opens Dec 13.', 'but not to a new player, from the day after Christmas Day');
  equal(note(new Date(2027, 0, 1, 12), 'christmas', MET), 'Opens Dec 13.', "and on New Year's Day, closed");
  equal(note(new Date(2026, 11, 17, 12), 'new-year'), 'Opens Dec 18.', "New Year's, the day before it opens");
  equal(note(new Date(2026, 11, 18, 12), 'new-year'), 'Playable now.', "New Year's, the day it opens, fourteen days before, in the December before its day");
  equal(note(new Date(2026, 11, 31, 12), 'new-year'), 'Playable now.', "New Year's Eve");
  equal(note(new Date(2027, 0, 1, 12), 'new-year'), 'Playable now.', "New Year's Day");
  equal(note(new Date(2027, 0, 2, 12), 'new-year', MET), 'Playable now.', 'the 2nd of January, its last day, to a player who saw it');
  equal(note(new Date(2027, 0, 2, 12), 'new-year'), 'Opens Dec 18.', 'but not to a new player');
  equal(note(new Date(2027, 0, 3, 12), 'new-year', MET), 'Opens Dec 18.', 'and the day after, closed');
  equal(note(new Date(2027, 4, 5, 12), 'summer'), 'Playable now.', 'a season, before its first day');
  equal(note(new Date(2027, 6, 10, 12), 'summer'), 'Playable now.', 'a season, while it is on');
  equal(note(new Date(2027, 8, 7, 12), 'summer', { summer: '2027-07-10' }), 'Playable now.', 'and once it is over, to a player who saw it');
  equal(note(new Date(2027, 8, 7, 12), 'summer'), 'Opens May 1.', 'but not to a new player');
  equal(note(new Date(2027, 0, 20, 12), 'groundhog'), 'Always the same.', 'Groundhog Day, open all year, as it is');
  equal(note(new Date(2027, 1, 2, 12), 'groundhog'), 'Always the same.', 'and on its day, the same');
  equal(note(new Date(2027, 8, 30, 20), 'halloween'), 'Opens Oct 1.', 'Halloween, not yet open');
});

test('every open holiday but Groundhog Day says "Playable now." on every day of the year, to a new player and to one who saw each open, and every one not open when it opens', () => {
  let days = 0;
  for (let d = new Date(2026, 11, 1, 12); d < new Date(2028, 0, 4, 12); d.setDate(d.getDate() + 1), days++) {
    for (const seen of [{}, MET]) {
      for (const e of menuList(new Date(d), seen)) {
        const want = !e.open ? /^Opens [A-Z][a-z]{2} \d{1,2}\.$/ : e.theme.always ? /^Always the same\.$/ : /^Playable now\.$/;
        check(want.test(e.note), `${e.theme.name} on ${day(d)}${seen === MET ? ', to one who saw it' : ''} says "${e.note}"`);
      }
    }
  }
  return `${days} days`;
});

test("the current holiday leads the menu: the one on now, or the one whose day came last, if it is open to the player, or else the next to come; Groundhog Day keeps its place in February, and a holiday counting down to its day comes after the one just past", () => {
  equal(listed(new Date(2026, 11, 11, 12)), '(christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving)', 'a new player on the 11th of December: Christmas, the next to come, first, Groundhog Day in its place, and only it and the turtle to play');
  equal(listed(new Date(2026, 11, 11, 12), { thanksgiving: '2026-11-20' }), 'thanksgiving (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween)', 'and to one who saw Thanksgiving, Thanksgiving first, playable now');
  equal(listed(new Date(2026, 10, 28, 12), MET), 'thanksgiving (christmas) (new-year) groundhog valentines spring showers summer independence labor fall halloween', 'Thanksgiving, the days after it');
  equal(listed(new Date(2026, 11, 11, 12), MET), 'thanksgiving (christmas) (new-year) groundhog valentines spring showers summer independence labor fall halloween', 'still, before Christmas opens');
  equal(listed(new Date(2026, 11, 20, 12), MET), 'thanksgiving christmas new-year groundhog valentines spring showers summer independence labor fall halloween', "still, with Christmas and New Year's counting down");
  equal(listed(new Date(2026, 11, 20, 12)), 'christmas new-year groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving)', "and to a new player, Christmas and New Year's, counting down, first");
  equal(listed(new Date(2026, 11, 25, 12), MET), 'christmas new-year groundhog valentines spring showers summer independence labor fall halloween thanksgiving', 'Christmas Day');
  equal(listed(new Date(2026, 11, 27, 12), MET), 'christmas new-year groundhog valentines spring showers summer independence labor fall halloween thanksgiving', "Christmas, the days after it, before New Year's Day");
  equal(listed(new Date(2026, 11, 26, 12)), "new-year groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas)", "to a new player the day after Christmas Day, New Year's, counting down, first, and Christmas, closed to them, last");
  equal(listed(new Date(2027, 0, 1, 12), MET), 'new-year groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas)', "New Year's Day, the rest closed with the new year");
  equal(listed(new Date(2027, 0, 2, 12), MET), 'new-year groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas)', "the 2nd of January, New Year's last day");
  equal(listed(new Date(2027, 0, 2, 12)), 'groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year)', "and to a new player, New Year's closed, last");
  equal(listed(new Date(2027, 0, 3, 12), MET), 'groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year)', "the 3rd, New Year's closed");
  equal(listed(new Date(2027, 1, 3, 12)), 'groundhog valentines (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year)', "Groundhog Day, just past, in its place, then Valentine's Day, counting down");
  equal(listed(new Date(2027, 1, 20, 12), { valentines: '2027-02-10' }), "valentines (spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog", "Valentine's Day, the week after, to one who saw it");
  equal(listed(new Date(2027, 1, 20, 12)), "(spring) (showers) (summer) (independence) (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines)", 'and to a new player, the Start of Spring, the next to come');
  equal(listed(new Date(2027, 6, 4, 12)), 'summer independence (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers)', 'on the Fourth, the beach season, on now, begun first, then Independence Day, today');
  equal(listed(new Date(2027, 6, 10, 12), { independence: '2027-06-20' }), 'summer independence (labor) (fall) (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers)', 'Independence Day, the week after, after the beach season, on now');
  equal(listed(new Date(2027, 8, 6, 12)), 'summer (independence) labor fall (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers)', "on Labor Day, the beach season's last day, both on now, then the Start of Fall, counting down to the equinox");
  equal(listed(new Date(2027, 8, 8, 12), { labor: '2027-08-20' }), 'labor fall (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence)', 'Labor Day, the days after it, with the beach season over');
  equal(listed(new Date(2027, 8, 8, 12)), 'fall (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor)', 'and to a new player, the Start of Fall, counting down, first');
  equal(listed(new Date(2027, 8, 25, 12), { fall: '2027-09-01' }), 'fall (halloween) (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor)', 'the Start of Fall, the days after the equinox');
  equal(listed(new Date(2027, 9, 15, 12), { fall: '2027-09-01' }), 'fall halloween (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor)', 'the Start of Fall, just past, then Halloween, counting down');
  equal(listed(new Date(2027, 9, 15, 12)), 'halloween (thanksgiving) (christmas) (new-year) groundhog (valentines) (spring) (showers) (summer) (independence) (labor) (fall)', 'and to a new player, Halloween first');
  equal(day(lastCame(theme('thanksgiving'), new Date(2026, 10, 28, 12))), '2026-11-26', "Thanksgiving's day");
  equal(day(lastCame(theme('christmas'), new Date(2026, 11, 25, 12))), '2026-12-25', 'on the day itself');
  equal(day(lastCame(theme('summer'), new Date(2026, 10, 28, 12))), '2026-5-25', "a season's first day, Memorial Day");
  equal(day(lastCame(theme('groundhog'), new Date(2027, 0, 10, 12))), '2026-2-2', "last year's, while this year's is still to come");
});

test("each holiday but Groundhog Day opens ahead of its day, no two on one day: on the first of a month, weeks before, but April Showers and the Start of Fall a week after the Start of Spring and Labor Day, Christmas twelve days before Christmas Day, and New Year's fourteen before New Year's Day", () => {
  const opens = { 'new-year': 'Dec 18', valentines: 'Feb 1', spring: 'Mar 1', showers: 'Mar 8', summer: 'May 1', independence: 'Jun 1', labor: 'Aug 1', fall: 'Aug 8', halloween: 'Oct 1', thanksgiving: 'Nov 1', christmas: 'Dec 13' };
  const shut = THEMES.filter((t) => !t.always);
  equal(new Set(shut.map((t) => t.opens(2027).getTime())).size, shut.length, 'the days the holidays open, each a different one');
  for (const t of THEMES.filter((t) => !t.always)) {
    const o = t.opens(2026);
    equal(o.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), opens[t.id], `${t.name} opens`);
    const itsDay = t.id === 'new-year' ? t.on(2027) : t.on(2026); // New Year's opens for the year to come
    const weeks = (itsDay - o) / (7 * 24 * 3600 * 1000);
    check(weeks >= 1.5 && weeks <= 8, `${t.name} opens ${weeks.toFixed(1)} weeks before its day`);
  }
  const ahead = (t, itsDay) => Math.round((itsDay - t.opens(2026)) / (24 * 3600 * 1000));
  equal(ahead(theme('christmas'), theme('christmas').on(2026)), 12, 'the days Christmas opens before Christmas Day');
  equal(ahead(theme('new-year'), theme('new-year').on(2027)), 14, "the days New Year's opens before New Year's Day");
});

test("anyone can start a holiday made from its opening day through its day; a player who saw it open so keeps it to the end of the year, New Year's to the 2nd of January; and the new year closes it again", () => {
  const halloween = theme('halloween');
  const thanksgiving = theme('thanksgiving');
  const saw = (id, when) => ({ [id]: when });
  check(!isOpen(halloween, new Date(2026, 8, 30, 20)), 'Halloween is open on the 30th of September');
  check(isOpen(halloween, new Date(2026, 9, 1, 0, 5)), 'Halloween is shut on the 1st of October');
  check(isOpen(halloween, new Date(2026, 9, 31, 23, 59)), 'Halloween is shut on Halloween');
  check(!isOpen(halloween, new Date(2026, 10, 12)), 'Halloween is open in November to a new player');
  check(isOpen(halloween, new Date(2026, 10, 12), saw('halloween', '2026-10-05')), 'Halloween is shut in November to a player who saw it');
  check(isOpen(halloween, new Date(2026, 11, 31, 23, 59), saw('halloween', '2026-10-05')), "Halloween is shut on New Year's Eve to a player who saw it");
  check(!isOpen(halloween, new Date(2027, 0, 1, 0, 1), saw('halloween', '2026-10-05')), "Halloween is open on New Year's Day");
  check(!isOpen(halloween, new Date(2027, 6, 4), saw('halloween', '2026-10-05')), 'Halloween is open in July');
  check(isOpen(halloween, new Date(2027, 9, 1, 9)), 'Halloween is shut on the 1st of October the next year');
  check(!isOpen(halloween, new Date(2027, 10, 12), saw('halloween', '2026-10-05')), 'Halloween is open in November to a player who saw it only the year before');
  check(!isOpen(thanksgiving, new Date(2026, 9, 31, 20)), 'Thanksgiving is open on Halloween');
  check(isOpen(thanksgiving, new Date(2026, 10, 1, 9)), 'Thanksgiving is shut on the 1st of November');
  check(isOpen(thanksgiving, new Date(2026, 10, 26, 20)), 'Thanksgiving is shut on Thanksgiving');
  check(!isOpen(thanksgiving, new Date(2026, 10, 29, 20)), 'Thanksgiving is open on the second Sunday to a new player');
  check(isOpen(thanksgiving, new Date(2026, 10, 29, 20), saw('thanksgiving', '2026-11-20')), 'Thanksgiving is shut on the second Sunday to a player who saw it');
  check(!isOpen(thanksgiving, new Date(2026, 10, 29, 20), saw('halloween', '2026-11-20')), 'seeing another holiday opens Thanksgiving');
  const christmas = theme('christmas');
  check(!isOpen(christmas, new Date(2026, 11, 1, 9)), 'Christmas is open on the 1st of December');
  check(!isOpen(christmas, new Date(2026, 11, 12, 23, 59)), 'Christmas is open on the 12th of December');
  check(isOpen(christmas, new Date(2026, 11, 13, 0, 5)), 'Christmas is shut on the 13th of December');
  check(isOpen(christmas, new Date(2026, 11, 25, 23)), 'Christmas is shut on Christmas Day');
  check(!isOpen(christmas, new Date(2026, 11, 26, 9)), 'Christmas is open on the 26th to a new player');
  check(isOpen(christmas, new Date(2026, 11, 31, 23), saw('christmas', '2026-12-13')), "Christmas is shut on New Year's Eve to a player who saw it");
  check(!isOpen(christmas, new Date(2027, 0, 1, 9), saw('christmas', '2026-12-13')), "Christmas is open on New Year's Day");
  const newYear = theme('new-year');
  check(!isOpen(newYear, new Date(2026, 11, 13, 9)), "New Year's is open on the 13th of December");
  check(!isOpen(newYear, new Date(2026, 11, 17, 23, 59)), "New Year's is open on the 17th of December");
  check(isOpen(newYear, new Date(2026, 11, 18, 0, 5)), "New Year's is shut on the 18th of December");
  check(isOpen(newYear, new Date(2026, 11, 31, 23, 59)), "New Year's is shut on New Year's Eve");
  check(isOpen(newYear, new Date(2027, 0, 1, 0, 1)), "New Year's is shut on New Year's Day");
  check(!isOpen(newYear, new Date(2027, 0, 2, 9)), "New Year's is open on the 2nd of January to a new player");
  check(isOpen(newYear, new Date(2027, 0, 2, 23, 59), saw('new-year', '2026-12-18')), "New Year's is shut on the 2nd of January to a player who saw it");
  check(!isOpen(newYear, new Date(2027, 0, 3, 0, 1), saw('new-year', '2026-12-18')), "New Year's is open on the 3rd of January");
  check(!isOpen(newYear, new Date(2027, 6, 4), saw('new-year', '2026-12-18')), "New Year's is open in July");
  const summer = theme('summer');
  check(isOpen(summer, new Date(2027, 8, 6, 20)), "the beach season is shut on its last day, Labor Day");
  check(!isOpen(summer, new Date(2027, 8, 7, 9)), 'the beach season is open the day after to a new player');
  check(isOpen(summer, new Date(2027, 8, 7, 9), saw('summer', '2027-07-10')), 'the beach season is shut the day after to a player who saw it');
  check(openToAll(theme('groundhog'), new Date(2027, 6, 4)), 'Groundhog Day is not open to all in July');
  check(openToAll(christmas, new Date(2026, 11, 25, 20)) && !openToAll(christmas, new Date(2026, 11, 26, 9)), 'Christmas is not open to all on Christmas Day, or is the day after');
  const run = (r) => [r.opens, r.day, r.end, r.closes].map(day).join(' ');
  equal(run(season(newYear, new Date(2027, 0, 2, 12))), '2026-12-18 2027-1-1 2027-1-1 2027-1-2', "New Year's run on the 2nd of January: it opened, its day, the last day to start it, and it closes");
  equal(run(season(summer, new Date(2027, 6, 10, 12))), '2027-5-1 2027-5-31 2027-9-6 2027-12-31', "the beach season's, in July");
  equal(run(season(halloween, new Date(2027, 2, 1, 12))), '2026-10-1 2026-10-31 2026-10-31 2026-12-31', "and Halloween's in March, last year's");
  equal(day(opensOn(halloween, new Date(2027, 2, 1))), '2027-10-1', 'in March, Halloween opens in October');
  equal(day(opensOn(halloween, new Date(2026, 10, 12))), '2027-10-1', 'once open, it next opens the year after');
  equal(day(opensOn(thanksgiving, new Date(2026, 9, 15))), '2026-11-1', 'in October, Thanksgiving opens in November');
  equal(day(opensOn(christmas, new Date(2026, 11, 11))), '2026-12-13', 'on the 11th of December, Christmas opens on the 13th');
  equal(day(opensOn(newYear, new Date(2027, 0, 3))), '2027-12-18', "once closed, New Year's opens again in December");
  equal(day(boardsFor(newYear, new Date(2026, 11, 20, 12))), '2027-1-1', "New Year's boards in December, for the year to come");
  equal(day(boardsFor(newYear, new Date(2027, 0, 1, 12))), '2027-1-1', 'on its day');
  equal(day(boardsFor(newYear, new Date(2027, 0, 2, 12))), '2027-1-1', 'and on the 2nd, the year just begun');
  equal(day(boardsFor(newYear, new Date(2027, 0, 3, 12))), '2028-1-1', 'and from the 3rd, the next');
});

test('an address can name the day to try the game on', () => {
  const named = today('?date=2027-03-01');
  equal(day(named), '2027-3-1', 'the day named');
  check(!isOpen(theme('halloween'), named), 'Halloween is open on the day named');
  for (const search of ['', '?date=soon', '?date=2027-13-45', '?set=thanksgiving']) {
    check(Math.abs(today(search) - new Date()) < 5000, `${search || 'no address'} is not today`);
  }
});

test('Groundhog Day, and it alone, is open all year, every year, once its boards are made', () => {
  equal(THEMES.filter((t) => t.always).map((t) => t.id).join(), 'groundhog', 'always open');
  const groundhog = theme('groundhog');
  equal(day(groundhog.on(2027)), '2027-2-2', 'on the 2nd of February');
  check(!isOpen({ ...groundhog, ready: false }, new Date(2027, 1, 2, 9)), 'Groundhog Day is open before its boards are made');
  check(groundhog.ready, "Groundhog Day's boards not made");
  for (const date of [new Date(2026, 11, 31, 23, 59), new Date(2027, 0, 1, 0, 1), new Date(2027, 1, 2, 6), new Date(2027, 6, 4), new Date(2030, 9, 31)]) {
    check(isOpen(groundhog, date), `Groundhog Day is shut on ${date.toDateString()}`);
  }
});

test("a save from before the holidays seen were kept has those of the ones it played that it can have seen open to all, Halloween and Thanksgiving, and one that had every holiday it had played keeps only those", () => {
  equal(JSON.stringify(mendSeen(undefined, ['thanksgiving', 'valentines', 'showers', 'halloween'])), '{"thanksgiving":"2026-12-11","halloween":"2026-12-11"}', 'a save from before, which played four');
  equal(JSON.stringify(mendSeen(undefined, [])), '{}', 'and one which played none');
  const had = { valentines: '2026-12-11', showers: '2026-12-11', summer: '2026-12-11', independence: '2026-12-11', thanksgiving: '2026-12-11', christmas: '2026-12-20' };
  const mended = mendSeen(had);
  equal(JSON.stringify(mended), '{"thanksgiving":"2026-12-11","christmas":"2026-12-20"}', 'one that had every holiday it had played, and one seen since');
  const note = (id) => menuList(new Date(2026, 11, 12, 12), mended).find((e) => e.theme.id === id).note;
  equal(note('valentines'), 'Opens Feb 1.', "on the 12th of December, Valentine's Day closed till it opens");
  equal(note('showers'), 'Opens Mar 8.', 'April Showers, likewise');
  equal(note('summer'), 'Opens May 1.', 'the beach season, likewise');
  equal(note('independence'), 'Opens Jun 1.', 'Independence Day, likewise');
  equal(note('thanksgiving'), 'Playable now.', 'and Thanksgiving, played in its run, playable now');
  equal(JSON.stringify(mendSeen({ thanksgiving: '2027-11-20', valentines: '2027-02-10' })), '{"thanksgiving":"2027-11-20","valentines":"2027-02-10"}', 'holidays seen since, as they were');
});
