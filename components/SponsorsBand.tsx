/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { sponsors } from '@/lib/data';
import { MoreLink, Section } from '@/components/ui';

/** Home-page sponsor showcase: a card per real sponsor, plus an invitation card for the next one. */
export default function SponsorsBand() {
  const real = sponsors.filter((s) => !s.sample);
  return (
    <section className="bg-gray-50 dark:bg-gray-900/40" aria-labelledby="our-sponsors">
      <Section title="Our sponsors" action={<MoreLink href="/sponsors/">All sponsors</MoreLink>}>
        <p id="our-sponsors" className="-mt-2 mb-5 max-w-2xl text-gray-700 dark:text-gray-300">
          Local businesses keep football affordable for every child at the Lions. Please support the people who support us.
        </p>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {real.map((s) => {
            const body = (
              <>
                <span className="flex h-28 items-center justify-center rounded-lg bg-white p-4 ring-1 ring-gray-200">
                  {s.logo ? (
                    <img src={s.logo} alt={s.name} style={{ height: 80 }} className="w-auto max-w-full object-contain" />
                  ) : (
                    <span className="text-center text-xl font-semibold text-gray-900">{s.name}</span>
                  )}
                </span>
                <span className="mt-4 block font-display text-sm uppercase tracking-widest text-lion-red">{s.tier}</span>
                <span className="block font-display text-2xl font-bold uppercase text-lion-blueDark dark:text-white">{s.name}</span>
                {s.blurb && <span className="mt-1 block text-sm text-gray-700 dark:text-gray-300">{s.blurb}</span>}
                {s.url && <span className="mt-3 block text-sm font-semibold text-lion-blue underline-offset-4 group-hover:underline dark:text-blue-300">Visit their website →</span>}
              </>
            );
            const cls = 'group block h-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-700 dark:bg-gray-900';
            return (
              <li key={s.name}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener sponsored" className={cls}>
                    {body}
                  </a>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            );
          })}
          <li>
            <Link
              href="/sponsors/"
              className="flex h-full flex-col justify-center rounded-xl border-2 border-dashed border-lion-blue p-5 transition hover:bg-white dark:hover:bg-gray-900"
            >
              <span className="font-display text-sm uppercase tracking-widest text-lion-red">Your business here</span>
              <span className="mt-1 block font-display text-2xl font-bold uppercase text-lion-blueDark dark:text-white">Become a Lions sponsor</span>
              <span className="mt-1 block text-sm text-gray-700 dark:text-gray-300">Put your name in front of hundreds of local families every week. Team kit, training wear and matchday packages.</span>
              <span className="mt-3 block text-sm font-semibold text-lion-blue dark:text-blue-300">See the packages →</span>
            </Link>
          </li>
        </ul>
      </Section>
    </section>
  );
}
