// Helpers for posting to the club's Facebook page. Pure functions only – the network calls live in
// scripts/post-to-facebook.mjs – so everything here is unit-tested in scripts/facebook.test.mjs.

const DAY = 24 * 60 * 60 * 1000;

/** YYYY-MM-DD ± n days (dates are plain calendar dates, no time zone). */
export function addDays(date, n) {
  return new Date(Date.parse(`${date}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}

/** Today's date in UK time as YYYY-MM-DD. */
export function todayUK(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now);
}

export function emptyLog() {
  return { news: {}, fixtureReminders: {} };
}

/**
 * News posts that should go to Facebook now: ticked "Also post on Facebook", not a sample,
 * dated today or in the last `maxAgeDays` days (so old articles are never back-filled),
 * and not already posted.
 */
export function newsToShare(posts, log, today, maxAgeDays = 14) {
  const oldest = addDays(today, -maxAgeDays);
  return posts
    .filter((p) => p.facebook === true && !p.sample && p.date && p.date <= today && p.date >= oldest && !log.news[p.slug])
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function newsUrl(siteUrl, slug) {
  return `${siteUrl.replace(/\/$/, '')}/news/${slug}/`;
}

/** The text of a news post on Facebook. Facebook adds a preview card for the link (title, picture). */
export function newsMessage(post, siteUrl) {
  const text = post.facebookMessage?.trim() || [post.title, post.excerpt].filter(Boolean).join('\n\n');
  return `${text}\n\nRead more: ${newsUrl(siteUrl, post.slug)}`;
}

/** The coming Saturday and Sunday (today and tomorrow if today is Saturday; just today if Sunday). */
export function weekendDates(today) {
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay(); // 0 = Sun … 6 = Sat
  if (dow === 0) return [today];
  const sat = addDays(today, 6 - dow);
  return [sat, addDays(sat, 1)];
}

function titleCase(s) {
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function venueName(fixture, venues) {
  const raw = fixture.venueRaw ?? (fixture.isHome ? 'CASTLE BROMWICH PLAYING FIELDS' : null);
  if (!raw) return 'venue TBC';
  const known = venues.find((v) => raw.toUpperCase().startsWith(v.match));
  if (!known) return titleCase(raw);
  const pitch = raw.slice(known.match.length).trim();
  return pitch ? `${known.name}, ${pitch}` : known.name;
}

function longDate(date) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );
}

const STATUS_NOTE = { postponed: ' – POSTPONED', cancelled: ' – CANCELLED', abandoned: ' – ABANDONED' };

/**
 * "This weekend's fixtures" post, or null when there are no fixtures that weekend.
 * Uses team nicknames only – never players' names.
 */
export function fixtureReminder({ fixtures, teams, venues, dates, siteUrl }) {
  const list = fixtures
    .filter((f) => dates.includes(f.date) && f.status !== 'played')
    .sort((a, b) => `${a.date}${a.time ?? ''}`.localeCompare(`${b.date}${b.time ?? ''}`));
  if (!list.length) return null;

  const lines = ["⚽ This weekend's fixtures 🦁"];
  for (const date of dates) {
    const day = list.filter((f) => f.date === date);
    if (!day.length) continue;
    lines.push('', `📅 ${longDate(date)}`);
    for (const f of day) {
      const team = teams.find((t) => t.slug === f.teamSlug);
      const ours = team ? `${team.ageGroup} ${team.nickname}` : f.isHome ? f.home : f.away;
      const opponent = f.isHome ? f.away : f.home;
      const time = f.time ? `${f.time} ` : '';
      lines.push(`• ${time}${ours} v ${opponent} (${f.isHome ? 'H' : 'A'}) – ${venueName(f, venues)}${STATUS_NOTE[f.status] ?? ''}`);
    }
  }
  lines.push('', `Good luck Lions! Full fixtures and calendar downloads: ${siteUrl.replace(/\/$/, '')}/fixtures/`);
  return lines.join('\n');
}
