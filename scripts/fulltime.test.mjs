import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseTeamPage, parseScore, parseDate, cleanVenue, mergeFixtures, detectTeam } from './lib/fulltime.mjs';

const html = readFileSync(new URL('./__fixtures__/team-page.html', import.meta.url), 'utf8');
const team = { slug: 'u8-spitfires', name: 'Castle Bromwich Lions U8 Spitfires' };

test('parses fixtures and results from a Full-Time team page', () => {
  const f = parseTeamPage(html, team);
  assert.equal(f.length, 3);
  const upcoming = f.find((x) => x.id === 'ft-31198475');
  assert.deepEqual(
    { date: upcoming.date, time: upcoming.time, status: upcoming.status, isHome: upcoming.isHome, away: upcoming.away, venueRaw: upcoming.venueRaw, type: upcoming.type },
    { date: '2026-11-22', time: '10:30', status: 'upcoming', isHome: true, away: 'Hampton U8 Reds AOB', venueRaw: 'CASTLE BROMWICH PLAYING FIELDS Pitch 3', type: 'DEVP' },
  );
  assert.equal(upcoming.homeLogo, null, 'a team without a badge has no logo');
  assert.equal(upcoming.awayLogo, 'https://resources.thefa.com/images/ftimages/data/league4385806/42428.jpg');
  const dev = f.find((x) => x.id === 'ft-31164620');
  assert.equal(dev.status, 'played');
  assert.equal(dev.homeScore, null);
  assert.equal(dev.isHome, false);
  const scored = f.find((x) => x.id === 'ft-99');
  assert.equal(scored.homeScore, 3);
  assert.equal(scored.awayScore, 1);
});

test('skips "21 Day Notice" placeholder rows', () => {
  const placeholder = html.replaceAll('Hampton U8 Reds AOB', '21 Day Notice (No 1)');
  const f = parseTeamPage(placeholder, team);
  assert.equal(f.length, 2);
  assert.ok(!f.some((x) => /21 Day Notice/.test(x.home + x.away)));
});

test('maps Full-Time status codes', () => {
  assert.equal(parseScore('VS').status, 'upcoming');
  assert.equal(parseScore(' X - X ').status, 'played');
  assert.equal(parseScore('P - P').status, 'postponed');
  assert.equal(parseScore('A - A').status, 'abandoned');
  assert.equal(parseScore('C - C').status, 'cancelled');
  assert.equal(parseScore('H - X').status, 'unknown');
  assert.deepEqual([parseScore('A - W').status, parseScore('A - W').walkover], ['played', 'away'], 'walkover');
  const ht = parseScore('5 - 1 (HT 5-1)');
  assert.deepEqual([ht.status, ht.homeScore, ht.awayScore], ['played', 5, 1], 'half-time score is ignored');
});

test('parses dates and venues', () => {
  assert.equal(parseDate('06/09/26'), '2026-09-06');
  assert.equal(parseDate('nonsense'), null);
  assert.equal(cleanVenue('ARDEN GARAGES STADIUM 3G Pitch 1A - 09:30AM'), 'ARDEN GARAGES STADIUM 3G Pitch 1A');
  assert.equal(cleanVenue('   '), null);
});

test('merge replaces seed records, keeps old games and respects locks', () => {
  const existing = [
    { id: 'seed-u8-spitfires-2026-11-22', teamSlug: 'u8-spitfires', date: '2026-11-22', source: 'seed', venueRaw: 'OLD' },
    { id: 'seed-u8-spitfires-2026-09-06', teamSlug: 'u8-spitfires', date: '2026-09-06', source: 'seed' },
    { id: 'ft-31164620', teamSlug: 'u8-spitfires', date: '2026-11-15', source: 'fulltime', status: 'cancelled', locked: true },
  ];
  const merged = mergeFixtures(existing, parseTeamPage(html, team));
  assert.equal(merged.length, 4);
  assert.ok(merged.some((f) => f.id === 'ft-31198475' && f.venueRaw === 'CASTLE BROMWICH PLAYING FIELDS Pitch 3'));
  assert.ok(merged.some((f) => f.id === 'seed-u8-spitfires-2026-09-06'));
  assert.equal(merged.find((f) => f.id === 'ft-31164620').status, 'cancelled');
  assert.deepEqual(merged.map((f) => f.date), [...merged.map((f) => f.date)].sort());
});

test('merge drops a stale walkover when Full-Time later shows a real score', () => {
  const old = { id: 'ft-1', teamSlug: 't', date: '2026-11-01', source: 'fulltime', status: 'played', homeScore: null, awayScore: null, walkover: 'home' };
  const fresh = { id: 'ft-1', teamSlug: 't', date: '2026-11-01', source: 'fulltime', status: 'played', homeScore: 3, awayScore: 1 };
  const [merged] = mergeFixtures([old], [fresh]);
  assert.equal(merged.homeScore, 3);
  assert.equal(merged.walkover, undefined);
});

test('detectTeam matches a saved page to our team by the names in its fixtures', () => {
  const teams = [
    { slug: 'u8-cubs', name: 'Castle Bromwich Lions U8 Cubs' },
    { slug: 'u8-spitfires', name: 'Castle Bromwich Lions U8 Spitfires' },
  ];
  assert.equal(detectTeam(html, teams)?.slug, 'u8-spitfires');
  assert.equal(detectTeam(html, [teams[0]]), null, 'no match means no guess');
  assert.equal(detectTeam(html, [teams[1], { slug: 'dup', name: teams[1].name }]), null, 'a tie means no guess');
});

test('keeps source links absolute even when the saved page uses relative links', () => {
  const relative = html.replaceAll('https://fulltime.thefa.com/displayFixture.html', '/displayFixture.html');
  assert.ok(parseTeamPage(relative, team).every((f) => f.sourceUrl.startsWith('https://fulltime.thefa.com/displayFixture.html?id=')));
});
