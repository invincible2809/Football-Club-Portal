import { marked } from 'marked';
import faqData from '@/content/faq.json';

type FaqItem = { question: string; answer: string };
const faqs = faqData.faqs as FaqItem[];
const html = (md: string) => marked.parseInline(md, { async: false }) as string;
const plain = (md: string) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

/** Questions and answers from content/faq.json (editable in /admin/ → Club settings → FAQs). */
export default function Faq({ limit }: { limit?: number }) {
  const items = limit ? faqs.slice(0, limit) : faqs;
  return (
    <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-900">
      {items.map((f) => (
        <details key={f.question} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:hidden">
            {f.question}
            <span className="text-xl text-lion-red transition group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <p
            className="mt-2 text-gray-700 dark:text-gray-300 [&_a]:text-lion-blue [&_a]:underline dark:[&_a]:text-blue-300"
            dangerouslySetInnerHTML={{ __html: html(f.answer) }}
          />
        </details>
      ))}
    </div>
  );
}

/** FAQPage structured data so search engines can show the answers. Include once per page. */
export function FaqJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: plain(f.answer) } })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
