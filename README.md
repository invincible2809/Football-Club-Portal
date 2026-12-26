# Castle Bromwich Lions FC – club website

The official website for **Castle Bromwich Lions FC** (youth), an England Football Accredited (1 Star) club playing in the
Central Warwickshire Youth Football League (CWYFL). Founded June 2024. Home ground: Arden Hall Playing Fields, B36 9PB.

Built with **Next.js + Tailwind CSS**. Hosted free on **Cloudflare Pages** (live at https://castlebromwichlionsfc.pages.dev; the old Vercel copy is being retired). Every page is pre-built as static HTML into `out/`; the only server code is the GitHub login for the admin area, in `functions/api/` (Cloudflare Pages Functions). The brief it was built from is in [`PORTAL_PROMPT.md`](PORTAL_PROMPT.md).

## What's on the site

| Page | What it does |
|---|---|
| Home | Hero, next match with both club badges and countdown, upcoming fixtures, teams, news, parent FAQs, join/volunteer calls to action, sponsors |
| Getting there | Home ground with map links, the club's ground map, a pitch guide (sizes, ours highlighted), parking/toilets/AED/notes; every away ground with map links |
| Academy | Castle Lions Football Academy (development section, ages 5–11): who, when, where, cost, booking by phone/WhatsApp, Instagram, poster. Edit in admin → Club settings → Football academy |
| Committee | Who does what, with phone/email per role; team managers (no phone numbers) |
| Documents & policies | FA codes of conduct and safeguarding guidance, plus the club's own policy PDFs uploaded in /admin/ |
| Teams | "Find your team" pathway (academy → match teams → more age groups) and a date-of-birth checker that gives the school year, age group and the club's options (runs in the browser; nothing is stored). School-year maths in `lib/age.mjs` |
| Honours | Trophy cabinet (`content/honours.json`) and club milestones (the timeline in `content/club.json`) |
| Team pages | One page per team with fixtures, team events, latest photos, played games, team sponsor (or a 'Sponsor the team' box), calendar subscription and Full-Time link |
| Fixtures | Every team's fixtures, filterable by team and upcoming/played |
| Tables | Explains development football (no tables) and links to Full-Time |
| News | Articles from `content/news/`, plus an opt-in Facebook feed |
| Gallery | Photo albums grouped by team (consented photos only) |
| Events | Presentation day, tournaments, fundraisers, socials (`content/events.json`); next three on the home page; `/calendars/events.ics` feed |
| Sponsors | Club and team sponsors, ways to sponsor – options, not priced packages (`content/sponsorship.json`), teams still looking for a sponsor |
| Home page photos | `heroPhotos` in `content/club.json` – cross-fading banner photos with a pause button; the badge banner shows until photos are added |
| Join, Volunteer, Sponsors, Contact | Forms (hidden until a form endpoint is set; contact details shown instead) |
| Safeguarding, About, Privacy | Welfare contact, codes of conduct, club timeline, committee, ground map, privacy notice |
| `/calendars/<team>.ics` | Calendar feeds parents can subscribe to on their phones |
| `/admin/` | Browser-based editor for the website maintainer (Decap CMS). The club sends updates to the maintainer rather than editing the site itself |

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

Everything editable is in `content/`. The website maintainer edits it through `/admin/` or directly in the files; the club sends its updates to the maintainer.

| File | Contents |
|---|---|
| `content/club.json` | Club details, contacts, ground, social links, fees, form endpoint, timeline. `null` means **TBD** and is hidden on the site |
| `content/teams.json` | Teams with their FA Full-Time team IDs |
| `content/fixtures.json` | Fixtures and results (updated automatically from Full-Time) |
| `content/venues.json` | Maps Full-Time venue names to tidy names and postcodes |
| `content/news/*.md` | News articles (Markdown with a short header) |
| `content/sponsors.json`, `content/gallery.json` | Sponsors and photo albums |
| `public/images/crest.png` | Club badge (shield, transparent background). Icons and the share image are made from it |

## Fixtures from FA Full-Time

`scripts/import-fulltime.mjs` reads each team's Full-Time page and merges the fixtures into `content/fixtures.json`.
Full-Time blocks automated downloads (a Cloudflare bot check answers HTTP 403), so the pages are saved by a person:

1. `npm run fulltime:open` opens every team's Full-Time page in your browser.
2. Save each one (Cmd+S, *Web Page, HTML Only*) into one folder.
3. `npm run import:fulltime -- --from <folder>`, then commit `content/fixtures.json`. Or upload the saved pages in `/admin/` → Import fixtures, and the GitHub Action does steps 3 for you.

The **Daily redeploy** GitHub Action only triggers a fresh deploy each morning, so "upcoming" and "played" move over.

- It never deletes fixtures (Full-Time only shows recent results), and keeps existing data if Full-Time can't be reached.
- Fixtures edited by hand can be marked `"locked": true` so the import won't overwrite them.
- Opponents' club badges come from the same Full-Time page (`homeLogo`/`awayLogo`) and load from The FA's image server; if one is missing the club's initials show instead.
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
   save it as `DEPLOY_HOOK_URL`. The daily redeploy rebuilds even when fixtures didn't change, so "upcoming" and "played" move over.
4. **Forms:** `functions/api/submit.js` emails each submission via [Resend](https://resend.com). Create a Resend API key, then in *Settings →
   Variables and Secrets* add `RESEND_API_KEY` (as *Secret*). The recipient inbox, `FORM_TO_EMAIL`, is set in `wrangler.toml`; optionally add
   `FORM_FROM_EMAIL` once the club's domain is verified in Resend (until then Resend only delivers to the account owner's email). Retry the deployment, then set
   *Club settings → Form endpoint* to `/api/submit`. Until then forms are hidden and visitors see phone/Facebook contact details instead.
   **Stop spam (recommended):** in the Cloudflare dashboard go to *Turnstile → Add widget* (free, hostname = the site's domain). Copy the **site key** into
   *Club settings → Turnstile site key*, and add the **secret key** as a Pages secret named `TURNSTILE_SECRET`. Forms then show a "Verify you are human"
   box and `/api/submit` rejects requests without a passing token. With neither set, forms work as before (but anyone can flood them).
5. **GitHub default branch:** set it to `main` (GitHub → *Settings → General*), otherwise the daily import workflow won't run.

Test locally exactly as Cloudflare serves it: `npm run build && npx wrangler pages dev out`.

### Visitor analytics

Use **Cloudflare Web Analytics**: Pages project → *Metrics → Web Analytics → Enable*. Cloudflare adds the tracking snippet itself on the
next deploy – no code change. It's cookie-free and anonymous, so no cookie banner is needed.

### Admin login (`/admin/`)

The website maintainer logs in to the editor with a **GitHub account** that has write access to the repository. The admin portal stays with the maintainer: club officials don't get logins – they send updates to the maintainer.

1. On GitHub: *Settings → Developer settings → OAuth Apps → New OAuth App*.
   - Homepage URL: the live site address
   - Authorization callback URL: `<live site address>/api/callback/`
2. Copy the **Client ID**, generate a **Client secret**.
3. In Cloudflare, Pages project → *Settings → Variables and Secrets*, add `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET`
   (type *Secret*, Production), then retry the latest deployment.
4. The login asks GitHub for `public_repo` only. If the repository is ever made private, set `GITHUB_OAUTH_SCOPE` = `repo`.

## Facebook posting

Part of the Matchday plan. The **Post to Facebook** GitHub Action (`.github/workflows/facebook.yml`, script `scripts/post-to-facebook.mjs`):

- **News:** when an article is published in `/admin/` with **Also post on Facebook** ticked, it waits until the article page is live,
  then posts the title and summary (or the custom *Facebook text*) with a link to the club's Facebook page. Only articles dated in the
  last 2 weeks are posted, sample articles never are, and articles dated in the future are posted on their date (daily check, ~7:40am).
- **Fixture reminders:** every Friday at ~5pm it posts "This weekend's fixtures" from `content/fixtures.json` (skipped if there are none).
- Everything posted is recorded in `content/facebook-log.json`, so nothing is posted twice. Delete an entry there to post it again.
- Either part can be switched off in *Club settings → Club details → Facebook posting*.
- Until the two secrets below exist it runs as a dry run and shows in the Action log what it *would* post.
- Preview locally: `node scripts/post-to-facebook.mjs news --dry-run` (or `fixtures`).

**Setting it up (once):**

1. The club adds the maintainer's Facebook account to the Page with permission to create posts
   (Page → *Settings → Page access → Add new*, Facebook access). No passwords are shared.
2. On [developers.facebook.com](https://developers.facebook.com/apps) create an app (*Business* type, use case
   *Manage everything on your Page*) with the permissions `pages_manage_posts`, `pages_read_engagement` and `pages_show_list`.
   Fill in the privacy policy URL (`<site>/privacy/`) and switch the app to **Live** – posts from an app in development mode
   aren't shown to the public.
3. In the *Graph API Explorer*, pick the app, generate a **User token** with those permissions, then extend it to a long-lived
   token (*Access Token Debugger → Extend Access Token*).
4. Call `GET /me/accounts` with the long-lived token. Copy the club page's `id` and `access_token` – a Page token made from a
   long-lived user token doesn't expire.
5. In GitHub, *Settings → Secrets and variables → Actions*, add `FB_PAGE_ID` and `FB_PAGE_TOKEN`.
6. Test: *Actions → Post to Facebook → Run workflow* → `fixtures`.

The Page token stops working if the maintainer's Facebook password changes or their Page access is removed – repeat steps 3–5.
The API version defaults to v27.0; override with an `FB_GRAPH_VERSION` secret/variable if Meta retires it.

## Pending club details (TBD)

These are not yet known. They're `null` in `content/club.json`, hidden on the site, and listed as warnings on every build. Run `npm run check:content` any time for the full list, grouped by who can supply each item:

- [x] Club Welfare Officer – set
- [ ] Treasurer
- [ ] Club email address
- [ ] Fees & subs, and payment method / link
- [x] Form endpoint (online forms on via `/api/submit`; needs the Resend key to send email)
- [x] Social media – Facebook only (the club has no other accounts)
- [ ] Facebook page URL (`facebook.com/<page>`) for the news-page feed
- [ ] Accreditation date and other timeline milestones
- [ ] Any teams outside U8, with their Full-Time IDs
- [x] Official club badge (received Dec 2026)
- [ ] Training times and managers for each team
- [ ] Club policies as PDFs (safeguarding, anti-bullying, equality, photography & social media, constitution) for *Documents & policies*
- [ ] Ground details: parking, toilets, accessibility, what3words (*Getting there*)
- [ ] Role emails (e.g. welfare@) once the domain is set up
- [ ] Club's own domain (optional) – castlebromwichlionsfc.co.uk planned

Sample news articles are marked `sample: true` and say "[Sample article – replace or delete]".

## Child protection

- No squad lists or children's surnames anywhere on the site (matching Full-Time's own policy).
- Gallery photos only with recorded parental consent; children are never named.
- Team managers' phone numbers aren't published; enquiries go through the club.
- No advertising cookies. Visitor numbers come from **Cloudflare Web Analytics**, which is cookie-free and anonymous. The Facebook feed only loads when a visitor clicks to load it.

See [`docs/ADMIN-GUIDE.md`](docs/ADMIN-GUIDE.md) for the admin portal guide (for the website maintainer).
