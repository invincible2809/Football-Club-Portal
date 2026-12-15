import type { Metadata } from 'next';
import Link from 'next/link';
import { club, teams, type Person } from '@/lib/data';
import { PageHeader, Section, Card, ButtonLink } from '@/components/ui';

export const metadata: Metadata = { title: 'Committee & contacts', description: `Who runs ${club.name} and who to contact about what.` };

type Contact = Person & { email?: string | null };

export default function CommitteePage() {
  const c = club.contacts as Record<string, Contact | null>;
  const roles: { role: string; key: string; what: string }[] = [
    { role: 'Chairman', key: 'chairman', what: 'Runs the club and its committee.' },
    { role: 'Secretary', key: 'secretary', what: 'First point of contact: joining, fixtures, general questions.' },
    { role: 'Treasurer', key: 'treasurer', what: 'Subs, payments and club finances.' },
    { role: 'Club Welfare Officer', key: 'welfareOfficer', what: 'Safeguarding and any concern about a child’s welfare.' },
  ];
  const managers = teams.filter((t) => t.manager);
  return (
    <>
      <PageHeader kicker="Club" title="Committee & contacts" intro="The volunteers who run the Lions – and who to talk to about what." />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map(({ role, key, what }) => {
            const p = c[key];
            return (
              <li key={key}>
                <Card className="h-full">
                  <p className="text-xs font-semibold uppercase text-lion-red">{role}</p>
                  {p ? (
                    <>
                      <p className="text-lg font-semibold">{p.name}</p>
                      {p.phone && (
                        <a className="block text-sm underline" href={`tel:${p.phone.replace(/\s/g, '')}`}>
                          {p.phone}
                        </a>
                      )}
                      {p.email && (
                        <a className="block break-all text-sm underline" href={`mailto:${p.email}`}>
                          {p.email}
                        </a>
                      )}
                    </>
                  ) : (
                    <p className="text-lg font-semibold text-gray-500">To be confirmed</p>
                  )}
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{what}</p>
                  {!p && key === 'welfareOfficer' && (
                    <p className="mt-2 text-sm">
                      Until then, contact the Secretary – see <Link className="underline" href="/safeguarding/">Safeguarding</Link>.
                    </p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
        {club.email && (
          <p className="mt-6">
            General enquiries:{' '}
            <a className="font-semibold underline" href={`mailto:${club.email}`}>
              {club.email}
            </a>
          </p>
        )}
      </Section>
      {managers.length > 0 && (
        <Section title="Team managers">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {managers.map((t) => (
              <li key={t.slug}>
                <Card>
                  <p className="text-xs font-semibold uppercase text-lion-red">
                    {t.ageGroup} {t.nickname}
                  </p>
                  <p className="text-lg font-semibold">{t.manager}</p>
                </Card>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">To protect our volunteers, managers’ phone numbers aren’t published – contact the Secretary and we’ll pass your message on.</p>
        </Section>
      )}
      <Section>
        <div className="rounded-2xl bg-lion-blue p-8 text-white">
          <h2 className="font-display text-3xl font-bold uppercase">Could you help run the club?</h2>
          <p className="mt-2 max-w-2xl">Every role here is a volunteer. Even an hour a month makes a difference.</p>
          <div className="mt-5">
            <ButtonLink href="/volunteer/" variant="outline">
              Volunteer with us
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
