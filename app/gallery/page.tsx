import type { Metadata } from 'next';
import Link from 'next/link';
import { gallery, club, teams } from '@/lib/data';
import { PageHeader, Section, Notice } from '@/components/ui';
import Album from '@/components/Album';

export const metadata: Metadata = { title: 'Gallery', description: `Matchday, training and club event photos from ${club.name}.` };

export default function GalleryPage() {
  // Club-wide albums first, then one section per team that has photos.
  const groups = [
    { id: 'club', label: 'Club', albums: gallery.filter((a) => !a.team || !teams.some((t) => t.slug === a.team)) },
    ...teams.map((t) => ({ id: t.slug, label: `${t.ageGroup} ${t.nickname}`, albums: gallery.filter((a) => a.team === t.slug) })),
  ].filter((g) => g.albums.length > 0);
  return (
    <>
      <PageHeader title="Gallery" intro="Photos from matchdays, training and club events." />
      <Section>
        {groups.length === 0 ? (
          <Notice>
            Our photo gallery is coming soon. In the meantime, see our latest photos on{' '}
            <a className="underline" href={club.social.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
            .
          </Notice>
        ) : (
          <>
            {groups.length > 1 && (
              <nav aria-label="Jump to team" className="mb-8 flex flex-wrap gap-2">
                {groups.map((g) => (
                  <a key={g.id} href={`#${g.id}`} className="rounded-full border-2 border-lion-blue px-4 py-1 font-display uppercase text-lion-blue hover:bg-lion-blue hover:text-white dark:border-blue-300 dark:text-blue-300">
                    {g.label}
                  </a>
                ))}
              </nav>
            )}
            {groups.map((g) => (
              <section key={g.id} id={g.id} className="mb-12 scroll-mt-24">
                {groups.length > 1 && (
                  <h2 className="mb-4 border-b-4 border-lion-gold pb-1 font-display text-3xl font-bold uppercase text-lion-blueDark dark:text-white">
                    {g.id === 'club' ? 'Club' : <Link href={`/teams/${g.id}/`}>{g.label}</Link>}
                  </h2>
                )}
                <div className="space-y-10">
                  {g.albums.map((a) => (
                    <Album key={a.title + a.date} album={a} headingLevel={groups.length > 1 ? 'h3' : 'h2'} />
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
        <p className="mt-6 text-sm text-gray-600 dark:text-gray-400">
          We only publish photos of children whose parents have given consent, and we never name children in photos. If you&apos;d like a photo
          removed, please contact the club and we&apos;ll take it down straight away.
        </p>
      </Section>
    </>
  );
}
