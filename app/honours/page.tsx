/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import honoursData from '@/content/honours.json';
import { club, getTeam } from '@/lib/data';
import { PageHeader, Section, Card, Notice } from '@/components/ui';

type Honour = { season: string; title: string; team?: string | null; detail?: string | null; image?: string | null };
const honours = (honoursData.honours as Honour[]).slice().sort((a, b) => b.season.localeCompare(a.season));

export const metadata: Metadata = { title: 'Honours', description: `Trophies, awards and milestones of ${club.name}.` };

export default function HonoursPage() {
  const seasons = Array.from(new Set(honours.map((h) => h.season)));
  return (
    <>
      <PageHeader kicker={`Since ${club.foundedYear}`} title="Honours" intro="Trophies, awards and the milestones that made the club." />
      <Section title="Trophy cabinet">
        {honours.length === 0 ? (
          <Notice>
            Our trophy cabinet is waiting for its first silverware. At U8 the focus is on development, not results – but tournament wins, awards and
            community recognition will all appear here.
          </Notice>
        ) : (
          seasons.map((season) => (
            <div key={season} className="mb-8">
              <h3 className="mb-3 font-display text-xl uppercase text-lion-red">{season}</h3>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {honours
                  .filter((h) => h.season === season)
                  .map((h) => {
                    const team = h.team ? getTeam(h.team) : null;
                    return (
                      <li key={h.title + h.team}>
                        <Card className="h-full border-t-4 border-t-lion-gold">
                          {h.image ? (
                            <img src={h.image} alt="" loading="lazy" className="mb-3 aspect-video w-full rounded-lg object-cover" />
                          ) : (
                            <span className="text-4xl" aria-hidden>
                              🏆
                            </span>
                          )}
                          <h4 className="mt-1 font-display text-2xl uppercase leading-tight text-lion-blueDark dark:text-white">{h.title}</h4>
                          {team && (
                            <Link className="text-sm font-semibold text-lion-blue underline dark:text-blue-300" href={`/teams/${team.slug}/`}>
                              {team.ageGroup} {team.nickname}
                            </Link>
                          )}
                          {h.detail && <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{h.detail}</p>}
                        </Card>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))
        )}
      </Section>
      <Section title="Club milestones">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {club.timeline.map((t) => (
            <li key={t.title}>
              <Card className="h-full">
                {t.date && <p className="font-display text-sm uppercase tracking-widest text-lion-red">{t.date}</p>}
                <h3 className="font-display text-xl font-bold uppercase">{t.title}</h3>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{t.text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
