/* eslint-disable @next/next/no-img-element */
import { sponsorHref, type Sponsor } from '@/lib/data';

/** Sponsor logo on a white tile (logos are usually made for white backgrounds), linked to their website. */
export default function SponsorLogo({ sponsor: s, height = 64 }: { sponsor: Sponsor; height?: number }) {
  const inner = s.logo ? (
    <img src={s.logo} alt={s.name} style={{ height }} className="w-auto max-w-[240px] object-contain" />
  ) : (
    <span className="text-lg font-semibold text-gray-900">{s.name}</span>
  );
  const cls = 'inline-flex items-center rounded-xl bg-white p-3 shadow-sm ring-1 ring-gray-200 transition hover:shadow-md';
  return s.url ? (
    <a href={sponsorHref(s)} target="_blank" rel="noopener sponsored" className={cls} title={`${s.name} – visit their website`}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
