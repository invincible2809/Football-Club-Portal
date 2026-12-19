import { club, type Fixture, type ClubEvent, eventId, resolveVenue, getTeam } from './data';

const pad = (n: number) => String(n).padStart(2, '0');
const esc = (s: string) => s.replace(/[\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

function event(f: Fixture) {
  const team = getTeam(f.teamSlug);
  const venue = resolveVenue(f);
  const [y, m, d] = f.date.split('-').map(Number);
  const [hh, mm] = (f.time ?? '10:00').split(':').map(Number);
  const start = `${y}${pad(m)}${pad(d)}T${pad(hh)}${pad(mm)}00`;
  const endDate = new Date(Date.UTC(y, m - 1, d, hh, mm + 90));
  const end = `${endDate.getUTCFullYear()}${pad(endDate.getUTCMonth() + 1)}${pad(endDate.getUTCDate())}T${pad(endDate.getUTCHours())}${pad(endDate.getUTCMinutes())}00`;
  const status = f.status === 'cancelled' || f.status === 'postponed' || f.status === 'abandoned' ? 'CANCELLED' : 'CONFIRMED';
  return [
    'BEGIN:VEVENT',
    `UID:${f.id}@castlebromwichlions`,
    stamp(),
    `DTSTART;TZID=Europe/London:${start}`,
    `DTEND;TZID=Europe/London:${end}`,
    `SUMMARY:${esc(`${team ? `${team.ageGroup} ${team.nickname}` : ''} ${f.isHome ? 'v' : '@'} ${f.isHome ? f.away : f.home}`.trim())}`,
    venue ? `LOCATION:${esc([venue.name, venue.pitch, venue.postcode].filter(Boolean).join(', '))}` : '',
    `DESCRIPTION:${esc(`${f.home} v ${f.away}${f.sourceUrl ? `\n${f.sourceUrl}` : ''}`)}`,
    `STATUS:${status}`,
    'END:VEVENT',
  ].filter(Boolean);
}

const stamp = () => `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
const day = (iso: string) => iso.replace(/-/g, '');

function clubEvent(e: ClubEvent) {
  const lines = ['BEGIN:VEVENT', `UID:event-${eventId(e)}@castlebromwichlions`, stamp()];
  if (e.time) {
    const start = `${day(e.date)}T${e.time.replace(':', '')}00`;
    const endTime = e.endTime ?? `${String(Math.min(23, Number(e.time.slice(0, 2)) + 2)).padStart(2, '0')}${e.time.slice(3, 5)}`;
    lines.push(`DTSTART;TZID=Europe/London:${start}`, `DTEND;TZID=Europe/London:${day(e.endDate ?? e.date)}T${endTime.replace(':', '')}00`);
  } else {
    // All-day: DTEND is the day after the last day.
    const [y, m, d] = (e.endDate ?? e.date).split('-').map(Number);
    const next = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
    lines.push(`DTSTART;VALUE=DATE:${day(e.date)}`, `DTEND;VALUE=DATE:${day(next)}`);
  }
  lines.push(`SUMMARY:${esc(e.title)}`);
  if (e.location) lines.push(`LOCATION:${esc(e.location)}`);
  const desc = [e.description?.replace(/[*_`#>]/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)'), e.link].filter(Boolean).join('\n');
  if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
  lines.push('END:VEVENT');
  return lines;
}

export function buildEventsCalendar(list: ClubEvent[]) {
  return wrap(`${club.name} – club events`, list.flatMap(clubEvent));
}

function wrap(name: string, body: string[]) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${club.name}//Fixtures//EN`,
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${esc(name)}`,
    'X-WR-TIMEZONE:Europe/London',
    ...body,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function buildCalendar(name: string, list: Fixture[]) {
  return wrap(name, list.flatMap(event));
}
