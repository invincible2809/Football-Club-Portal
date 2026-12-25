import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { teams, getTeam, upcomingFixtures, pastFixtures, fulltimeTeamUrl, fulltimeDivisionUrl, teamLeague, teamLabel, club, teamSponsors, sponsorHref, teamAlbums, upcomingEvents } from '@/lib/data';
import { FixtureList } from '@/components/Fixture';
import { PageHeader, Section, Card, ButtonLink, Notice } from '@/components/ui';
import SponsorLogo from '@/components/SponsorLogo';
import Album from '@/components/Album';
import EventCard from '@/components/EventCard';

export const dynamicParams = false;
export function generateStaticParams() {
  return teams.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = getTeam((await params).slug);
  return t ? { title: teamLabel(t), description: `Fixtures, ${t.showScores ? 'results, ' : ''}training and team info for ${t.name} (${teamLeague(t).shortName}${t.division ? ` ${t.division}` : ''}).` } : {};
}

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const team = getTeam((await params).slug);
  if (!team) notFound();
  const ft = fulltimeTeamUrl(team);
  const league = teamLeague(team);
  const label = teamLabel(team);
  const upcoming = upcomingFixtures(team.slug);
  const past = pastFixtures(team.slug);
  const sponsorsOfTeam = teamSponsors(team.slug);
  const albums = teamAlbums(team.slug);
  const teamEvents = upcomingEvents().filter((e) => e.team === team.slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsTeam',
    name: team.name,
    sport: 'Soccer',
    memberOf: { '@type': 'SportsOrganization', name: club.name },
    event: upcoming
      .filter((f) => f.status === 'upcoming')
      .map((f) => ({ '@type': 'SportsEvent', name: `${f.home} v ${f.away}`, startDate: `${f.date}T${f.time ?? '10:00'}`, location: f.venueRaw ?? club.ground.name })),
  };

  return (
    <>
      <PageHeader kicker={[team.ageGroup, league.shortName, team.division, team.matchFormat].filter(Boolean).join(' · ')} title={team.nickname} intro={team.name} />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 font-display text-2xl font-bold uppercase">Fixtures</h2>
            <FixtureList items={upcoming} showTeam={false} empty="No upcoming fixtures right now." />
          </section>
          {teamEvents.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-2xl font-bold uppercase">Team events</h2>
              <ul className="space-y-3">
                {teamEvents.map((e) => (
                  <li key={e.title + e.date}>
                    <EventCard event={e} compact />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {albums.length > 0 && (
            <section>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-display text-2xl font-bold uppercase">Photos</h2>
                <Link className="text-sm font-semibold text-lion-blue underline dark:text-blue-300" href={`/gallery/#${team.slug}`}>
                  All {label} photos ({albums.reduce((n, a) => n + a.photos.length, 0)})
                </Link>
              </div>
              <Album album={albums[0]} limit={8} headingLevel="h3" />
            </section>
          )}
          <section>
            <h2 className="mb-3 font-display text-2xl font-bold uppercase">{team.showScores ? 'Results' : 'Played'}</h2>
            <FixtureList items={past} showTeam={false} empty="No games played yet this season." />
          </section>
          {team.format === 'development' && (
            <Notice>
              {team.ageGroup} football is development football: no scores or league tables are published. The focus is on learning, fun and
              everyone getting game time.
            </Notice>
          )}
          {team.format === 'competitive' && (fulltimeDivisionUrl(team) ?? ft) && (
            <Notice>
              The {label} play competitive football in {league.shortName} {team.division ?? ''}.{' '}
              <a className="font-semibold underline" href={(fulltimeDivisionUrl(team) ?? ft)!} target="_blank" rel="noopener noreferrer">
                See the league table on FA Full-Time
              </a>
              .
            </Notice>
          )}
        </div>
        <aside className="space-y-4">
          {sponsorsOfTeam.length > 0 ? (
            <Card className="border-lion-gold">
              <h2 className="font-display text-sm uppercase tracking-widest text-lion-red">Proudly sponsored by</h2>
              <ul className="mt-3 space-y-4">
                {sponsorsOfTeam.map((sp) => (
                  <li key={sp.name}>
                    <SponsorLogo sponsor={sp} height={64} />
                    <p className="mt-2 text-xs font-semibold uppercase text-gray-600 dark:text-gray-400">{sp.tier}</p>
                    {!sp.logo ? null : sp.url ? (
                      <a href={sponsorHref(sp)} className="font-semibold underline" target="_blank" rel="noopener sponsored">
                        {sp.name}
                      </a>
                    ) : (
                      <p className="font-semibold">{sp.name}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <Card className="border-dashed border-lion-gold">
              <h2 className="font-display text-xl uppercase">Sponsor the {label}</h2>
              <p className="mt-2 text-sm">Put your business on the {label} shirts and on this page for the season.</p>
              <Link className="mt-2 inline-block text-sm font-semibold text-lion-blue underline dark:text-blue-300" href="/sponsors/#ways-to-sponsor">
                See ways to sponsor
              </Link>
            </Card>
          )}
          <Card>
            <h2 className="font-display text-xl uppercase">Team info</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="font-semibold">Matches</dt>
                <dd>
                  {[team.matchDay, team.matchFormat].filter(Boolean).join(', ') || 'Weekends'} in the{' '}
                  <a className="underline" href={league.url} target="_blank" rel="noopener noreferrer">
                    {league.name}
                  </a>
                  {team.division ? ` (${team.division})` : ''}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Training</dt>
                <dd>{team.training ?? 'Details shared with registered families – ask the club.'}</dd>
              </div>
              <div>
                <dt className="font-semibold">{team.manager?.includes(' and ') ? 'Managers' : 'Manager'}</dt>
                <dd>{team.manager ?? 'Contact the club secretary.'}</dd>
              </div>
              <div>
                <dt className="font-semibold">Home ground</dt>
                <dd>
                  <a className="underline" href={club.ground.mapUrl} target="_blank" rel="noopener noreferrer">
                    {club.ground.name}, {club.ground.postcode}
                  </a>
                </dd>
              </div>
            </dl>
          </Card>
          <Card>
            <h2 className="font-display text-xl uppercase">Never miss a game</h2>
            <p className="mt-2 text-sm">Subscribe to the {label} calendar on your phone. It updates automatically.</p>
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink href={`/calendars/${team.slug}.ics`} variant="blue">
                Add to calendar
              </ButtonLink>
              {ft && (
                <a className="text-center text-sm underline" href={ft} target="_blank" rel="noopener noreferrer">
                  View on FA Full-Time
                </a>
              )}
            </div>
          </Card>
          <Card>
            <h2 className="font-display text-xl uppercase">Squad</h2>
            <p className="mt-2 text-sm">
              To protect our young players we don&apos;t publish squad lists or players&apos; names online. <Link className="underline" href="/join/">Want to join?</Link>
            </p>
          </Card>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
