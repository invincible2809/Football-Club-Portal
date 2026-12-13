// Posts to the club's Facebook page.
//   node scripts/post-to-facebook.mjs news       – new news articles ticked "Also post on Facebook"
//   node scripts/post-to-facebook.mjs fixtures   – "This weekend's fixtures" reminder
// Add --dry-run to print the posts without sending them.
//
// Needs FB_PAGE_ID and FB_PAGE_TOKEN (a Page access token with pages_manage_posts) – see README → "Facebook posting".
// Without them it runs as a dry run, so it's safe before Facebook is set up.
// Everything posted is recorded in content/facebook-log.json so nothing is posted twice.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { emptyLog, fixtureReminder, newsMessage, newsToShare, newsUrl, todayUK, weekendDates } from './lib/facebook.mjs';

const root = process.cwd();
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const LOG_FILE = 'content/facebook-log.json';

const mode = process.argv[2];
const { FB_PAGE_ID, FB_PAGE_TOKEN, FB_GRAPH_VERSION = 'v27.0' } = process.env;
const dryRun = process.argv.includes('--dry-run') || !FB_PAGE_ID || !FB_PAGE_TOKEN;

const club = read('content/club.json');
const settings = club.facebookPosting ?? {};
const today = todayUK();
const log = fs.existsSync(path.join(root, LOG_FILE)) ? { ...emptyLog(), ...read(LOG_FILE) } : emptyLog();

if (dryRun) console.log(FB_PAGE_TOKEN ? 'Dry run – nothing will be posted.' : 'FB_PAGE_ID / FB_PAGE_TOKEN not set – dry run, nothing will be posted.');

async function publish(message, link) {
  if (dryRun) {
    console.log(`\n----- would post -----\n${message}\n----------------------`);
    return null;
  }
  const body = new URLSearchParams({ message, access_token: FB_PAGE_TOKEN });
  if (link) body.set('link', link);
  const res = await fetch(`https://graph.facebook.com/${FB_GRAPH_VERSION}/${FB_PAGE_ID}/feed`, { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) throw new Error(`Facebook refused the post: ${data.error?.message ?? res.status}`);
  console.log(`Posted to Facebook: ${data.id}`);
  return data.id;
}

/** Wait until the article page is live, so Facebook's link preview isn't a 404. */
async function waitUntilLive(url, tries = 30) {
  for (let i = 0; i < tries; i++) {
    try {
      if ((await fetch(url, { method: 'HEAD' })).ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 20_000));
  }
  return false;
}

function saveLog() {
  if (dryRun) return;
  fs.writeFileSync(path.join(root, LOG_FILE), `${JSON.stringify(log, null, 2)}\n`);
}

function loadPosts() {
  const dir = path.join(root, 'content/news');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return {
        slug: file.replace(/\.md$/, ''),
        title: String(data.title ?? ''),
        excerpt: String(data.excerpt ?? ''),
        date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? ''),
        sample: Boolean(data.sample),
        facebook: data.facebook === true,
        facebookMessage: data.facebookMessage ? String(data.facebookMessage) : null,
      };
    });
}

async function postNews() {
  if (settings.news === false) return console.log('News posting to Facebook is switched off in Club settings.');
  const due = newsToShare(loadPosts(), log, today);
  if (!due.length) return console.log('No new articles to post to Facebook.');
  let failed = 0;
  for (const post of due) {
    const url = newsUrl(club.siteUrl, post.slug);
    if (!dryRun && !(await waitUntilLive(url))) {
      console.warn(`::warning::${url} isn't live yet – will try again on the next run.`);
      continue;
    }
    try {
      const id = await publish(newsMessage(post, club.siteUrl), url);
      if (id) log.news[post.slug] = { id, postedAt: new Date().toISOString() };
      saveLog();
    } catch (e) {
      failed++;
      console.error(`::error::${post.slug}: ${e.message}`);
    }
  }
  if (failed) process.exitCode = 1;
}

async function postFixtures() {
  if (settings.fixtureReminders === false) return console.log('Fixture reminders are switched off in Club settings.');
  const dates = weekendDates(today);
  if (log.fixtureReminders[dates[0]]) return console.log(`Reminder for the weekend of ${dates[0]} already posted.`);
  const message = fixtureReminder({
    fixtures: read('content/fixtures.json').fixtures,
    teams: read('content/teams.json').teams,
    venues: read('content/venues.json').venues,
    dates,
    siteUrl: club.siteUrl,
  });
  if (!message) return console.log('No fixtures this weekend – nothing to post.');
  const id = await publish(message, null);
  if (id) log.fixtureReminders[dates[0]] = { id, postedAt: new Date().toISOString() };
  saveLog();
}

if (mode === 'news') await postNews();
else if (mode === 'fixtures') await postFixtures();
else {
  console.error('Usage: node scripts/post-to-facebook.mjs <news|fixtures> [--dry-run]');
  process.exit(2);
}
