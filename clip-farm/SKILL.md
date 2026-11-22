---
name: clip-farm
description: End-to-end playbook for earning from paid clipping campaigns (GTA 6 / gaming first). Finds campaigns and source videos, cuts vertical clips with clip.py, posts them to YouTube Shorts / Instagram Reels / TikTok, and submits the links back for payment. Use when the user says "run the clip farm", "find me clips to make", "clip and post", "submit my clips", or asks how clipping works.
---

# Clip Farm: find → clip → post → submit → get paid

This file is both a guide for a person and a runbook for Claude. Sections A–E explain the business. Section F is the automated loop Claude runs. Section G lists the files, keys and the state Claude keeps between runs.

---

## 0. Rules Claude must follow (read first)

1. **Only clip footage you are allowed to use.** That means footage from a creator who runs a paid clipping campaign (sections B.2 and C), or the user's own footage. Never clip random YouTube or Twitch videos to post. That gets accounts copyright strikes, and the platforms won't pay for it anyway.
2. **Follow each campaign's rules exactly.** Rules cover clip length, required tag or mention, required hashtags, banned content, minimum views and which platforms count. Store them in `state.json` and check every clip against them before posting.
3. **The person does these, never Claude:** creating accounts, passwords, 2FA codes, CAPTCHAs, accepting terms, connecting payout or bank details, and any OAuth "Allow" screen.
4. **Approval gates.** Posting publishes public content, and submitting a link fills a form. Before each batch, Claude shows the queue (clip, platform, caption, time) and waits for a clear "yes" in chat. One "yes" covers that batch only.
5. **No spam tactics.** Don't use fake accounts, re-upload the same clip many times on one account, buy views, use engagement pods or try to dodge platform detection. Platforms ban for this and campaigns reject the views.
6. **Use only official APIs or the platform's own scheduler.** Don't use scripts that drive a logged-in browser to mass-post.
7. **Be honest with the user about money.** Most first clips earn $0. Never promise income.

---

## A. Why clip

- **Creators pay for reach.** Streamers and brands pay clippers per 1,000 views to spread short highlights of their streams on Shorts, Reels and TikTok. A big streamer can't cut 50 clips a day themselves.
- **You don't need an audience.** Short-form feeds push videos to people who don't follow you, so a brand-new account can get views if the clip is good.
- **It costs nothing to start.** You need a laptop, free tools (yt-dlp, ffmpeg, Whisper and `clip.py`) and free social accounts.
- **GTA 6 is a good niche right now.** It's one of the biggest gaming releases ever, so gameplay streams draw huge interest and many streamers run clipping campaigns.
- **How the pay works:** typically $1–$5 per 1,000 views (CPM), paid once a clip is approved and passes the campaign's view minimum. Some campaigns cap pay per clip. For example, a clip at 200k views at a $2 CPM earns $400.
- **The honest part:** most beginners earn little at first. Content Rewards reports that about 4.85% of first-time submitters get paid. Pay rates change often. Many "best clipping platform" articles are written by the platforms themselves. Treat this as a volume and skill game.

### Script for a 30-second reel

| Beat | Line |
|---|---|
| **Hook (0–3 s)** | "GTA 6 streamers will PAY you to post their clips. Here's how." |
| **Step 1** | "Join a clipping campaign on a site like Content Rewards. You get the footage and the rules." |
| **Step 2** | "Cut the craziest 30 seconds and make it vertical with big captions. Free tools do this in minutes." |
| **Step 3** | "Post it on your own TikTok, Reels and Shorts, then paste the link back." |
| **Step 4** | "You get paid per 1,000 views, usually $1 to $5." |
| **Warning** | "Only clip campaign footage, or you'll get copyright strikes. And most people's first clip earns nothing. Keep posting." |
| **CTA** | "Comment CLIP and I'll send you the tool list." |

---

## B. How to clip

The tool is `clip.py` at `/Users/etqadkhan/Downloads/video_edit/clip.py`. Use that path, or `cd` there first, when running from another folder. It finds the loudest moments, cuts them to vertical 1080×1920, zooms in on the gameplay, burns in captions and adds a hook title.

### Install once

```bash
pip install -U "yt-dlp[default]" faster-whisper pillow
brew install ffmpeg node   # Windows: winget install ffmpeg; winget install OpenJS.NodeJS
```

### Commands

```bash
# Hindi or Hinglish streamer: captions in Roman letters ("AUR BHI ZYADA SUNDAR")
python clip.py "<video url>" --clips 5 --length 30 --captions --hinglish --whisper-model medium --hook "<hook>" --out out/<campaign>

# English streamer
python clip.py "<video url>" --clips 5 --length 30 --captions --lang en --hook "<hook>" --out out/<campaign>

# Only search part of a long stream (local file)
python clip.py stream.mp4 --start 1:00:00 --end 2:30:00 --clips 8

# Record a live stream for 60 minutes, then clip it
python clip.py --live "https://www.twitch.tv/<channel>" --record-minutes 60
```

For a URL, the script downloads only the audio first to find moments, then downloads just the clip sections. It never downloads the whole video.

**Options:** `--layout zoom|blur|fill`, `--hook-secs 3`, `--skip-edges 60` (skips the intro and outro), `--whisper-model small|medium` (medium is more accurate but slower).

### What makes a clip that earns

- **The first 1–2 seconds decide everything.** Start on the action or the reaction, not the build-up. Write a different hook for each clip that says what happens, like "HE CRASHED A $2M SUPERCAR". Never reuse one generic hook.
- **Length:** 15–35 seconds performs best. Stay inside the campaign's limits.
- **Captions on, always.** Most people watch muted.
- **One moment per clip.** End right after the payoff so the clip loops well.
- **Before posting,** look at frames at 1 s, the middle and the end. Make sure there's no black screen, no end-screen, no other creator's watermark and nothing banned by the campaign.

---

## B.2 Where to find videos to clip

Footage must come with permission. Look in this order:

1. **The campaign page.** Each campaign on the platforms in section C links the source. That might be the streamer's YouTube, Twitch or Kick channel, VOD links or a Google Drive folder of raw footage. This is the main source.
2. **Streamers' Discord servers.** Many run their own campaigns in channels like `#clipping` or `#campaigns`, through bots such as Clipify or SX Bot. They post fresh VOD links daily.
3. **KICK Bounties.** Kick publishes rewarded clipping tasks for streamers on its platform.
4. **The streamer's own VODs, but only if they have an active campaign.** Fresh VODs (within 24–48 h) beat old ones. Grab the most-watched streams first. Long GTA RP and story streams are full of moments.

**Finding new campaigns:** search "<streamer> clipping campaign", check each GTA 6 streamer's bio and Discord, and sort the campaign list by CPM and budget left.

### Picking campaigns (Claude scores each one)

- Higher CPM is better. More budget left is better. A lower view minimum is better.
- The campaign must accept the platforms the user has accounts on.
- The language must match the user's audience. Hindi or Hinglish suits Indian streamers.
- Skip campaigns with under about 20% of the budget left, or with rules that can't be met.

---

## C. Where to submit the clips

| Platform | Link | Notes |
|---|---|---|
| Content Rewards (Whop) | https://contentrewards.com | Biggest marketplace. Pays per 1k views. No audience needed |
| Vyro | Search "Vyro clipping" and check the official site | Backed by MrBeast. Big in gaming, Twitch and Kick. A post must reach 5,000 views before it earns. Pay is capped per clip |
| Clipping.net | https://clipping.net | Campaign-based, pays per view |
| ClipAffiliates | https://www.clipaffiliates.com | Clipping and UGC campaigns |
| Clipster | Search "Clipster clipping" | Per-view campaigns |
| KICK Bounties | https://kick.com | Prize-style rewards for Kick creators |
| FindClout | https://findclout.com | Says it has clearer payout terms |
| Streamer Discords | — | Submit in the campaign channel or through the bot |

**How submitting works:** post the clip publicly on your own account. Copy the post URL. Paste it into the campaign's "Submit" form. The platform tracks views for you. Once the clip is approved and passes the minimum, you get paid out to the payout method you connected yourself. Check each platform's current terms, because rates and rules change often.

---

## D. Setting up YouTube, Instagram and TikTok accounts, and posting

### Account setup (the person does this, about 30 minutes, once)

- Use one dedicated email for the clipping brand, and turn on 2FA everywhere.
- Pick one niche name and use it on all three platforms, for example `gta6.moments.hindi`. Use the same profile picture and the same bio, something like "Daily GTA 6 highlights 🔥 | Clips from @streamer".
- **YouTube:** create a channel under the Google account and verify the phone number. That unlocks longer videos and custom thumbnails. Shorts are any vertical video under 3 minutes.
- **Instagram:** create the account, then go to Settings → Account type → switch to Creator or Business. That's needed for the API, insights and scheduling. Connecting a Facebook Page also enables Meta Business Suite scheduling.
- **TikTok:** create the account and switch to a Business account for analytics and web scheduling.
- Keep all accounts public. Campaigns can't count views on private posts.
- **Warm-up (recommended):** for the first 2–3 days, scroll and engage in the niche for 10–15 minutes a day before posting, so each platform learns what the account is about.
- Record every account's handle in `state.json → accounts`. **Never record passwords.**

### Posting by hand (fine at first)

1. Upload the 1080×1920 MP4 in the mobile app or on the website.
2. **Caption:** hook line, then the credit line the campaign requires (for example "🎮 @streamer"), then 3–5 hashtags such as `#gta6 #gta6gameplay #gaming #<streamer>` plus any the campaign requires.
3. **Title (YouTube):** use the hook text plus `#shorts`.
4. Pick a cover frame at the peak moment.
5. Copy the post URL and submit it (section C).

### Posting by API (for automation, see section E)

- **YouTube Data API v3** (`videos.insert`): each upload uses about 1,600 of the default 10,000 daily quota units, which is about 6 uploads a day. Videos uploaded by an unaudited API project are forced to private until the project passes Google's audit. Until then, use YouTube Studio scheduling.
- **Instagram API** (Content Publishing, `media_type=REELS`): needs a Creator or Business account and an app token. The video must sit at a public URL while it publishes. There's a daily cap on API posts per account; check the current number.
- **TikTok Content Posting API:** needs an approved developer app. Unaudited apps can only post with private (`SELF_ONLY`) visibility, which is useless for campaigns until the app is audited.

---

## E. How to bulk post

Pick the simplest option that works. Options 1 and 2 need no API approval.

1. **The platforms' own free schedulers (recommended to start):**
   - **YouTube Studio:** upload several Shorts and set each to Schedule.
   - **Meta Business Suite:** schedule Instagram (and Facebook) Reels in bulk.
   - **TikTok on the web** (tiktok.com/upload): choose Schedule, up to about 10 days ahead.

   Claude prepares a `post_queue.csv` (file, platform, caption, time). The person uploads the clips in one session of about 15 minutes.
2. **A third-party scheduler** (Buffer, Metricool, Later and others): one upload goes to all three platforms. Free plans limit channels and queued posts, so check current limits. Claude can fill their CSV bulk-import template from `post_queue.csv`.
3. **Fully automated through official APIs:** once the user has API apps approved (section D), Claude runs an upload script with tokens read from `.env`. This only happens after the approval gate (rule 4).

### Pacing rules

- Post 1–3 clips a day per account, spaced at least 3 hours apart. Use the audience's peak hours, for example 12:00–14:00 and 19:00–23:00 IST for Indian viewers.
- Post the same clip once per platform. Never re-post it on the same account.
- Give each platform a slightly different caption.
- Stop and tell the user if a platform shows a warning, strike, shadowban sign or a sudden drop in reach.

---

## F. The automated loop (Claude runs this)

Run it from the folder that holds `clip.py`. Keep everything in `clipfarm/state.json`.

```text
1. LOAD     Read clipfarm/state.json and .env. If accounts are missing, walk the user
            through section D and stop.
2. FIND     Browse the campaign platforms (section C) in the user's browser. They sign in
            themselves. List open GTA 6 and gaming campaigns and score them (section B.2).
            Show the top 3 with CPM, budget left, rules and source link.
            GATE: the user picks which campaigns to join and joins or accepts terms themselves.
3. SAVE     For each joined campaign, write its rules to state.json → campaigns[].
4. SOURCE   For each campaign, find the newest allowed footage (section B.2). Skip VODs
            already in state.json → sources[].
5. CLIP     python clip.py <url> --clips N --length <campaign max ≤ 35> --captions
            [--hinglish | --lang en] --out clipfarm/out/<campaign>/<date>
            Then write a different hook for each clip from its .srt transcript and re-render
            with --hook. Check frames at 1 s, the middle and the end (section B checklist).
            Drop any clip that fails a campaign rule.
6. QUEUE    Write clipfarm/post_queue.csv: file, platform, title or caption, hashtags,
            credit line, scheduled time (pacing rules from section E).
            GATE: show the queue and wait for the user's "yes" to post this batch.
7. POST     Use option E1, E2 or E3, whichever the user has set up. Record each post URL
            in state.json → posts[].
8. SUBMIT   GATE: show the URL → campaign pairs and wait for a "yes". Then submit them on
            the campaign platform and mark them submitted.
9. TRACK    On the next run, read each submission's view count and status from the
            platform. Report earnings so far, which hooks and moments did best, and adjust
            clip choices (for example more crashes, fewer chases).
```

### Useful prompts the user can give Claude

| Prompt | What runs |
|---|---|
| "Run the clip farm" | The whole loop |
| "Find me GTA 6 clipping campaigns" | Steps 1–3 |
| "Clip this campaign's latest VOD" | Steps 4–6 |
| "Post today's queue" | Step 7, after showing the queue |
| "How are my clips doing?" | Step 9 |

---

## G. Files, keys and state

```text
video_edit/
  clip.py                      # the clipper
  clip-farm/SKILL.md           # this file
  .env                         # API tokens (never commit, never print)
  clipfarm/
    state.json                 # accounts, campaigns, sources, clips, posts, submissions
    post_queue.csv
    out/<campaign>/<date>/clip_XX.mp4 (+ .srt)
```

### `.env` (only for option E3)

```dotenv
YT_CLIENT_SECRET_FILE=client_secret.json   # Google Cloud OAuth client (YouTube Data API v3)
IG_USER_ID=
IG_ACCESS_TOKEN=
TIKTOK_CLIENT_KEY=
TIKTOK_ACCESS_TOKEN=
```

### `state.json` shape

```json
{
  "accounts": {"youtube": "@handle", "instagram": "@handle", "tiktok": "@handle"},
  "campaigns": [{"id": "", "platform": "Content Rewards", "streamer": "", "cpm_usd": 0,
                 "min_views": 0, "max_len_s": 60, "platforms": ["tiktok", "instagram", "youtube"],
                 "required_tags": [], "rules": "", "source_links": [], "joined": "YYYY-MM-DD"}],
  "sources":  [{"campaign": "", "url": "", "clipped_on": ""}],
  "clips":    [{"file": "", "campaign": "", "source_ts": "21:56", "hook": "", "status": "ready|posted|rejected"}],
  "posts":    [{"clip": "", "platform": "", "url": "", "posted_at": "", "submitted": false, "views": 0, "paid_usd": 0}]
}
```

### Install as a Claude skill so it works from any folder

```bash
mkdir -p ~/.claude/skills && ln -s "$PWD/clip-farm" ~/.claude/skills/clip-farm
```
