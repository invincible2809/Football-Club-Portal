// Opens every team's FA Full-Time page in your browser, so you can save each one (Cmd+S) and import them:
//   npm run fulltime:open   then   npm run import:fulltime -- --from <folder you saved them in>
// Full-Time blocks scripted downloads, so a person has to load the pages; this only saves the clicking around.
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { teamUrl } from './lib/fulltime.mjs';

const { teams } = JSON.parse(await readFile(new URL('../content/teams.json', import.meta.url), 'utf8'));
const opener = { darwin: 'open', linux: 'xdg-open' }[process.platform];

for (const team of teams) {
  const url = teamUrl(team);
  if (!url) continue;
  console.log(`${team.name}: ${url}`);
  if (opener) execFile(opener, [url], (err) => err && console.warn(`Could not open ${url}: ${err.message}`));
}
if (!opener) console.log('\nOpen the links above in your browser (automatic opening works on macOS and Linux).');
