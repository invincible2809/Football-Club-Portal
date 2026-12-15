import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, emptyLog, fixtureReminder, newsMessage, newsToShare, venueName, weekendDates } from './lib/facebook.mjs';

const venues = [{ match: 'CASTLE BROMWICH PLAYING FIELDS', name: 'Arden Hall Playing Fields (home)', postcode: 'B36 9PB', isHome: true }];
const teams = [{ slug: 'u8-cubs', ageGroup: 'U8', nickname: 'Cubs' }];
const site = 'https://example.org/';

test('weekendDates finds the coming Saturday and Sunday', () => {
  assert.deepEqual(weekendDates('2026-12-11'), ['2026-12-12', '2026-12-13']); // Friday
  assert.deepEqual(weekendDates('2026-12-12'), ['2026-12-12', '2026-12-13']); // Saturday
  assert.deepEqual(weekendDates('2026-12-13'), ['2026-12-13']); // Sunday
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('newsToShare only picks ticked, recent, real, unposted articles', () => {
  const posts = [
    { slug: 'a', date: '2026-12-10', facebook: true, sample: false },
    { slug: 'not-ticked', date: '2026-12-10', facebook: false, sample: false },
    { slug: 'sample', date: '2026-12-10', facebook: true, sample: true },
    { slug: 'old', date: '2026-11-01', facebook: true, sample: false },
    { slug: 'future', date: '2026-12-20', facebook: true, sample: false },
    { slug: 'done', date: '2026-12-09', facebook: true, sample: false },
  ];
  const log = { ...emptyLog(), news: { done: { id: '1' } } };
  assert.deepEqual(newsToShare(posts, log, '2026-12-11').map((p) => p.slug), ['a']);
});

test('newsMessage uses custom text when given, else title and summary, plus the link', () => {
  const post = { slug: '2026-12-10-xmas', title: 'Christmas party', excerpt: 'All teams welcome.' };
  assert.equal(newsMessage(post, site), 'Christmas party\n\nAll teams welcome.\n\nRead more: https://example.org/news/2026-12-10-xmas/');
  assert.match(newsMessage({ ...post, facebookMessage: 'Party time! 🎄' }, site), /^Party time! 🎄\n\nRead more: /);
});

test('venueName keeps the pitch and falls back sensibly', () => {
  assert.equal(venueName({ venueRaw: 'CASTLE BROMWICH PLAYING FIELDS PITCH 1B', isHome: true }, venues), 'Arden Hall Playing Fields (home), PITCH 1B');
  assert.equal(venueName({ venueRaw: null, isHome: true }, venues), 'Arden Hall Playing Fields (home)');
  assert.equal(venueName({ venueRaw: null, isHome: false }, venues), 'venue TBC');
  assert.equal(venueName({ venueRaw: 'SOME OTHER GROUND', isHome: false }, venues), 'Some Other Ground');
});

test('fixtureReminder lists the weekend by day and flags postponements', () => {
  const fixtures = [
    { teamSlug: 'u8-cubs', date: '2026-12-13', time: '09:30', home: 'Castle Bromwich Lions U8 Cubs', away: 'Baller Boys U8', isHome: true, status: 'upcoming', venueRaw: null },
    { teamSlug: 'u8-cubs', date: '2026-12-13', time: '11:00', home: 'Rivals U8', away: 'Castle Bromwich Lions U8 Cubs', isHome: false, status: 'postponed', venueRaw: null },
    { teamSlug: 'u8-cubs', date: '2026-12-20', time: '09:30', home: 'x', away: 'y', isHome: true, status: 'upcoming', venueRaw: null },
  ];
  const msg = fixtureReminder({ fixtures, teams, venues, dates: ['2026-12-12', '2026-12-13'], siteUrl: site });
  assert.match(msg, /📅 Sunday 13 December/);
  assert.match(msg, /• 09:30 U8 Cubs v Baller Boys U8 \(H\) – Arden Hall Playing Fields \(home\)/);
  assert.match(msg, /• 11:00 U8 Cubs v Rivals U8 \(A\) – venue TBC – POSTPONED/);
  assert.doesNotMatch(msg, /Saturday/);
  assert.match(msg, /https:\/\/example.org\/fixtures\/$/);
  assert.equal(fixtureReminder({ fixtures, teams, venues, dates: ['2027-01-02'], siteUrl: site }), null);
});
