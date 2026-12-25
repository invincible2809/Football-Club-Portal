import club from '@/content/club.json';
import teamsData from '@/content/teams.json';
import fixturesData from '@/content/fixtures.json';
import venuesData from '@/content/venues.json';
import sponsorsData from '@/content/sponsors.json';
import { sponsorSlug } from '@/lib/sponsor-slug.mjs';
import galleryData from '@/content/gallery.json';
import eventsData from '@/content/events.json';
import sponsorshipData from '@/content/sponsorship.json';
import shopData from '@/content/shop.json';

export type Club = typeof club;
export type Person = { name: string; phone?: string | null; email?: string | null } | null;

export type Team = {
  slug: string;
  name: string;
  nickname: string;
  ageGroup: string;
  fulltimeTeamId: string | null;
  fulltimeDivisionSeasonId: string | null;
  format: 'development' | 'competitive';
  showScores: boolean;
  matchFormat?: string | null; // e.g. 5v5
  division?: string | null; // competitive teams, e.g. Division 2
  league?: string | null; // key in club.otherLeagues; empty = the club's main league
  matchDay?: string | null; // Saturday / Sunday
  training: string | null;
  manager: string | null;
};

export type FixtureStatus = 'upcoming' | 'played' | 'postponed' | 'abandoned' | 'cancelled' | 'unknown';

export type Fixture = {
  id: string;
  teamSlug: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:MM, UK local time
  type: string | null;
  home: string;
  away: string;
  isHome: boolean;
  status: FixtureStatus;
  homeScore: number | null;
  awayScore: number | null;
  venueRaw: string | null;
  walkover?: 'home' | 'away'; // walkover awarded to that side
  homeLogo?: string | null; // club badge URLs from FA Full-Time
  awayLogo?: string | null;
  source: string;
  sourceUrl: string | null;
  locked?: boolean;
};

export type Venue = { name: string; postcode: string | null; isHome: boolean; mapUrl: string; pitch: string | null };

export { club };
export const teams = teamsData.teams as Team[];
export const fixtures = (fixturesData.fixtures as Fixture[]).slice().sort((a, b) => fixtureKey(a).localeCompare(fixtureKey(b)));
export type Sponsor = { name: string; tier: string; url: string | null; logo: string | null; blurb?: string | null; team?: string | null; sample: boolean };
export const sponsors = sponsorsData.sponsors as Sponsor[];
/** Sponsor links go through /go/<slug> so clicks are counted (functions/go/[slug].js). */
export const sponsorHref = (s: Sponsor) => `/go/${sponsorSlug(s.name)}`;
export type Photo = { src: string; alt: string };
export type Album = { title: string; date: string; team?: string | null; photos: Photo[] };
/** Albums newest first. `team` is a team slug; empty means a club-wide album. */
export const gallery = (galleryData.albums as Album[]).slice().sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
export const teamAlbums = (slug: string) => gallery.filter((a) => a.team === slug);

/** Home page banner photos (consented action shots). Empty = the plain badge banner. */
export const heroPhotos = ((club as { heroPhotos?: Photo[] }).heroPhotos ?? []).filter((p) => p?.src);

export type ClubEvent = {
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string | null;
  time?: string | null; // HH:MM
  endTime?: string | null;
  location?: string | null;
  description?: string | null;
  team?: string | null;
  link?: string | null;
  image?: string | null;
};
export const events = (eventsData.events as ClubEvent[]).slice().sort((a, b) => `${a.date}${a.time ?? ''}`.localeCompare(`${b.date}${b.time ?? ''}`));
export const eventId = (e: ClubEvent) => `${e.date}-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

export type SponsorshipOption = { name: string; includes: string[] };
/** Ways a business can sponsor the club – shown as options, not priced packages. */
export const sponsorship = sponsorshipData as { intro: string; note?: string | null; options: SponsorshipOption[] };
export const teamSponsors = (slug: string) => sponsors.filter((s) => !s.sample && s.team === slug);

const venues = venuesData.venues as { match: string; name: string; postcode: string | null; isHome: boolean }[];

function fixtureKey(f: Fixture) {
  return `${f.date}T${f.time ?? '00:00'}`;
}

export const getTeam = (slug: string) => teams.find((t) => t.slug === slug);

export const ageGroups = Array.from(new Set(teams.map((t) => t.ageGroup))).map((age) => ({
  age,
  teams: teams.filter((t) => t.ageGroup === age),
}));

/** Today's date in UK time as YYYY-MM-DD (the build runs daily, so this is "as of the last build"). */
export function todayUK(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now);
}

export const upcomingEvents = () => events.filter((e) => (e.endDate ?? e.date) >= todayUK());
export const pastEvents = () => events.filter((e) => (e.endDate ?? e.date) < todayUK()).reverse();

export function upcomingFixtures(teamSlug?: string) {
  const today = todayUK();
  return fixtures.filter((f) => f.date >= today && f.status !== 'played' && (!teamSlug || f.teamSlug === teamSlug));
}

export function pastFixtures(teamSlug?: string) {
  const today = todayUK();
  return fixtures
    .filter((f) => (f.date < today || f.status === 'played') && (!teamSlug || f.teamSlug === teamSlug))
    .reverse();
}

/** Map Full-Time's free-text venue to a tidy venue record. */
export function resolveVenue(f: Fixture): Venue | null {
  const raw = f.venueRaw ?? (f.isHome ? 'CASTLE BROMWICH PLAYING FIELDS' : null);
  if (!raw) return null;
  const upper = raw.toUpperCase();
  const known = venues.find((v) => upper.startsWith(v.match));
  // Unknown grounds: split a trailing "Pitch 5" off the name so the ground is listed once.
  const unknownSplit = known ? null : /^(.*?)\s+(pitch\b.*)$/i.exec(raw);
  const pitch = known ? raw.slice(known.match.length).trim() || null : unknownSplit ? titleCase(unknownSplit[2]) : null;
  const name = known?.name ?? titleCase(unknownSplit ? unknownSplit[1] : raw);
  const q = known?.postcode ? `${name} ${known.postcode}` : name;
  return {
    name,
    postcode: known?.postcode ?? null,
    isHome: known?.isHome ?? false,
    pitch,
    mapUrl: known?.isHome ? club.ground.mapUrl : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  };
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
}

export function opponent(f: Fixture) {
  return f.isHome ? f.away : f.home;
}

/** The opponent's badge from FA Full-Time (our own side always uses our crest). */
export function opponentLogo(f: Fixture) {
  return (f.isHome ? f.awayLogo : f.homeLogo) ?? null;
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}

export const statusLabel: Record<FixtureStatus, string> = {
  upcoming: 'Upcoming',
  played: 'Played',
  postponed: 'Postponed',
  abandoned: 'Abandoned',
  cancelled: 'Cancelled',
  unknown: 'Check status',
};

export type League = { name: string; shortName: string; url: string };
/** The league a team plays in (most teams play in the club's main league). */
export function teamLeague(t: Team): League {
  const other = (club as { otherLeagues?: Record<string, League> }).otherLeagues ?? {};
  return (t.league && other[t.league]) || (club.league as League);
}
/** Every league the club's teams play in, main league first. */
export const leagues = Array.from(new Map(teams.map((t) => teamLeague(t)).map((l) => [l.shortName, l])).values());
export const teamLabel = (t: Team) => `${t.ageGroup} ${t.nickname}`;

/** Full-Time division page (fixtures and league table) when the division is known. */
export function fulltimeDivisionUrl(t: Team) {
  return t.fulltimeDivisionSeasonId ? `https://fulltime.thefa.com/index.html?divisionseason=${t.fulltimeDivisionSeasonId}` : null;
}

export function fulltimeTeamUrl(t: Team) {
  if (!t.fulltimeTeamId) return null;
  return t.fulltimeDivisionSeasonId
    ? `https://fulltime.thefa.com/displayTeam.html?divisionseason=${t.fulltimeDivisionSeasonId}&teamID=${t.fulltimeTeamId}`
    : `https://fulltime.thefa.com/displayTeam.html?id=${t.fulltimeTeamId}`;
}

/** Contact to show for safeguarding: Welfare Officer, or the Secretary until one is named. */
export function safeguardingContact() {
  const w = club.contacts.welfareOfficer as Person;
  return w ? { role: 'Club Welfare Officer', person: w, fallback: false } : { role: 'Club Secretary', person: club.contacts.secretary as Person, fallback: true };
}

export type Product = { name: string; price: string | null; description: string | null; image: string | null; sizes: string[]; sample?: boolean };
/** The club shop is built but hidden until `enabled` is true in content/shop.json (Club settings → Club shop in the admin area). */
export const shop = shopData as { enabled: boolean; intro: string; orderNote: string; products: Product[] };
