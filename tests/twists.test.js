import { test, check, equal } from './run.js';
import { HOURS } from '../js/night.js';
import { DAYS } from '../js/thanksgiving.js';
import { TWELVE_DAYS } from '../js/christmas.js';
import { NEW_YEAR } from '../js/newyear.js';
import { GROUNDHOG_DAY } from '../js/groundhog.js';
import { LOVE_STORY } from '../js/valentines.js';
import { SPRING } from '../js/spring.js';
import { SHOWERS } from '../js/showers.js';
import { SUMMER } from '../js/summer.js';
import { INDEPENDENCE } from '../js/independence.js';
import { LABOR_DAY } from '../js/labor.js';
import { FALL } from '../js/fall.js';

// Every holiday's boards, the Long Night's hours, Labor Day's and the
// Start of Fall's among them, in turn.
const RUNS = { 'The Long Night': HOURS, 'Thanksgiving week': DAYS, "Christmas's twelve days": TWELVE_DAYS, "New Year's boards": NEW_YEAR, "Valentine's love story": LOVE_STORY, 'The Start of Spring': SPRING, 'April Showers': SHOWERS, 'The beach season': SUMMER, 'Independence Day': INDEPENDENCE, 'Labor Day': LABOR_DAY, 'The Start of Fall': FALL };

test("every board with a twist tells it at the top in a few plain words, and the gentle starts and Groundhog Day, with none, don't", () => {
  let n = 0;
  for (const [run, days] of Object.entries(RUNS)) {
    check(!days[0].twist, `${run}'s first board, the gentle start, has a twist`);
    for (const d of days.slice(1)) {
      check(typeof d.twist === 'string' && d.twist.length > 0, `${run}: ${d.name} has no twist`);
      check(d.twist.length <= 240, `${run}: ${d.name}'s twist is ${d.twist.length} characters, too long for five lines on a phone`);
      check(/[.!]$/.test(d.twist) && !/\s{2}|^\s|\s$/.test(d.twist), `${run}: ${d.name}'s twist isn't a tidy sentence`);
      n++;
    }
  }
  check(!GROUNDHOG_DAY.twist, 'Groundhog Day, with no twist but the day itself, has one');
  return `${n} twists`;
});

test('a turning board says when its tiles turn over, how to see their other side, and that the tiles left over match each other', () => {
  for (const [run, days] of Object.entries(RUNS)) {
    for (const d of days.filter((day) => day.rules && day.rules.turn)) {
      const t = d.twist;
      check(/turns? over|turn back/.test(t), `${run}: ${d.name}'s twist doesn't say the tiles turn over`);
      check(/halfway|of the way through/i.test(t), `${run}: ${d.name}'s twist doesn't say when`);
      check(t.includes('hold the moon 🌙, or Space'), `${run}: ${d.name}'s twist doesn't say how to see the other side`);
      check(t.includes('match on both sides'), `${run}: ${d.name}'s twist doesn't say to take pairs that match on both sides`);
      check(/match each other|coal matches coal/.test(t), `${run}: ${d.name}'s twist doesn't say its lost souls match each other`);
    }
  }
});

test('the twist sits between the top bar and the board, hidden until a board with one starts, with a button to tuck it away', async () => {
  const page = new DOMParser().parseFromString(await (await fetch('index.html')).text(), 'text/html');
  const twist = page.getElementById('twist');
  check(twist, 'there is no #twist');
  check(twist.hidden, 'the twist shows before a board with one starts');
  check(twist.parentElement.classList.contains('middle') && twist.nextElementSibling === page.getElementById('table'), "the twist isn't just above the board");
  check(page.querySelector('header.bar.top + .middle'), "the twist and the board aren't just under the top bar");
  const button = twist.querySelector('button');
  check(button && button.getAttribute('aria-label'), 'the twist has no button to tuck it away, with a name');
  check(page.getElementById('twist-text'), 'the twist has nowhere for its words');
});

test('the twist starts tucked away on a phone, upright or on its side, as the styles know one, and shows on a tablet or a computer', async () => {
  const phone = (await (await fetch('js/main.js')).text()).match(/^const PHONE = '([^']+)';$/m);
  check(phone, "js/main.js doesn't say what a phone is");
  const css = await (await fetch('css/game.css')).text();
  for (const screen of phone[1].split(', ')) check(css.includes(`@media ${screen} {`), `css/game.css has nothing for ${screen}`);
  const frame = document.createElement('iframe'); // a screen of any size
  frame.style.cssText = 'position: absolute; left: -9999px; border: 0';
  document.body.append(frame);
  const SCREENS = [
    ['a phone held upright', 384, 832, true],
    ['that phone in its browser', 384, 720, true],
    ['a small phone', 320, 568, true],
    ['a phone on its side', 832, 384, true],
    ['a big phone on its side', 932, 430, true],
    ['a tablet held upright', 768, 1024, false],
    ['a tablet on its side', 1024, 768, false],
    ['a laptop', 1280, 640, false],
  ];
  for (const [name, w, h, is] of SCREENS) {
    [frame.width, frame.height] = [w, h];
    equal(frame.contentWindow.innerWidth, w, `${name}: the frame's width`);
    equal(frame.contentWindow.matchMedia(phone[1]).matches, is, name);
  }
  frame.remove();
});
