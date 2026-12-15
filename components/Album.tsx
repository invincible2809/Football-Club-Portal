/* eslint-disable @next/next/no-img-element */
import { type Album as AlbumT, formatDate, getTeam } from '@/lib/data';

/** A photo album grid. `limit` shows only the first few photos (team pages). */
export default function Album({ album, limit, headingLevel = 'h2' }: { album: AlbumT; limit?: number; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  const team = album.team ? getTeam(album.team) : null;
  const photos = limit ? album.photos.slice(0, limit) : album.photos;
  return (
    <div>
      <H className="font-display text-2xl font-bold uppercase">{album.title}</H>
      <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
        {/^\d{4}-\d{2}-\d{2}$/.test(album.date) ? formatDate(album.date, { day: 'numeric', month: 'long', year: 'numeric' }) : album.date}
        {team ? ` · ${team.ageGroup} ${team.nickname}` : ''} · {album.photos.length} photo{album.photos.length === 1 ? '' : 's'}
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p) => (
          <li key={p.src}>
            <a href={p.src} target="_blank" rel="noopener noreferrer">
              <img src={p.src} alt={p.alt} loading="lazy" className="aspect-square w-full rounded-lg object-cover transition hover:opacity-90" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
