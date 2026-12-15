/* eslint-disable @next/next/no-img-element */
import { marked } from 'marked';
import { type ClubEvent, eventId, formatDate, getTeam } from '@/lib/data';
import { Card } from './ui';

function when(e: ClubEvent) {
  const opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
  const dates = e.endDate && e.endDate !== e.date ? `${formatDate(e.date, { day: 'numeric', month: 'long' })} – ${formatDate(e.endDate, opts)}` : formatDate(e.date, opts);
  const times = e.time ? `, ${e.time}${e.endTime ? `–${e.endTime}` : ''}` : '';
  return dates + times;
}

/** One club event. `compact` drops the description and image (home page and team pages). */
export default function EventCard({ event: e, compact = false, past = false }: { event: ClubEvent; compact?: boolean; past?: boolean }) {
  const [, m, d] = e.date.split('-');
  const month = new Date(Date.UTC(2000, Number(m) - 1, 1)).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  const team = e.team ? getTeam(e.team) : null;
  return (
    <Card className={`flex h-full gap-4 ${past ? 'opacity-75' : ''}`}>
      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-lion-red text-white" aria-hidden>
        <span className="font-display text-2xl font-bold leading-none">{Number(d)}</span>
        <span className="font-display text-sm uppercase">{month}</span>
      </div>
      <div className="min-w-0 flex-1" id={compact ? undefined : eventId(e)}>
        <h3 className="font-display text-xl uppercase leading-tight text-lion-blueDark dark:text-white">{e.title}</h3>
        <p className="mt-1 text-sm font-semibold">{when(e)}</p>
        {e.location && <p className="text-sm text-gray-600 dark:text-gray-400">{e.location}</p>}
        {team && <p className="mt-1 inline-block rounded-full bg-lion-gold px-2 py-0.5 text-xs font-bold uppercase text-lion-ink">{team.ageGroup} {team.nickname}</p>}
        {!compact && e.description && (
          <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 [&_a]:underline" dangerouslySetInnerHTML={{ __html: marked.parse(e.description, { async: false }) as string }} />
        )}
        {!compact && e.image && <img src={e.image} alt="" loading="lazy" className="mt-3 max-h-80 w-auto rounded-lg" />}
        {!compact && e.link && (
          <a className="mt-2 inline-block text-sm font-semibold text-lion-blue underline dark:text-blue-300" href={e.link} target="_blank" rel="noopener noreferrer">
            More details / book
          </a>
        )}
      </div>
    </Card>
  );
}
