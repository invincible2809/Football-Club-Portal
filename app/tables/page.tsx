import type { Metadata } from 'next';
import Link from 'next/link';
import { teams, leagues, teamLeague, teamLabel, fulltimeTeamUrl, fulltimeDivisionUrl } from '@/lib/data';
import { PageHeader, Section, Card, Notice } from '@/components/ui';

export const metadata: Metadata = { title: 'League Tables', description: 'League tables for our competitive teams, published on FA Full-Time.' };

export default function TablesPage() {
  const competitive = teams.filter((t) => t.format === 'competitive');
  const development = teams.filter((t) => t.format !== 'competitive');
  return (
    <>
      <PageHeader title="League tables" intro="Our competitive teams' tables are published by The FA on Full-Time." />
      {competitive.length > 0 && (
        <Section title="Competitive teams">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {competitive.map((t) => {
              const table = fulltimeDivisionUrl(t) ?? fulltimeTeamUrl(t);
              return (
                <li key={t.slug}>
                  <Card className="h-full">
                    <p className="font-display text-sm uppercase tracking-widest text-lion-red">
                      {teamLeague(t).shortName} {t.division ?? ''}
                    </p>
                    <h2 className="font-display text-2xl font-bold uppercase text-lion-blueDark dark:text-white">{teamLabel(t)}</h2>
                    <p className="mt-2 flex flex-wrap gap-4 text-sm">
                      {table && (
                        <a className="font-semibold text-lion-blue underline dark:text-blue-300" href={table} target="_blank" rel="noopener noreferrer">
                          League table on Full-Time
                        </a>
                      )}
                      <Link className="underline" href={`/teams/${t.slug}/`}>
                        Results &amp; fixtures
                      </Link>
                    </p>
                  </Card>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
      {development.length > 0 && (
        <Section title="Development teams">
          <Notice>
            {development.map(teamLabel).join(', ')} play <strong>development football</strong>. In line with FA youth football rules, no results or league
            tables are published for these age groups – games are about development and enjoyment, not points.
          </Notice>
        </Section>
      )}
      <Section>
        <p className="text-sm">
          Full league information:{' '}
          {leagues.map((l, i) => (
            <span key={l.shortName}>
              {i > 0 && ' · '}
              <a className="underline" href={l.url} target="_blank" rel="noopener noreferrer">
                {l.name}
              </a>
            </span>
          ))}
        </p>
      </Section>
    </>
  );
}
