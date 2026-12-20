import Link from 'next/link';
import type { Metadata } from 'next';
import { ageGroups, club, teams, leagues, teamLeague, upcomingFixtures, opponent, formatDate } from '@/lib/data';
import academy from '@/content/academy.json';
import TeamFinder from '@/components/TeamFinder';
import { seasonLabel } from '@/lib/age.mjs';
import { PageHeader, Section, Notice } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Our Teams',
  description: `Find your child's team at ${club.name}: Castle Lions Football Academy for school years 1–6 and our match teams in the ${club.league.name}.`,
};

export default function TeamsPage() {
  return (
    <>
      <PageHeader kicker={`${seasonLabel()} season`} title="Our teams" intro={`${teams.length} teams from ${ageGroups[0]?.age} to ${ageGroups[ageGroups.length - 1]?.age}, playing in the ${leagues.map((l) => `${l.name} (${l.shortName})`).join(' and the ')}.`} />
      <Section title="Find your team">
        <ol className="grid gap-4 md:grid-cols-3">
          <li className="relative rounded-xl bg-lion-ink p-5 text-white">
            <p className="font-display text-sm uppercase tracking-widest text-lion-gold">Step 1 · {academy.ages}</p>
            <h3 className="font-display text-2xl font-bold uppercase">Football academy</h3>
            <p className="mt-1 text-sm text-gray-300">
              {academy.when} at {academy.where}. Fun training for boys and girls, no experience needed.
            </p>
            <Link className="mt-2 inline-block text-sm font-semibold text-lion-gold underline" href="/academy/">
              About the academy
            </Link>
          </li>
          <li className="rounded-xl bg-lion-blue p-5 text-white">
            <p className="font-display text-sm uppercase tracking-widest text-lion-gold">Step 2 · {ageGroups[0]?.age}–{ageGroups[ageGroups.length - 1]?.age}</p>
            <h3 className="font-display text-2xl font-bold uppercase">Match teams</h3>
            <p className="mt-1 text-sm text-blue-100">
              Weekend matches in the {leagues.map((l) => l.shortName).join(' and ')}, with weekly training. {teams.length} team{teams.length === 1 ? '' : 's'} this season.
            </p>
            <a className="mt-2 inline-block text-sm font-semibold text-lion-gold underline" href="#teams">
              See the teams
            </a>
          </li>
          <li className="rounded-xl border-2 border-dashed border-lion-blue p-5">
            <p className="font-display text-sm uppercase tracking-widest text-lion-red">Next</p>
            <h3 className="font-display text-2xl font-bold uppercase text-lion-blueDark dark:text-white">More age groups</h3>
            <p className="mt-1 text-sm">We add new age groups as our players move up each season. Interested in a different age group? Tell us.</p>
            <Link className="mt-2 inline-block text-sm font-semibold text-lion-blue underline dark:text-blue-300" href="/join/">
              Register interest
            </Link>
          </li>
        </ol>
        <div className="mt-6">
          <TeamFinder
            teams={teams.map((t) => ({ slug: t.slug, ageGroup: t.ageGroup, nickname: t.nickname, matchDay: t.matchDay, league: teamLeague(t).shortName }))}
            academy={{ name: academy.name, from: academy.schoolYears.from, to: academy.schoolYears.to, when: academy.when, cost: academy.cost }}
          />
        </div>
      </Section>
      <div id="teams" className="scroll-mt-24" />
      {ageGroups.map((g) => (
        <Section key={g.age} id={`age-${g.age.toLowerCase()}`} title={g.age}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {g.teams.map((t) => {
              const next = upcomingFixtures(t.slug).find((f) => f.status === 'upcoming');
              return (
                <li key={t.slug} className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
                  <Link href={`/teams/${t.slug}/`} className="block rounded-xl p-5 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <p className="font-display text-sm uppercase tracking-widest text-lion-red">{t.ageGroup}</p>
                    <h3 className="font-display text-3xl font-bold uppercase text-lion-blueDark dark:text-white">{t.nickname}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {[t.matchDay, t.matchFormat, teamLeague(t).shortName, t.division].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{t.format === 'development' ? 'Development football (no scores or tables)' : 'Competitive – results and league table'}</p>
                    {next && (
                      <p className="mt-3 text-sm">
                        <span className="font-semibold">Next:</span> {formatDate(next.date)} {next.time} {next.isHome ? 'v' : '@'} {opponent(next)}
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
      <Section>
        <Notice>
          Looking for a different age group? We&apos;re growing every season – <Link className="underline" href="/join/">register your interest</Link> and we&apos;ll let you
          know when a place is available.
        </Notice>
      </Section>
    </>
  );
}
