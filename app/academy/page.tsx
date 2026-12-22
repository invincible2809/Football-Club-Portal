import type { Metadata } from 'next';
import Link from 'next/link';
import academyData from '@/content/academy.json';
import { club } from '@/lib/data';
import { PageHeader, Section, Card, ButtonLink } from '@/components/ui';

type Academy = {
  name: string;
  badge: string;
  slogan: string;
  intro: string;
  ages: string;
  who: string;
  when: string;
  where: string;
  cost: string | null;
  spaces: string | null;
  phone: string | null;
  instagram: string | null;
  facebook: string | null;
  highlights: { title: string; text: string }[];
  poster: string | null;
};
const academy = academyData as Academy;

export const metadata: Metadata = {
  title: academy.name,
  description: `${academy.name}: football training for boys and girls aged ${academy.ages} at ${academy.where}, Castle Bromwich. ${academy.cost ?? ''} Part of ${club.name}.`.trim(),
};

const tel = (p: string) => p.replace(/[^\d+]/g, '');
const intl = (p: string) => tel(p).replace(/^0/, '44');

export default function AcademyPage() {
  const facts: [string, React.ReactNode][] = [
    ['Who', academy.who],
    ['Ages', academy.ages],
    ['When', academy.when],
    [
      'Where',
      <Link key="w" className="underline" href="/getting-there/">
        {academy.where}
      </Link>,
    ],
    ...(academy.cost ? ([['Cost', academy.cost]] as [string, string][]) : []),
  ];
  return (
    <>
      <PageHeader kicker="Our development section" title={academy.name} intro={academy.intro} />

      <Section>
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Card className="grid items-center gap-6 sm:grid-cols-[180px_1fr]">
            <img src={academy.badge} alt={`${academy.name} badge`} width={412} height={598} className="mx-auto h-auto w-32 sm:w-full" />
            <div>
              <p className="font-display text-3xl font-bold uppercase text-lion-blueDark dark:text-white">{academy.slogan}</p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs font-semibold uppercase text-lion-red">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Card>

          <div className="rounded-xl border-2 border-lion-gold bg-lion-blueDark p-5 text-white shadow-sm">
            <h2 className="font-display text-2xl uppercase text-lion-gold">Book a place</h2>
            {academy.spaces && <p className="mt-2 text-sm text-blue-50">{academy.spaces}</p>}
            {academy.phone ? (
              <>
                <p className="mt-4 font-display text-3xl font-bold tracking-wide">{academy.phone}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a className="rounded-lg bg-lion-red px-4 py-2 font-semibold hover:bg-lion-redDark" href={`tel:${tel(academy.phone)}`}>
                    Call
                  </a>
                  <a className="rounded-lg border-2 border-white px-4 py-2 font-semibold hover:bg-white/10" href={`https://wa.me/${intl(academy.phone)}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm">
                <Link className="underline" href="/contact/">
                  Contact the club
                </Link>{' '}
                to book.
              </p>
            )}
            {(academy.instagram || academy.facebook) && (
              <ul className="mt-5 space-y-1 text-sm">
                {academy.instagram && (
                  <li>
                    Instagram:{' '}
                    <a className="text-lion-gold underline" href={academy.instagram} target="_blank" rel="noopener noreferrer">
                      @{academy.instagram.replace(/\/+$/, '').split('/').pop()}
                    </a>
                  </li>
                )}
                {academy.facebook && (
                  <li>
                    Facebook:{' '}
                    <a className="text-lion-gold underline" href={academy.facebook} target="_blank" rel="noopener noreferrer">
                      {academy.name}
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </Section>

      <Section title="What children get">
        <ul className="grid gap-4 md:grid-cols-3">
          {academy.highlights.map((h) => (
            <li key={h.title}>
              <Card className="h-full border-t-4 border-t-lion-gold">
                <h3 className="font-display text-2xl uppercase text-lion-blueDark dark:text-white">{h.title}</h3>
                <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{h.text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={`Part of ${club.name}`}>
        <div className="max-w-3xl space-y-3 text-gray-700 dark:text-gray-300">
          <p>
            The academy is the club&apos;s development section. Sessions run at our home ground, {club.ground.name}, with the same club values: fun, respect and safe,
            welcoming football.
          </p>
          <p>Ready for matches? Our teams play Sunday mornings in the {club.league.shortName}. Register your interest and we&apos;ll help you find the right team.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/teams/" variant="blue">
            Our teams
          </ButtonLink>
          <ButtonLink href="/join/">Join a team</ButtonLink>
        </div>
      </Section>

      {academy.poster && (
        <Section title="Academy poster">
          <a href={academy.poster} target="_blank" rel="noopener noreferrer" className="mx-auto block max-w-xl overflow-hidden rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700">
            <img
              src={academy.poster}
              alt={`${academy.name} open football training session poster: ages ${academy.ages}, ${academy.cost ?? ''}, all boys and girls welcome, book by phone.`}
              width={1054}
              height={1493}
              loading="lazy"
              className="h-auto w-full"
            />
          </a>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">Tap to open full size – handy for sharing with other parents.</p>
        </Section>
      )}
    </>
  );
}
