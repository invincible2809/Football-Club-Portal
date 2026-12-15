import type { Metadata } from 'next';
import { club, safeguardingContact } from '@/lib/data';
import documentsData from '@/content/documents.json';
import { PageHeader, Section, Card, Notice } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Club documents & policies',
  description: `Policies, codes of conduct and safeguarding guidance for players, parents and volunteers at ${club.name}.`,
};

type Doc = { title: string; category: string; description?: string | null; file?: string | null; url?: string | null; source?: string | null };
const docs = (documentsData.documents as Doc[]).filter((d) => d.file || d.url);

// Policies an FA-accredited youth club is expected to have. Shown as "being finalised" until uploaded in /admin/.
const expectedPolicies = ['Safeguarding children policy', 'Anti-bullying policy', 'Equality, diversity & inclusion policy', 'Photography & social media policy', 'Club constitution'];

export default function DocumentsPage() {
  const sg = safeguardingContact();
  const categories = Array.from(new Set(docs.map((d) => d.category)));
  const ownTitles = docs.filter((d) => d.file).map((d) => d.title.toLowerCase());
  const pending = expectedPolicies.filter((p) => !ownTitles.some((t) => t.includes(p.split(' ')[0].toLowerCase())));
  return (
    <>
      <PageHeader
        kicker="Club"
        title="Documents & policies"
        intro="Everything parents, players and volunteers need to know about how the club is run and how we keep children safe."
      />
      {categories.map((cat) => (
        <Section key={cat} title={cat}>
          <ul className="grid gap-4 md:grid-cols-2">
            {docs
              .filter((d) => d.category === cat)
              .map((d) => {
                const href = d.file ?? d.url!;
                const isPdf = /\.(pdf|ashx)$/i.test(href);
                return (
                  <li key={d.title}>
                    <Card className="flex h-full flex-col">
                      <p className="text-xs font-semibold uppercase text-lion-red">{d.file ? club.shortName : d.source ?? 'External'}</p>
                      <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1 text-lg font-semibold underline">
                        {d.title}
                      </a>
                      {d.description && <p className="mt-1 flex-1 text-sm text-gray-700 dark:text-gray-300">{d.description}</p>}
                      <p className="mt-3 text-sm font-semibold text-lion-blue dark:text-blue-300">{isPdf ? 'Download PDF ↓' : 'Open page ↗'}</p>
                    </Card>
                  </li>
                );
              })}
          </ul>
        </Section>
      ))}
      {pending.length > 0 && (
        <Section title="Our club policies">
          <Notice>
            <p>
              Our own policies are being finalised and will be published here: {pending.join(', ')}. Copies are available now from the{' '}
              {sg.role}
              {sg.person ? ` (${sg.person.name})` : ''}.
            </p>
          </Notice>
        </Section>
      )}
    </>
  );
}
