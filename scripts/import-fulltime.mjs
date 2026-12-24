#!/usr/bin/env node
// Imports fixtures and results for every team in content/teams.json from FA Full-Time
// and merges them into content/fixtures.json. Run daily by .github/workflows/import-fulltime.yml.
// If Full-Time can't be reached for a team, that team's existing fixtures are left untouched.
// Full-Time blocks automated requests, so the usual route is:  node scripts/import-fulltime.mjs --from <folder>
// where <folder> holds team pages saved from a browser (.html), or  --from-upload [file]  to read the pages uploaded in /admin/
// (content/fulltime-upload.json). Each page is matched to a team by the team names on it.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseTeamPage, mergeFixtures, detectTeam } from './lib/fulltime.mjs';

const root = new URL('../', import.meta.url);
const read = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));

const { teams } = await read('content/teams.json');
let { fixtures } = await read('content/fixtures.json');
let failures = 0;
const unknown = [];

const fromIdx = process.argv.indexOf('--from');
const fromDir = fromIdx > -1 ? process.argv[fromIdx + 1] : null;
if (fromIdx > -1 && !fromDir) throw new Error('--from needs a folder');

const apply = (team, parsed, label) => {
  if (parsed.length === 0) throw new Error('no fixtures found – page layout may have changed');
  unknown.push(...parsed.filter((f) => f.status === 'unknown'));
  fixtures = mergeFixtures(fixtures, parsed);
  console.log(`✔ ${label}: ${parsed.length} fixtures for ${team.name}`);
};

const uploadIdx = process.argv.indexOf('--from-upload');
const uploadFile = uploadIdx > -1 && process.argv[uploadIdx + 1]?.[0] !== '-' ? process.argv[uploadIdx + 1] : 'content/fulltime-upload.json';

// Pages we were handed (a folder of saved files, or the JSON the admin upload widget writes).
let pages = null;
if (fromDir) {
  const files = (await readdir(fromDir)).filter((f) => /\.html?$/i.test(f)).sort();
  if (!files.length) throw new Error(`No .html files found in ${fromDir}`);
  pages = await Promise.all(files.map(async (name) => ({ name, html: await readFile(join(fromDir, name), 'utf8') })));
} else if (uploadIdx > -1) {
  const { pages: raw } = JSON.parse(await readFile(new URL(uploadFile, root), 'utf8'));
  pages = raw ? JSON.parse(raw) : [];
  if (!pages.length) {
    console.log('No uploaded pages to import.');
    process.exit(0);
  }
}

let attempts = 0;
if (pages) {
  for (const { name, html } of pages) {
    attempts++;
    try {
      const team = detectTeam(html, teams);
      if (!team) throw new Error('could not tell which team this page is for');
      apply(team, parseTeamPage(html, team), name);
    } catch (err) {
      failures++;
      console.warn(`✖ ${name}: ${err.message} – skipped`);
    }
  }
} else {
  for (const team of teams) {
    if (!team.fulltimeTeamId) continue;
    attempts++;
    const url = team.fulltimeDivisionSeasonId
      ? `https://fulltime.thefa.com/displayTeam.html?divisionseason=${team.fulltimeDivisionSeasonId}&teamID=${team.fulltimeTeamId}`
      : `https://fulltime.thefa.com/displayTeam.html?id=${team.fulltimeTeamId}`;
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'club-website-fixture-import/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      apply(team, parseTeamPage(await res.text(), team), team.name);
    } catch (err) {
      failures++;
      console.warn(`✖ ${team.name}: ${err.message} – keeping existing data`);
    }
  }
}

await writeFile(new URL('content/fixtures.json', root), JSON.stringify({ fixtures }, null, 2) + '\n');

if (unknown.length) {
  console.warn(`⚠ ${unknown.length} fixture(s) have an unrecognised status code – please check:`);
  for (const f of unknown) console.warn(`  ${f.date} ${f.home} v ${f.away}: "${f.rawScore}"`);
}
if (failures === attempts) process.exit(1);
