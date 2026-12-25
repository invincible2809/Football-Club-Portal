/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { sponsors, sponsorHref, getTeam, type Sponsor } from '@/lib/data';
import { MoreLink, Section } from '@/components/ui';

const card = 'group block h-full rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-700 dark:bg-gray-900';

function Wrap({ s, className, children }: { s: Sponsor; className: string; children: ReactNode }) {
  return s.url ? (
    <a href={sponsorHref(s)} target="_blank" rel="noopener sponsored" className={className}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}

function Logo({ s, height }: { s: Sponsor; height: number }) {
  return s.logo ? <img src={s.logo} alt={s.name} style={{ height }} className="w-auto max-w-full object-contain" /> : <span className="text-center text-xl font-semibold text-gray-900">{s.name}</span>;
}

/** Home-page sponsor showcase. Club sponsors (no team set) lead at full width; team sponsors sit in a smaller grid with an invitation card. */
export default function SponsorsBand() {
  const real = sponsors.filter((s) => !s.sample);
  const club = real.filter((s) => !s.team);
  const teamSponsors = real.filter((s) => s.team);
  return (
    <section className="bg-gray-50 dark:bg-gray-900/40" aria-labelledby="our-sponsors">
      <Section title="Our sponsors" action={<MoreLink href="/sponsors/">All sponsors</MoreLink>}>
        <p id="our-sponsors" className="-mt-2 mb-5 max-w-2xl text-gray-700 dark:text-gray-300">
          Local businesses keep football affordable for every child at the Lions. Please support the people who support us.
        </p>
        <ul className="space-y-4">
          {club.map((s) => (
            <li key={s.name}>
              <Wrap s={s} className={`${card} grid items-center gap-5 p-5 md:grid-cols-[minmax(0,2fr)_3fr] md:p-7`}>
                <span className="flex h-40 items-center justify-center rounded-lg bg-white p-6 ring-1 ring-gray-200 md:h-48">
                  <Logo s={s} height={112} />
                </span>
                <span>
                  <span className="block font-display text-base uppercase tracking-widest text-lion-red">{s.tier}</span>
                  <span className="block font-display text-3xl font-bold uppercase text-lion-blueDark sm:text-4xl dark:text-white">{s.name}</span>
                  {s.blurb && <span className="mt-2 block text-gray-700 dark:text-gray-300">{s.blurb}</span>}
                  {s.url && <span className="mt-3 block font-semibold text-lion-blue underline-offset-4 group-hover:underline dark:text-blue-300">Visit their website →</span>}
                </span>
              </Wrap>
            </li>
          ))}
        </ul>
        <ul className={`${club.length ? 'mt-4' : ''} grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          {teamSponsors.map((s) => {
            const team = getTeam(s.team ?? '');
            return (
              <li key={s.name}>
                <Wrap s={s} className={`${card} p-4`}>
                  <span className="flex h-20 items-center justify-center rounded-lg bg-white p-3 ring-1 ring-gray-200">
                    <Logo s={s} height={48} />
                  </span>
                  <span className="mt-3 block font-display text-sm uppercase tracking-widest text-lion-red">{team ? `${team.ageGroup} ${team.nickname} sponsor` : s.tier}</span>
                  <span className="block font-display text-xl font-bold uppercase text-lion-blueDark dark:text-white">{s.name}</span>
                </Wrap>
              </li>
            );
          })}
          <li>
            <Link
              href="/sponsors/"
              className="flex h-full min-h-40 flex-col justify-center rounded-xl border-2 border-dashed border-lion-blue p-4 transition hover:bg-white dark:hover:bg-gray-900"
            >
              <span className="font-display text-sm uppercase tracking-widest text-lion-red">Your business here</span>
              <span className="mt-1 block font-display text-xl font-bold uppercase text-lion-blueDark dark:text-white">Sponsor a team</span>
              <span className="mt-1 block text-sm text-gray-700 dark:text-gray-300">Put your name in front of hundreds of local families every week.</span>
              <span className="mt-2 block text-sm font-semibold text-lion-blue dark:text-blue-300">See ways to sponsor →</span>
            </Link>
          </li>
        </ul>
      </Section>
    </section>
  );
}
