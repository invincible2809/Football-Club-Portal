import Link from 'next/link';
import { club, leagues, safeguardingContact, shop, sponsors } from '@/lib/data';
import SponsorLogo from './SponsorLogo';
import academy from '@/content/academy.json';
import Crest from './Crest';
import { SocialLinks } from './Social';

export default function Footer() {
  const sg = safeguardingContact();
  return (
    <footer className="mt-16 bg-lion-ink text-gray-200">
      <div className="h-1 bg-gradient-to-r from-lion-red via-lion-gold to-lion-blue" aria-hidden />
      {sponsors.some((s) => !s.sample) && (
        <div className="border-b border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-6">
            <h2 className="font-display text-lg uppercase text-white">Proudly supported by</h2>
            <ul className="flex flex-wrap items-center gap-4">
              {sponsors
                .filter((s) => !s.sample)
                .sort((a, b) => Number(!!a.team) - Number(!!b.team))
                .map((s) => (
                  <li key={s.name}>
                    <SponsorLogo sponsor={s} height={s.team ? 36 : 56} />
                  </li>
                ))}
            </ul>
            <Link className="text-sm text-lion-gold underline" href="/sponsors/">
              Become a sponsor
            </Link>
          </div>
        </div>
      )}
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Crest size={56} />
            <p className="font-display text-xl font-bold uppercase leading-tight text-white">
              {club.name}
              <span className="block text-sm font-normal tracking-widest text-lion-gold">Est. {club.foundedYear}</span>
            </p>
          </div>
          <p className="mt-4 text-sm">{club.accreditation.label}</p>
          <p className="text-sm">Members of the {leagues.map((l) => l.name).join(' and the ')}</p>
        </div>
        <div>
          <h2 className="font-display text-lg uppercase text-white">Home ground</h2>
          <p className="mt-2 text-sm">
            {club.ground.name}
            <br />
            {club.ground.area}
            <br />
            {club.ground.postcode}
          </p>
          <Link className="mt-2 inline-block text-sm text-lion-gold underline" href="/getting-there/">
            Directions & pitches
          </Link>
        </div>
        <div>
          <h2 className="font-display text-lg uppercase text-white">Club</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {[
              ['/join/', 'Join the Lions'],
              ['/academy/', 'Football academy (ages 5–11)'],
              ['/join/#faq', 'FAQs'],
              ['/getting-there/', 'Getting there'],
              ['/events/', 'Events'],
              ['/committee/', 'Committee & contacts'],
              ['/club-documents/', 'Documents & policies'],
              ['/volunteer/', 'Volunteer & coach'],
              ...(shop.enabled ? [['/shop/', 'Club shop']] : []),
              ['/sponsors/', 'Sponsors'],
              ['/honours/', 'Honours'],
              ['/tables/', 'League tables'],
              ['/privacy/', 'Privacy'],
            ].map(([href, label]) => (
              <li key={href}>
                <Link className="hover:text-lion-gold hover:underline" href={href}>
                  {label}
                </Link>
              </li>
            ))}
            {club.shop?.url && (
              <li>
                <a className="hover:text-lion-gold hover:underline" href={club.shop.url} target="_blank" rel="noopener noreferrer">
                  {club.shop.name ?? 'Club shop'} ↗
                </a>
              </li>
            )}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-lg uppercase text-white">Safeguarding</h2>
          <p className="mt-2 text-sm">
            Worried about a child? Contact our {sg.role}
            {sg.person ? `, ${sg.person.name}` : ''}
            {sg.person?.phone ? ` on ${sg.person.phone}` : ''}. In an emergency call 999.
          </p>
          <div className="mt-4">
            <SocialLinks />
          </div>
          {academy.instagram && (
            <p className="mt-3 text-sm">
              Academy on Instagram:{' '}
              <a className="text-lion-gold underline" href={academy.instagram} target="_blank" rel="noopener noreferrer">
                @{academy.instagram.replace(/\/+$/, '').split('/').pop()}
              </a>
            </p>
          )}
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} {club.name}. Fixtures courtesy of FA Full-Time.
      </p>
    </footer>
  );
}
