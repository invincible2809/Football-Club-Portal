import type { Metadata } from 'next';
import { club, upcomingEvents, pastEvents } from '@/lib/data';
import { PageHeader, Section, Notice, ButtonLink } from '@/components/ui';
import EventCard from '@/components/EventCard';

export const metadata: Metadata = {
  title: 'Events',
  description: `Presentation day, tournaments, fundraisers and socials at ${club.name}.`,
};

export default function EventsPage() {
  const upcoming = upcomingEvents();
  const past = pastEvents();
  const jsonLd = upcoming.map((e) => ({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    startDate: e.time ? `${e.date}T${e.time}` : e.date,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    location: { '@type': 'Place', name: e.location ?? club.ground.name },
    organizer: { '@type': 'SportsOrganization', name: club.name },
    ...(e.description ? { description: e.description } : {}),
  }));
  return (
    <>
      <PageHeader kicker="Club calendar" title="Events" intro="Presentation day, tournaments, fundraisers and socials – everything off the pitch (and a bit on it)." />
      <Section title="Coming up">
        {upcoming.length === 0 ? (
          <Notice>
            No events are planned just yet. Follow us on{' '}
            <a className="underline" href={club.social.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>{' '}
            to hear first.
          </Notice>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {upcoming.map((e) => (
              <li key={e.title + e.date}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ButtonLink href="/calendars/events.ics" variant="blue">
            Add club events to your calendar
          </ButtonLink>
          <p className="text-sm text-gray-600 dark:text-gray-400">Updates automatically when we add an event.</p>
        </div>
      </Section>
      {past.length > 0 && (
        <Section title="Earlier this season">
          <ul className="grid gap-4 md:grid-cols-2">
            {past.map((e) => (
              <li key={e.title + e.date}>
                <EventCard event={e} compact past />
              </li>
            ))}
          </ul>
        </Section>
      )}
      {jsonLd.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
    </>
  );
}
