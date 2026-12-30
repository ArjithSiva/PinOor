import { useMemo, useState } from 'react';
import { ExternalLink, Phone, Search } from 'lucide-react';
import { BackButton } from '@/components/shell/AppShell';
import { usePinOor } from '@/lib/PinOorContext';
import {
  CIVIC_HELPLINES,
  OFFICIAL_PORTALS,
  getPortalLinks,
  searchDirectCivicServices
} from '@/data/officialPortals';

export default function ContactsPage() {
  const { t, locale } = usePinOor();
  const [query, setQuery] = useState('');

  const services = useMemo(() => searchDirectCivicServices(query), [query]);

  return (
    <>
      <BackButton to="/" />

      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-[28px] font-bold">
          {t('Official contacts', 'அதிகாரப்பூர்வ தொடர்புகள்')}
        </h1>
        <p className="m-0 text-[18px] text-[var(--text-muted)]">
          {t(
            'Live-verified government portals, direct civic services, and helplines for Pallikaranai Wards 190 & 191.',
            'பள்ளிக்கரணை வார்டு 190 & 191-க்கான சரிபார்க்கப்பட்ட அரசு இணையதளங்கள் மற்றும் உதவி எண்கள்.'
          )}
        </p>
      </div>

      <section className="cc-card p-5">
        <label htmlFor="contact-search" className="block text-[17px] font-bold mb-1.5">
          {t('Search portals or services', 'சேவைகளைத் தேடு')}
        </label>
        <div className="flex items-center gap-2.5 min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white px-3.5 focus-within:ring-2 focus-within:ring-[#0F5257] focus-within:border-[#0F5257]">
          <Search
            className="size-5 shrink-0 text-[#52606D]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            id="contact-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 min-w-0 bg-transparent border-0 p-0 outline-none focus-visible:outline-none text-[18px] text-[#1A1F24] placeholder:text-[#6B7280]"
            placeholder={t(
              'Property Tax, EB Quick Pay, Water Tanker, Patta/Chitta, 1913...',
              'சொத்து வரி, மின் கட்டணம், குடிநீர் லாரி, பட்டா/சிட்டா, 1913...'
            )}
          />
        </div>
      </section>

      {/* Quick Helplines */}
      <section className="cc-card p-5 flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold">
          {t('One-tap helplines', 'உடனடி உதவி எண்கள்')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CIVIC_HELPLINES.map((line) => (
            <div key={line.tel} className="cc-card-soft p-4 flex flex-col gap-2">
              <strong className="text-[18px]">{line.label[locale]}</strong>
              <span className="text-[16px] text-[var(--text-muted)]">{line.note[locale]}</span>
              <a href={`tel:${line.tel}`} className="cc-btn cc-btn-primary mt-auto">
                <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Call', 'அழை')} {line.number}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Official Portals */}
      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold">
          {t('Direct civic services', 'நேரடி அரசு சேவைகள்')} ({services.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {services.map((svc) => (
            <div key={svc.id} className="cc-card p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <strong className="text-[18px] leading-snug">{svc.title[locale]}</strong>
                <span className="cc-status-badge text-[14px] shrink-0">{svc.agency}</span>
              </div>
              <p className="m-0 text-[16px] text-[var(--text-muted)]">{svc.subtitle[locale]}</p>
              <a
                href={svc.url}
                target="_blank"
                rel="noreferrer"
                className="cc-btn mt-auto"
              >
                <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Open portal', 'தளத்தைத் திற')}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Grievance Agencies */}
      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold">
          {t('Grievance agencies', 'புகார் துறைகள்')}
        </h2>
        {OFFICIAL_PORTALS.map((portal) => (
          <div key={portal.id} className="cc-card p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-[700px]">
                <h3 className="m-0 text-[20px] font-bold">{portal.name[locale]}</h3>
                <p className="m-0 text-[16px] text-[var(--text-muted)] mt-1">
                  {portal.agency[locale]}
                </p>
              </div>
              <a href={`tel:${portal.helplineTel}`} className="cc-btn cc-btn-primary">
                <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Call', 'அழை')} {portal.helpline}</span>
              </a>
            </div>
            <div className="flex flex-wrap gap-2">
              {getPortalLinks(portal, locale).map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="cc-btn text-[16px]"
                >
                  <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{link.label[locale]}</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
