import type { Metadata } from 'next';
import Link from 'next/link';
import { club, sponsors, sponsorHref, sponsorship, teams, getTeam, type Sponsor } from '@/lib/data';
import { PageHeader, Section, Card } from '@/components/ui';
import Form, { Field, Select } from '@/components/Form';
import ContactFallback from '@/components/ContactFallback';
import SponsorLogo from '@/components/SponsorLogo';

export const metadata: Metadata = {
  title: 'Sponsors',
  description: `Sponsor a team at ${club.name}: kit, training wear, equipment and website packages. Support grassroots football in Castle Bromwich.`,
};

function SponsorCard({ s }: { s: Sponsor }) {
  const team = s.team ? getTeam(s.team) : null;
  return (
    <Card className="h-full">
      <SponsorLogo sponsor={s} height={72} />
      <p className="mt-4 text-xs font-semibold uppercase text-lion-red">
        {s.tier}
        {team && (
          <>
            {' · '}
            <Link className="underline" href={`/teams/${team.slug}/`}>
              {team.ageGroup} {team.nickname}
            </Link>
          </>
        )}
      </p>
      {!s.logo ? null : s.url ? (
        <a href={sponsorHref(s)} className="text-lg font-semibold underline" target="_blank" rel="noopener sponsored">
          {s.name}
        </a>
      ) : (
        <p className="text-lg font-semibold">{s.name}</p>
      )}
      {s.blurb && <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{s.blurb}</p>}
    </Card>
  );
}

export default function SponsorsPage() {
  const real = sponsors.filter((s) => !s.sample);
  const clubWide = real.filter((s) => !s.team);
  const forTeams = real.filter((s) => s.team);
  const unsponsored = teams.filter((t) => !forTeams.some((s) => s.team === t.slug));
  return (
    <>
      <PageHeader title="Sponsors" intro="Local businesses help us keep football affordable for every family." />
      {clubWide.length > 0 && (
        <Section title="Club sponsors">
          <ul className="grid gap-4 sm:grid-cols-2">
            {clubWide.map((s) => (
              <li key={s.name}>
                <SponsorCard s={s} />
              </li>
            ))}
          </ul>
        </Section>
      )}
      {forTeams.length > 0 && (
        <Section title="Team sponsors">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {forTeams.map((s) => (
              <li key={s.name + s.team}>
                <SponsorCard s={s} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div id="packages" className="scroll-mt-24">
        <Section title="Sponsorship packages">
          <p className="mb-6 max-w-3xl text-gray-700 dark:text-gray-300">{sponsorship.intro}</p>
          {sponsorship.packages.some((p) => !p.price) && club.contacts.secretary?.phone && (
            <p className="mb-6 max-w-3xl font-semibold">
              For prices, please contact our Club Secretary, {club.contacts.secretary.name}, on{' '}
              <a className="text-lion-blue underline dark:text-blue-300" href={`tel:${club.contacts.secretary.phone.replace(/\s/g, '')}`}>{club.contacts.secretary.phone}</a>.
            </p>
          )}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sponsorship.packages.map((p) => (
              <li key={p.name}>
                <Card className="flex h-full flex-col border-t-4 border-t-lion-gold">
                  <h3 className="font-display text-2xl uppercase leading-tight text-lion-blueDark dark:text-white">{p.name}</h3>
                  <p className="mt-2">
                    <span className="font-display text-3xl font-bold text-lion-red">{p.price ?? 'Ask us'}</span>
                    {p.price && p.period && <span className="text-sm text-gray-600 dark:text-gray-400"> {p.period}</span>}
                  </p>
                  <ul className="mt-3 flex-1 space-y-2 text-sm">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="text-lion-red" aria-hidden>
                          ✓
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </Card>
              </li>
            ))}
          </ul>
          {unsponsored.length > 0 && (
            <p className="mt-6 text-sm">
              <strong>Teams looking for a kit sponsor:</strong>{' '}
              {unsponsored.map((t, i) => (
                <span key={t.slug}>
                  {i > 0 && ', '}
                  <Link className="underline" href={`/teams/${t.slug}/`}>
                    {t.ageGroup} {t.nickname}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </Section>
      </div>

      <Section title="Talk to us about sponsoring">
        <div className="max-w-2xl">
          <Form name="sponsor" endpoint={club.formEndpoint} fallback={<ContactFallback what="talk about sponsorship" />}>
            <Field label="Your name" name="name" required />
            <Field label="Business name" name="business" required />
            <Field label="Email" name="email" type="email" required />
            <Field label="Phone" name="phone" type="tel" />
            <Select label="Package you're interested in" name="package" options={['Not sure yet', ...sponsorship.packages.map((p) => p.name)]} />
            <Select label="Team (optional)" name="team" options={['Any team / the whole club', ...teams.map((t) => `${t.ageGroup} ${t.nickname}`)]} />
            <Field label="Message" name="message" as="textarea" />
          </Form>
        </div>
      </Section>
    </>
  );
}
