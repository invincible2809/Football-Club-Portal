# Castle Bromwich Lions FC – club website

The official website for **Castle Bromwich Lions FC** (youth), an England Football Accredited (1 Star) club playing in the
Central Warwickshire Youth Football League (CWYFL). Founded June 2024. Home ground: Arden Hall Playing Fields, B36 9PB.

Built with **Next.js + Tailwind CSS**. Hosted free on **Cloudflare Pages** (currently also live at https://castlebromwichlionsfc.vercel.app until the move is finished). Every page is pre-built as static HTML into `out/`; the only server code is the GitHub login for the admin area, in `functions/api/` (Cloudflare Pages Functions). The brief it was built from is in [`PORTAL_PROMPT.md`](PORTAL_PROMPT.md).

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
The **Import fixtures from FA Full-Time** GitHub Action runs it every morning and commits any changes, then triggers a fresh deploy.

- It never deletes fixtures (Full-Time only shows recent results), and keeps existing data if Full-Time can't be reached.
- Fixtures edited by hand can be marked `"locked": true` so the import won't overwrite them.
- Full-Time status codes: `X - X` played (no score – development football), `P - P` postponed, `A - A` abandoned, `C - C` cancelled. Anything else is shown as "Check status" and logged as a warning.
- Adding a team: add it to `content/teams.json` with its Full-Time team ID (and division-season ID) – fixtures appear after the next import.

## Hosting on Cloudflare Pages

Cloudflare's free plan allows commercial use, has unlimited bandwidth for static pages, and about 500 builds a month –
plenty for the daily fixture import. (Vercel's free Hobby plan doesn't allow paid maintenance work; Netlify's free plan
has a hard credit cap that daily rebuilds would use up.)

1. **Create the project:** Cloudflare dashboard → *Workers & Pages → Create → Pages → Connect to Git* → pick this repo.
   - Production branch: `main`
   - Framework preset: *None* · Build command: `npm run build` · Build output directory: `out`
   - Environment variable: `NODE_VERSION` = `22`
   Cloudflare then deploys `main` on every push, including the daily fixture commits.
2. **Site address:** set in `content/club.json` (`siteUrl`) and `public/cms-config.yml` (`base_url`, `site_url`). Change all three to the
   `*.pages.dev` address once the project exists, and again when the club's own domain is added (*Custom domains* tab).
3. **Daily redeploy:** *Settings → Builds → Deploy hooks* → create a hook for `main`. In GitHub, *Settings → Secrets and variables → Actions*,
   save it as `DEPLOY_HOOK_URL`. The daily import then rebuilds even when fixtures didn't change, so "upcoming" and "played" move over.
4. **Forms:** create a free form endpoint (e.g. Formspree) and paste its URL into *Club settings → Form endpoint*. Until then forms are
   hidden and visitors see phone/Facebook contact details instead.
5. **GitHub default branch:** set it to `main` (GitHub → *Settings → General*), otherwise the daily import workflow won't run.

Test locally exactly as Cloudflare serves it: `npm run build && npx wrangler pages dev out`.

### Visitor analytics

Use **Cloudflare Web Analytics**: Pages project → *Metrics → Web Analytics → Enable*. Cloudflare adds the tracking snippet itself on the
next deploy – no code change. It's cookie-free and anonymous, so no cookie banner is needed.

### Admin login (`/admin/`)

Committee members log in to the editor with a **GitHub account**, and need write access to the repository (GitHub → *Settings → Collaborators*).

1. On GitHub: *Settings → Developer settings → OAuth Apps → New OAuth App*.
   - Homepage URL: the live site address
   - Authorization callback URL: `<live site address>/api/callback/`
2. Copy the **Client ID**, generate a **Client secret**.
3. In Cloudflare, Pages project → *Settings → Variables and Secrets*, add `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET`
   (type *Secret*, Production), then retry the latest deployment.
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
- [ ] Club's own domain (optional) – castlebromwichlionsfc.co.uk planned

Sample news articles are marked `sample: true` and say "[Sample article – replace or delete]".

## Child protection

- No squad lists or children's surnames anywhere on the site (matching Full-Time's own policy).
- Gallery photos only with recorded parental consent; children are never named.
- Team managers' phone numbers aren't published; enquiries go through the club.
- No advertising cookies. Visitor numbers come from **Cloudflare Web Analytics**, which is cookie-free and anonymous. The Facebook feed only loads when a visitor clicks to load it.

See [`docs/ADMIN-GUIDE.md`](docs/ADMIN-GUIDE.md) for the volunteer guide.
