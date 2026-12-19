'use client';
import Link from 'next/link';
import { useState } from 'react';
import { schoolYear, ageGroupFor, yearLabel, seasonLabel } from '@/lib/age.mjs';

type T = { slug: string; ageGroup: string; nickname: string; matchDay?: string | null; league: string };
type Props = { teams: T[]; academy: { name: string; from: number; to: number; when: string; cost: string | null } };

/** Date of birth → school year, age group and the club's options for that child. Nothing is stored or sent. */
export default function TeamFinder({ teams, academy }: Props) {
  const [dob, setDob] = useState('');
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(dob) && Number(dob.slice(0, 4)) > 2000;
  const year = valid ? schoolYear(dob) : null;
  const group = year !== null ? ageGroupFor(year) : null;
  const matches = group ? teams.filter((t) => t.ageGroup.toUpperCase() === group) : [];
  const inAcademy = year !== null && year >= academy.from && year <= academy.to;
  return (
    <div className="rounded-xl border-2 border-lion-gold bg-white p-5 shadow-sm dark:bg-gray-900 sm:p-6">
      <h3 className="font-display text-2xl uppercase text-lion-blueDark dark:text-white">Which group is my child in?</h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Enter your child&apos;s date of birth. Football age groups follow school years (1 September cut-off). Nothing you enter is saved or sent anywhere.
      </p>
      <label className="mt-4 block max-w-xs text-sm font-semibold">
        Date of birth
        <input
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
        />
      </label>
      {year !== null && (
        <div className="mt-5 space-y-3" aria-live="polite">
          <p className="text-lg">
            In the {seasonLabel()} season your child is in <strong>{yearLabel(year)}</strong>
            {year >= 1 && (
              <>
                {' '}
                and plays in the <strong>{group}</strong> age group
              </>
            )}
            .
          </p>
          <ul className="space-y-2">
            {inAcademy && (
              <li className="rounded-lg bg-lion-ink p-3 text-white">
                <strong className="text-lion-gold">{academy.name}</strong> – {academy.when}
                {academy.cost ? `, ${academy.cost}` : ''}.{' '}
                <Link className="underline" href="/academy/">
                  Book a place
                </Link>
              </li>
            )}
            {matches.map((t) => (
              <li key={t.slug} className="rounded-lg bg-lion-blue p-3 text-white">
                <strong className="text-lion-gold">
                  {t.ageGroup} {t.nickname}
                </strong>{' '}
                – {t.matchDay ?? 'Weekend'} matches in the {t.league}.{' '}
                <Link className="underline" href={`/teams/${t.slug}/`}>
                  Team page
                </Link>
              </li>
            ))}
          </ul>
          {matches.length > 0 ? (
            <p className="text-sm">
              <Link className="font-semibold text-lion-red underline" href="/join/">
                Register interest
              </Link>{' '}
              and we&apos;ll find the right {group} team and invite you to a free trial.
            </p>
          ) : year >= 1 ? (
            <p className="text-sm">
              We don&apos;t have an {group} match team yet{inAcademy ? ', but the academy is a great place to start' : ''}.{' '}
              <Link className="font-semibold text-lion-red underline" href="/join/">
                Register interest
              </Link>{' '}
              and we&apos;ll let you know as soon as one starts.
            </p>
          ) : (
            <p className="text-sm">
              Your child is a little young for us just yet – the academy starts from {yearLabel(academy.from)}. Follow us on Facebook to hear when places open.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
