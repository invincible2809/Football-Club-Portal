# Admin portal guide

The admin portal is used by the **website maintainer** to keep the site up to date. The club doesn't log in itself: committee members send their updates (news, photos, fixtures changes, documents, contacts) to the maintainer, who makes the changes here. Everything is done in a web browser.

## Logging in

1. You need a free **GitHub** account (github.com) with write access to the website's repository.
2. Go to **your-website-address/admin/** and click **Login with GitHub**.

Every change you save goes live on the website within a couple of minutes.

## Fixtures – upload saved Full-Time pages

FA Full-Time blocks automatic copying, so fixtures and results are brought in from pages you save yourself. About 5 minutes a week:

1. In your browser, open each team's page on **fulltime.thefa.com** (the team links are on the club's Full-Time page).
2. Choose **File → Save Page As…** and pick **Web Page, HTML Only**. Save all the teams' pages into one folder.
3. In `/admin/` go to **Club settings → Import fixtures (upload Full-Time pages)**, click **Choose files**, select all the saved `.html` files at once, check the list shows every page, and click **Publish**.
4. A few minutes later the fixtures and results are on the site, and the uploaded files are removed automatically. Each page is matched to its team by the team names on it; any page that can't be matched is skipped (see the **Import fixtures from uploaded Full-Time pages** run under the repository's *Actions* tab).

For a one-off change (for example a late venue change), edit the fixture under **Club settings → Fixtures** and tick **Locked**, so the next import doesn't undo it.

Developers: the same import runs locally with `npm run import:fulltime -- --from <folder>`.

## Writing a news article

1. Click **News → New Article**.
2. Fill in the title, date, category and a one-line summary.
3. Write the article. **Never use children's surnames.**
4. **Also post on Facebook** is ticked by default: a few minutes after you publish, the title, summary and a link appear on the
   club's Facebook page. Untick it for website-only news, or fill in **Facebook text** to word the Facebook post differently.
   Only articles dated in the last 2 weeks are shared, and each one only once – editing it later won't post it again.
5. Click **Publish**.

Every Friday at about 5pm the club's Facebook page also gets an automatic **"This weekend's fixtures"** post. Both can be
switched off in **Club settings → Club details → Facebook posting**.

The same rules apply on Facebook as on the website: **no children's surnames, and photos only with parental consent.**

The three starter articles are samples – edit or delete them.

## Adding photos

Use **Club settings → Gallery**. Only upload photos where **every child pictured has photo consent** recorded on their registration. Describe the photo without naming anyone (e.g. "U8 Cubs celebrating after the game").

Pick the **Team** on an album and it also shows on that team's page (newest album first). Leave it empty for club-wide albums.

**Home page banner photos:** Club settings → Club details → *Home page banner photos*. Use 2–5 wide (landscape) action shots, at least 1600px wide. Backs to camera or no clear faces work best. Until you add any, the home page shows the club badge.

## Events

**Club settings → Events**: add presentation day, tournaments, fundraisers and socials with a date, optional times, place and details. Pick a team for team-only events (they also show on that team's page). The next three show on the home page, and parents can subscribe to all events in their phone calendar from the Events page. Past events move to "Earlier this season" by themselves.

## Honours

**Club settings → Honours**: add a trophy, tournament win or award with the season (e.g. 2026/27), an optional team and an optional photo. Club milestones (founded, accreditation, new teams) are the **Timeline** in Club details – they show on the About and Honours pages.

## Club shop (order requests)

**Club settings → Club shop**. The shop is built but hidden. To open it: delete the sample products, add the real ones with a price and the sizes offered, then switch on *Show the shop on the website*. A Shop link then appears in the menu and footer. Visitors send an order request that is emailed to the club (the same way as the other forms). Nothing is paid on the site: a volunteer confirms the total and how to pay and collect. If the club sells through another supplier instead, use the shop link below and leave this switched off.

## Club shop link and social media

**Club settings → Club details → Club shop**: paste the link to the club's kit or merchandise shop. It then appears in the footer and on the Join page. Leave it empty to hide it.

**Social media** (same page): add the club's Instagram, TikTok or YouTube links and their icons appear in the footer and on the Contact page.

## Academy age range

**Club settings → Football academy → School years** sets which children the "find your team" checker on the Teams page sends to the academy (Year 1 to Year 6 today).

## Sponsors

**Club settings → Sponsors**: add each sponsor with its logo. Pick a **Team** for a team (kit) sponsor – they then appear on that team's page as "Proudly sponsored by". Leave Team empty for a club sponsor.

**Club settings → Ways to sponsor**: the sponsorship options shown on the Sponsors page and what each can include. They're options to start a conversation, not priced packages – no prices are shown on the site.

## Updating club details

**Club settings → Club details** holds contacts, fees, social links and the club timeline. Leave a field empty if it isn't known yet – the website simply hides it.

Most urgent: **Club Welfare Officer**. Until it's filled in, the Safeguarding page tells parents to contact the Club Secretary.

## FAQs, documents, ground info and committee

- **Club settings → FAQs**: the questions parents ask most. The first five also show on the home page. To link a page, write `[text](/join/)`.
- **Club settings → Documents & policies**: upload the club's own policies as PDFs (safeguarding, anti-bullying, equality, photography & social media, constitution). They appear on the *Documents & policies* page; until then it says they're being finalised.
- **Club settings → Club details → Ground**: parking, toilets, accessibility, a "good to know" note and the what3words for the pitches. They show on the *Getting there* page as soon as they're filled in.
- **Club settings → Club details → Contacts**: each committee role can have a phone and an email (e.g. a welfare@ address). Empty roles show as "To be confirmed".
- **Club settings → Sponsors**: name, level, website, logo and a short description.

## Adding a new team

1. Find the team on FA Full-Time and open its page. The address contains `teamID=` (and `divisionseason=`). Copy those numbers.
2. In **Club settings → Teams**, add the team with its name exactly as on Full-Time, nickname, age group and the IDs.
3. Its fixtures appear after the next fixtures upload (see *Fixtures* above).

## Who has access

The admin portal stays with the website maintainer. Anyone with access can edit everything, so don't give club officials or coaches logins – they send updates to the maintainer. If that ever changes, add people under GitHub → repository Settings → Collaborators, and remove them when they leave a role.

## Help

If something looks broken, don't worry – every change is saved in the website's history and can be undone. Contact whoever looks after the site.
