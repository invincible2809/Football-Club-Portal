# Castle Bromwich Lions FC – club website

The official website for **Castle Bromwich Lions FC** (youth), an England Football Accredited (1 Star) club playing in the
Central Warwickshire Youth Football League (CWYFL). Founded June 2024. Home ground: Arden Hall Playing Fields, B36 9PB.

Built with **Next.js + Tailwind CSS**. It runs on **Netlify** (current choice) or Vercel. Every page is pre-built at build time; the only server code is the GitHub login for the admin area. The brief it was built from is in [`PORTAL_PROMPT.md`](PORTAL_PROMPT.md).

## What's on the site

| Page | What it does |
|---|---|
| Home | Hero, next match with countdown, upcoming fixtures, teams, news, join/volunteer calls to action |
| Teams / team pages | One page per team with fixtures, played games, calendar subscription and Full-Time link |
| Fixtures | Every team's fixtures, filterable by team and upcoming/played |
| Tables | Explains development football (no tables) and links to Full-Time |
| News | Articles from `content/news/`, plus an opt-in Facebook feed |
| Gallery | Photo albums (consented photos only) |
| Join, Volunteer, Sponsors, Contact | Forms (hidden until a form endpoint is set; contact details shown instead) |
| Safeguarding, About, Privacy | Welfare contact, codes of conduct, club timeline, committee, ground map, privacy notice |
| `/calendars/<team>.ics` | Calendar feeds parents can subscribe to on their phones |
| `/admin/` | Browser-based editor for committee members (Decap CMS) |

## Getting started (developers)

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # Full-Time parser tests
npm run build        # production build
npm start            # run the production build locally
npm run import:fulltime   # pull latest fixtures from FA Full-Time into content/fixtures.json
```

Needs Node 20 or newer.

## Where the content lives

Everything editable is in `content/`. Committee members edit it through `/admin/`; developers can edit the files directly.

| File | Contents |
|---|---|
| `content/club.json` | Club details, contacts, ground, social links, fees, form endpoint, timeline. `null` means **TBD** and is hidden on the site |
| `content/teams.json` | Teams with their FA Full-Time team IDs |
| `content/fixtures.json` | Fixtures and results (updated automatically from Full-Time) |
| `content/venues.json` | Maps Full-Time venue names to tidy names and postcodes |
| `content/news/*.md` | News articles (Markdown with a short header) |
| `content/sponsors.json`, `content/gallery.json` | Sponsors and photo albums |
| `public/images/crest.png` | Club crest – **placeholder cropped from Facebook; replace with the high-res file** |

## Fixtures from FA Full-Time

`scripts/import-fulltime.mjs` reads each team's Full-Time page and merges the fixtures into `content/fixtures.json`.
The **Import fixtures from FA Full-Time** GitHub Action runs it every morning and commits any changes, then triggers a Vercel redeploy.

- It never deletes fixtures (Full-Time only shows recent results), and keeps existing data if Full-Time can't be reached.
- Fixtures edited by hand can be marked `"locked": true` so the import won't overwrite them.
- Full-Time status codes: `X - X` played (no score – development football), `P - P` postponed, `A - A` abandoned, `C - C` cancelled. Anything else is shown as "Check status" and logged as a warning.
- Adding a team: add it to `content/teams.json` with its Full-Time team ID (and division-season ID) – fixtures appear after the next import.

## Deploying on Netlify

1. **Production branch.** Merge this work into `main` on GitHub. Netlify deploys that branch, and `public/cms-config.yml` points the editor at `main` too.
2. **Create the site.** In Netlify: *Add new site → Import an existing project → GitHub*, pick `Football-Club-Portal`, branch `main`. Netlify detects Next.js and reads `netlify.toml`, so leave the build settings as they are. Click *Deploy*. You get an address like `castlebromwichlionsfc.netlify.app` (rename it under *Site configuration → Change site name*).
3. **Set the site address** in `content/club.json` (`siteUrl`) and `public/cms-config.yml` (`base_url` and `site_url`), or add the club's own domain under *Domain management*.
4. **Daily redeploy.** *Site configuration → Build & deploy → Build hooks → Add build hook* for `main`. In GitHub, *Settings → Secrets and variables → Actions*, save it as `DEPLOY_HOOK_URL`.
5. **Forms.** Create a free form endpoint (e.g. Formspree) and paste its URL into *Club settings → Form endpoint*. Until then forms are hidden and visitors see phone/Facebook contact details instead.

### Deploying on Vercel instead

Import the repo at vercel.com (*Add New → Project*); no settings needed. Use a Vercel Deploy Hook (*Settings → Git → Deploy Hooks*) as `DEPLOY_HOOK_URL`, and put the environment variables below under *Settings → Environment Variables*. Vercel's free Hobby plan is for non-commercial use.

### Visitor analytics

The site includes **Vercel Web Analytics** (`<Analytics />` in `app/layout.tsx`). It only works when the site is hosted on Vercel:
open the project in Vercel → **Analytics** tab → **Enable**, then redeploy. Visitor and page-view numbers appear in that tab.
It's cookie-free, so no cookie banner is needed. On Netlify the component does nothing.

### Admin login (`/admin/`)

Committee members log in to the editor with a **GitHub account**, and need write access to the repository (GitHub → *Settings → Collaborators*).

1. On GitHub: *Settings → Developer settings → OAuth Apps → New OAuth App*.
   - Homepage URL: the site address, e.g. `https://castlebromwichlionsfc.netlify.app`
   - Authorization callback URL: `https://castlebromwichlionsfc.netlify.app/api/callback/`
2. Copy the **Client ID**, generate a **Client secret**.
3. In Netlify, *Site configuration → Environment variables*, add `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET`, then redeploy (*Deploys → Trigger deploy*).
4. Optional: if the repository is public, add `GITHUB_OAUTH_SCOPE` = `public_repo` so the login asks for less access.

## Pending club details (TBD)

These are not yet known. They're `null` in `content/club.json`, hidden on the site, and listed as warnings on every build (`npm run check:content`):

- [ ] Club Welfare Officer – **safeguarding requirement**; the site shows the Secretary until it's set
- [ ] Treasurer
- [ ] Club email address
- [ ] Fees & subs, and payment method / link
- [ ] Form endpoint (enables online forms)
- [ ] Instagram and TikTok links
- [ ] Facebook page URL (`facebook.com/<page>`) for the news-page feed
- [ ] Accreditation date and other timeline milestones
- [ ] Any teams outside U8, with their Full-Time IDs
- [ ] High-res club crest file
- [ ] Training times and managers for each team
- [ ] Real web address (domain) – update `siteUrl` and the admin config

Sample news articles are marked `sample: true` and say "[Sample article – replace or delete]".

## Child protection

- No squad lists or children's surnames anywhere on the site (matching Full-Time's own policy).
- Gallery photos only with recorded parental consent; children are never named.
- Team managers' phone numbers aren't published; enquiries go through the club.
- No advertising cookies. Visitor numbers come from **Vercel Web Analytics**, which is cookie-free and anonymous. The Facebook feed only loads when a visitor clicks to load it.

See [`docs/ADMIN-GUIDE.md`](docs/ADMIN-GUIDE.md) for the volunteer guide.
