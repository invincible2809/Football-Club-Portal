#!/usr/bin/env node
// Lists what is still missing from the site: club details marked TBD (null), empty sections and launch steps.
// Run `npm run check:content` for the list, grouped by who can supply each item. It also runs before every build;
// in GitHub Actions each item shows as a warning on the run.
import { readFile } from 'node:fs/promises';

const read = async (f) => JSON.parse(await readFile(new URL(`../content/${f}`, import.meta.url), 'utf8'));
const club = await read('club.json');
const { teams } = await read('teams.json');
const { packages } = await read('sponsorship.json');
const { documents } = await read('documents.json');
const { events } = await read('events.json');
const { albums } = await read('gallery.json');
const { honours } = await read('honours.json');
const shop = await read('shop.json');
const headers = await readFile(new URL('../public/_headers', import.meta.url), 'utf8').catch(() => '');
const newsDir = new URL('../content/news/', import.meta.url);
const { readdir } = await import('node:fs/promises');
const samples = [];
for (const f of (await readdir(newsDir)).filter((n) => n.endsWith('.md'))) if (/^sample:\s*true/m.test(await readFile(new URL(f, newsDir), 'utf8'))) samples.push(f);

const ownFiles = documents.filter((d) => d.file && d.source !== 'The FA').map((d) => d.title.toLowerCase());
const missingPolicies = ['safeguarding', 'anti-bullying', 'equality', 'photography', 'constitution'].filter((w) => !ownFiles.some((t) => t.includes(w)));

const empty = (v) => v == null || v === '';
const missingOn = (key) => teams.filter((t) => empty(t[key])).length;
const n = teams.length;

// [is it missing?, what is missing, important]
const groups = {
  'Committee: names and contact details': [
    [empty(club.contacts.welfareOfficer), 'Club Welfare Officer (safeguarding: the site shows the Secretary until this is set)', true],
    [empty(club.contacts.treasurer), 'Treasurer'],
    [empty(club.email), 'Club email address'],
  ],
  'Committee: money': [
    [empty(club.fees), 'Fees and subs'],
    [empty(club.paymentUrl), 'Payment method or link'],
  ],
  'Team managers': [
    [missingOn('manager') > 0, `Manager for ${missingOn('manager')} of ${n} teams`],
    [missingOn('training') > 0, `Training day, time and place for ${missingOn('training')} of ${n} teams`],
  ],
  'Documents and ground': [
    [missingPolicies.length > 0, `The club's own policy PDFs still missing: ${missingPolicies.join(', ')}`],
    [empty(club.ground.accessibility), 'Ground: accessibility'],
    [empty(club.ground.what3words), 'Ground: what3words for the pitches'],
  ],
  'Social media and club history': [
    [empty(club.social.facebookPagePluginUrl), 'Facebook page address for the news feed'],
    [empty(club.accreditation.date), 'Date of the FA Accreditation (timeline)'],
    [empty(club.shop?.url), 'Club shop link, if the club has one'],
  ],
  'Content still to add (admin area)': [
    [albums.length === 0, 'Gallery: photos where every child has consent recorded'],
    [events.length === 0, 'Events: presentation day, tournaments, fundraisers, socials'],
    [honours.length === 0, 'Honours: trophies, cups and awards'],
    [samples.length > 0, `News: ${samples.length} sample article${samples.length === 1 ? '' : 's'} to replace or delete`],
  ],
  'Launch (developer)': [
    [!shop.enabled, 'Club shop is built but hidden: add the products and prices, then switch it on in Club settings → Club shop'],
    [shop.enabled && shop.products.some((p) => p.sample || empty(p.price)), 'Club shop: sample products or missing prices'],
    [empty(club.formEndpoint), 'Form endpoint: online forms are hidden until it is set', true],
    [/X-Robots-Tag:\s*noindex,\s*nofollow/.test(headers), 'Still hidden from search engines: delete the PRE-LAUNCH block in public/_headers when the club is ready'],
    [/\.pages\.dev/.test(club.siteUrl ?? ''), "Still on the .pages.dev address: connect the club's own domain (and update siteUrl, public/cms-config.yml)"],
  ],
};

const gha = process.env.GITHUB_ACTIONS === 'true';
let total = 0;
for (const [group, items] of Object.entries(groups)) {
  const todo = items.filter(([missing]) => missing);
  if (!todo.length) continue;
  total += todo.length;
  if (!gha) console.log(`\n${group}`);
  for (const [, label, important] of todo) console.log(gha ? `::warning title=${group}::${label}` : `  ${important ? '⚠' : '-'} ${label}`);
}
if (!gha) console.log(total ? `\n${total} item${total === 1 ? '' : 's'} still to do.` : 'Nothing pending.');
