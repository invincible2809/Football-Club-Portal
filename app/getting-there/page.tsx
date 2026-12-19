import type { Metadata } from 'next';
import { club, fixtures, resolveVenue, upcomingFixtures, formatDate, getTeam } from '@/lib/data';
import { PageHeader, Section, Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Getting there',
  description: `Directions, pitches and parking for ${club.ground.name}, ${club.ground.postcode}, home of ${club.name}, plus our away grounds.`,
};

type GroundExtras = 'parking' | 'toilets' | 'firstAid' | 'accessibility' | 'notes' | 'what3words' | 'mapImage' | 'pitches';
type Ground = Omit<typeof club.ground, GroundExtras> & {
  parking: string | null;
  toilets: string | null;
  firstAid: string | null;
  accessibility: string | null;
  notes: string | null;
  what3words: string | null;
  mapImage: string | null;
  pitches: { name: string; format: string }[] | null;
};
const ground = club.ground as unknown as Ground;
const maps = (q: string) => ({
  google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  apple: `https://maps.apple.com/?q=${encodeURIComponent(q)}`,
});

export default function GettingTherePage() {
  const homeQuery = `${ground.name} ${ground.postcode}`;
  const homeMaps = { google: ground.mapUrl, apple: maps(homeQuery).apple };
  // Pitches our teams are drawn on (from the fixture list), e.g. "Pitch 1A".
  const usedPitches = new Set(fixtures.map(resolveVenue).filter((v) => v?.isHome && v.pitch).map((v) => v!.pitch!.toLowerCase()));
  const pitches = ground.pitches?.length
    ? ground.pitches.map((p) => ({ ...p, ours: usedPitches.has(p.name.toLowerCase()) }))
    : Array.from(usedPitches).sort().map((name) => ({ name: name.replace(/^pitch/, 'Pitch'), format: '', ours: true }));
  const nextHome = upcomingFixtures().find((f) => f.isHome && f.status === 'upcoming');
  const details: [string, string | null][] = [
    ['Parking', ground.parking],
    ['Toilets', ground.toilets],
    ['AED & bleed kit', ground.firstAid],
    ['Accessibility', ground.accessibility],
    ['Good to know', ground.notes],
  ];
  // Every away ground in the fixture list (named via content/venues.json where known), soonest first.
  const away = Array.from(
    new Map(
      fixtures
        .filter((f) => !f.isHome)
        .map((f) => resolveVenue(f))
        .filter((v): v is NonNullable<typeof v> => !!v && !v.isHome)
        .map((v) => [v.name, v] as const),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHeader kicker="Matchday" title="Getting there" intro={`Home matches are at ${ground.name}. Away teams and new families – everything you need is below.`} />
      <Section title="Home ground">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Card>
            <h3 className="font-display text-3xl font-bold uppercase">{ground.name}</h3>
            <p className="mt-1 text-gray-700 dark:text-gray-300">
              {ground.area} · <strong>{ground.postcode}</strong>
            </p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              On FA Full-Time and in fixture emails this ground is called <strong>{ground.alsoKnownAs}</strong>.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a className="rounded-lg bg-lion-blue px-4 py-2 font-semibold text-white hover:bg-lion-blueDark" href={homeMaps.google} target="_blank" rel="noopener noreferrer">
                Google Maps
              </a>
              <a className="rounded-lg border-2 border-lion-blue px-4 py-2 font-semibold text-lion-blue dark:border-blue-300 dark:text-blue-300" href={homeMaps.apple} target="_blank" rel="noopener noreferrer">
                Apple Maps
              </a>
              {ground.what3words && (
                <a className="rounded-lg border-2 border-lion-red px-4 py-2 font-semibold text-lion-red" href={`https://what3words.com/${ground.what3words.replace(/^\/+/, '')}`} target="_blank" rel="noopener noreferrer">
                  what3words
                </a>
              )}
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {details
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs font-semibold uppercase text-lion-red">{k}</dt>
                    <dd className="text-sm">{v}</dd>
                  </div>
                ))}
            </dl>
          </Card>
          <div className="space-y-4">
            {pitches.length > 0 && (
              <Card>
                <h3 className="font-display text-xl uppercase">Pitch guide</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Your fixture shows which pitch to head for. Pitches highlighted in gold are the ones our teams play on.</p>
                <ul className="mt-3 divide-y divide-gray-200 text-sm dark:divide-gray-700">
                  {pitches.map((p) => (
                    <li key={p.name} className="flex items-center justify-between gap-3 py-2">
                      <span className={p.ours ? 'rounded-full bg-lion-gold px-3 py-0.5 font-display font-bold uppercase text-lion-ink' : 'font-semibold'}>{p.name}</span>
                      {p.format && <span className="text-gray-600 dark:text-gray-400">{p.format}</span>}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {nextHome && (
              <Card>
                <h3 className="font-display text-xl uppercase">Next home match</h3>
                <p className="mt-1 text-sm">
                  {formatDate(nextHome.date, { weekday: 'long', day: 'numeric', month: 'long' })}
                  {nextHome.time ? `, ${nextHome.time}` : ''} – {getTeam(nextHome.teamSlug)?.ageGroup} {getTeam(nextHome.teamSlug)?.nickname} v {nextHome.away}
                  {resolveVenue(nextHome)?.pitch ? ` (${resolveVenue(nextHome)!.pitch})` : ''}
                </p>
              </Card>
            )}
          </div>
        </div>
        {ground.mapImage && (
          <figure className="mt-8">
            <a href={ground.mapImage} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700">
              <img
                src={ground.mapImage}
                alt={`Map of ${ground.name}: the entrance is on Water Orton Road next to Arden Hall, the drive leads to the car park, the pavilion with toilets and the AED is beside the car park, and the pitches are numbered 1A to 6 across the fields.`}
                width={1106}
                height={1422}
                loading="lazy"
                className="mx-auto h-auto w-full max-w-3xl"
              />
            </a>
            <figcaption className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">Ground map – tap to open full size.</figcaption>
          </figure>
        )}
      </Section>
      {away.length > 0 && (
        <Section title="Away grounds">
          <p className="mb-4 max-w-3xl text-gray-700 dark:text-gray-300">Grounds our teams have travelled to this season. Always check your fixture for the exact pitch and kick-off.</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {away.map((v) => {
              const m = { google: v.mapUrl, apple: maps(v.postcode ? `${v.name} ${v.postcode}` : v.name).apple };
              return (
                <li key={v.name}>
                  <Card className="h-full">
                    <p className="font-semibold">{v.name}</p>
                    {v.postcode && <p className="text-sm text-gray-600 dark:text-gray-400">{v.postcode}</p>}
                    <p className="mt-2 flex gap-4 text-sm">
                      <a className="text-lion-blue underline dark:text-blue-300" href={m.google} target="_blank" rel="noopener noreferrer">
                        Google Maps
                      </a>
                      <a className="text-lion-blue underline dark:text-blue-300" href={m.apple} target="_blank" rel="noopener noreferrer">
                        Apple Maps
                      </a>
                    </p>
                  </Card>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </>
  );
}
