import Link from 'next/link';
import { club, ageGroups, teams, teamLeague, upcomingFixtures, pastFixtures, getTeam, opponent, opponentLogo, resolveVenue, formatDate, heroPhotos, upcomingEvents } from '@/lib/data';
import academy from '@/content/academy.json';
import { getPosts } from '@/lib/news';
import Crest from '@/components/Crest';
import TeamBadge from '@/components/TeamBadge';
import TeamFinder from '@/components/TeamFinder';
import Faq, { FaqJsonLd } from '@/components/Faq';
import Countdown from '@/components/Countdown';
import { FixtureList } from '@/components/Fixture';
import { ButtonLink, Card, MoreLink, Section } from '@/components/ui';
import SponsorsBand from '@/components/SponsorsBand';
import HeroSlides from '@/components/HeroSlides';
import EventCard from '@/components/EventCard';

export default function Home() {
  const upcoming = upcomingFixtures();
  const next = upcoming.find((f) => f.status === 'upcoming');
  const nextTeam = next ? getTeam(next.teamSlug) : null;
  const nextVenue = next ? resolveVenue(next) : null;
  const posts = getPosts().slice(0, 3);
  const recent = pastFixtures().filter((f) => f.status === 'played').slice(0, 3);
  const events = upcomingEvents().slice(0, 3);
  const hasPhotos = heroPhotos.length > 0;
  const ageRange = `${ageGroups[0]?.age}–${ageGroups[ageGroups.length - 1]?.age}`;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-lion-blueDark text-white">
        {hasPhotos ? (
          <HeroSlides photos={heroPhotos} />
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-lion-blue to-lion-blueDark md:bg-[linear-gradient(115deg,#163A7A_0%,#1F4FA3_55%,#D7262B_55%,#A81B20_100%)]" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 h-2 bg-lion-red md:hidden" aria-hidden />
          </>
        )}
        <div className={`relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:py-16 md:grid-cols-[1fr_auto] ${hasPhotos ? 'md:min-h-[520px]' : ''}`}>
          <div>
            <h1 className="font-display text-5xl font-bold uppercase leading-none sm:text-6xl">
              Friendly youth football in <span className="text-lion-gold">Castle Bromwich.</span>
            </h1>
            <p className="mt-3 font-display text-2xl uppercase text-lion-gold sm:text-3xl">Boys and girls, {ageRange}</p>
            <p className="mt-5 max-w-xl text-lg text-blue-50">
              Come along to a free trial session and meet the coaches. Our teams play in the {club.league.name}.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href="/join/">Register interest</ButtonLink>
              <Link href="/volunteer/" className="font-display text-lg uppercase tracking-wide underline underline-offset-4 hover:text-lion-gold">
                Volunteer with us
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href={club.accreditation.certificate ?? '/about/'} className="rounded-lg bg-white p-2 shadow-sm" title="View our accreditation certificate">
                <img src="/images/accredited-club-badge.png" alt={`${club.accreditation.label}, ${club.accreditation.season ?? ''} season`} width={1380} height={500} className="h-12 w-auto" />
              </a>
              <span className="rounded-full bg-black/40 px-4 py-2 text-base">
                {club.accreditation.season ? `${club.accreditation.season} season · ` : ''}Est. {club.foundedYear}
              </span>
            </div>
          </div>
          {!hasPhotos && <Crest size={300} className="mx-auto hidden md:block" />}
        </div>
      </section>

      {/* Next match */}
      {next && nextTeam && (
        <section aria-labelledby="next-match" className="bg-lion-ink text-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="hidden shrink-0 items-center gap-2 sm:flex" aria-hidden>
                <Crest size={56} />
                <span className="font-display text-lg text-gray-400">v</span>
                <TeamBadge name={opponent(next)} src={opponentLogo(next)} size={48} />
              </div>
              <div>
              <h2 id="next-match" className="font-display text-sm uppercase tracking-widest text-lion-gold">
                Next match
              </h2>
              <p className="font-display text-2xl uppercase sm:text-3xl">
                {nextTeam.ageGroup} {nextTeam.nickname} {next.isHome ? 'v' : '@'} {opponent(next)}
              </p>
              <p className="text-sm text-gray-300">
                {formatDate(next.date, { weekday: 'long', day: 'numeric', month: 'long' })} · {next.time}
                {nextVenue ? ` · ${nextVenue.name}${nextVenue.pitch ? ` (${nextVenue.pitch})` : ''}` : ''}
              </p>
              </div>
            </div>
            <Countdown date={next.date} time={next.time} />
          </div>
        </section>
      )}

      {/* Find a team: one input, then the age groups, instead of every team at once. */}
      <Section title="Find your team" action={<MoreLink href="/teams/">All teams</MoreLink>}>
        <TeamFinder
          teams={teams.map((t) => ({ slug: t.slug, ageGroup: t.ageGroup, nickname: t.nickname, matchDay: t.matchDay, league: teamLeague(t).shortName }))}
          academy={{ name: academy.name, from: academy.schoolYears.from, to: academy.schoolYears.to, when: academy.when, cost: academy.cost }}
        />
        <h3 className="mb-3 mt-6 font-display text-xl uppercase text-lion-red">Or browse by age group</h3>
        <ul className="flex flex-wrap gap-2">
          {ageGroups.map((g) => (
            <li key={g.age}>
              <Link
                href={`/teams/#age-${g.age.toLowerCase()}`}
                className="inline-flex min-h-11 items-center rounded-lg bg-lion-blue px-5 font-display text-xl font-bold uppercase text-white transition hover:bg-lion-blueDark"
              >
                {g.age}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/academy/"
          className="mt-6 flex items-center gap-4 rounded-xl border-2 border-lion-gold bg-lion-ink p-4 text-white shadow transition hover:-translate-y-0.5 sm:p-5"
        >
          <img src="/images/academy-badge-2026.png" alt="" width={55} height={80} className="h-20 w-auto shrink-0" />
          <span>
            <span className="block font-display text-sm uppercase tracking-widest text-lion-gold">Ages 5–11 · Boys &amp; girls</span>
            <span className="block font-display text-2xl font-bold uppercase sm:text-3xl">Castle Lions Football Academy</span>
            <span className="block text-sm text-gray-300">Saturday training sessions at Arden Hall – our development section. Find out more →</span>
          </span>
        </Link>
      </Section>

      {/* Join / volunteer CTA */}
      <Section>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-lion-red p-8 text-white">
            <h2 className="font-display text-3xl font-bold uppercase">Want to play?</h2>
            <p className="mt-2">We welcome boys and girls of all abilities. Come along to a free trial session and meet the coaches.</p>
            <div className="mt-5">
              <ButtonLink href="/join/" variant="light">
                Register interest
              </ButtonLink>
            </div>
          </div>
          <div className="rounded-2xl bg-lion-blue p-8 text-white">
            <h2 className="font-display text-3xl font-bold uppercase">Help us grow</h2>
            <p className="mt-2">Coaches, helpers, and local businesses keep grassroots football going. Get involved with the Lions.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/volunteer/" variant="light">
                Volunteer
              </ButtonLink>
              <ButtonLink href="/sponsors/" variant="outline">
                Sponsor a team
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Coming up" action={<MoreLink href="/fixtures/">All fixtures</MoreLink>}>
        <FixtureList items={upcoming.slice(0, 4)} empty="No fixtures scheduled right now – check back soon." />
      </Section>

      <SponsorsBand />

      <div className="mx-auto grid max-w-6xl gap-0 md:grid-cols-2">
        <Section title="Latest news" action={<MoreLink href="/news/">All news</MoreLink>} className="w-full">
          <ul className="space-y-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Card>
                  <p className="text-xs font-semibold uppercase text-lion-red">
                    {p.category} · {formatDate(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <Link href={`/news/${p.slug}/`} className="mt-1 block text-lg font-semibold hover:underline">
                    {p.title}
                  </Link>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{p.excerpt}</p>
                </Card>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Recently played" action={<MoreLink href="/fixtures/">Results</MoreLink>} className="w-full">
          <FixtureList items={recent} />
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Our development teams don&apos;t record scores – it&apos;s all about learning and enjoying the game. Results are shown for our competitive teams.
          </p>
        </Section>
      </div>

      {events.length > 0 && (
        <Section title="Club events" action={<MoreLink href="/events/">All events</MoreLink>}>
          <ul className="grid gap-4 md:grid-cols-3">
            {events.map((e) => (
              <li key={e.title + e.date}>
                <EventCard event={e} compact />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Questions from parents" action={<MoreLink href="/join/#faq">Joining info</MoreLink>}>
        <Faq limit={3} />
        <FaqJsonLd />
      </Section>

    </>
  );
}
