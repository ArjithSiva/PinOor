import { useState } from 'react';
import { Check, Copy, ExternalLink, Phone, ShieldAlert } from 'lucide-react';
import type { CategoryKey, LocalBodyKey, Locale } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';
import {
  formatIssueForClipboard,
  getNonEmergencyPortal,
  getPortalForIssue,
  getPortalLinks,
  getPortalPathHint
} from '@/data/officialPortals';

interface FileOfficiallyCardProps {
  category: CategoryKey;
  localBody?: LocalBodyKey;
  safetyHazard?: boolean;
  issueId?: string;
  title: string;
  area: string;
  ward: string;
  zone: string;
  lat: number;
  lng: number;
  description: string;
  date: string;
  locale: Locale;
  editorial?: boolean;
}

export function FileOfficiallyCard({
  category,
  localBody = 'GCC',
  safetyHazard = false,
  issueId,
  title,
  area,
  ward,
  zone,
  lat,
  lng,
  description,
  date,
  locale,
  editorial = false
}: FileOfficiallyCardProps) {
  const [copied, setCopied] = useState(false);
  const effectiveCategory: CategoryKey = safetyHazard ? 'hazard' : category;
  const portal = getPortalForIssue(effectiveCategory, localBody);
  const isEmergency = portal.id === 'emergency';

  const underlyingPortal = isEmergency ? getNonEmergencyPortal(category, localBody) : portal;
  const underlyingLinks = getPortalLinks(underlyingPortal, locale);
  const primaryLink = underlyingLinks[0];
  const secondaryLinks = underlyingLinks.slice(1);
  const emergencyLinks = getPortalLinks(portal, locale);
  const pathHint = getPortalPathHint(category, localBody, ward, locale);

  const handleCopy = async () => {
    const text = formatIssueForClipboard({
      id: issueId,
      category: CATEGORIES[category].en,
      title,
      area,
      ward,
      zone,
      lat,
      lng,
      description,
      date
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored cleanly on restricted origins
    }
  };

  return (
    <section
      className={
        editorial
          ? 'flex flex-col gap-3 text-[14px]'
          : 'px-4 py-3.5 rounded-xl bg-secondary/50 border border-border flex flex-col gap-3 text-[14px]'
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 text-[15px] font-bold text-foreground flex items-center gap-1.5">
            {isEmergency ? (
              <ShieldAlert
                size={16}
                strokeWidth={1.75}
                style={{ color: 'var(--status-red)' }}
                aria-hidden="true"
              />
            ) : null}
            <span>{locale === 'ta' ? 'அதிகாரப்பூர்வமாக புகார் அளிக்க' : 'File officially'}</span>
          </h3>
          <p className="m-0 mt-0.5 text-[13px] text-muted-foreground leading-snug">
            {isEmergency ? portal.name[locale] : underlyingPortal.name[locale]}
            {localBody === 'STM_PU' && !isEmergency
              ? locale === 'ta'
                ? ' · GCC எல்லைக்கு வெளியே'
                : ' · Outside GCC limits'
              : ''}
          </p>
        </div>

        <a
          href={`tel:${isEmergency ? portal.helplineTel : underlyingPortal.helplineTel}`}
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[13px] font-semibold tabular text-foreground hover:bg-secondary no-underline shrink-0 transition-colors"
          style={
            isEmergency
              ? { color: 'var(--status-red)' }
              : { color: 'var(--accent-text)' }
          }
        >
          <Phone size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{isEmergency ? portal.helpline : underlyingPortal.helpline}</span>
        </a>
      </div>

      {isEmergency ? (
        <div className="flex flex-col gap-2 pb-3 border-b border-border/70">
          <p
            className="m-0 text-[13px] font-semibold leading-snug"
            style={{ color: 'var(--status-red)' }}
          >
            {locale === 'ta'
              ? 'ஆபத்தான இடத்திலிருந்து விலகி இருங்கள். உடனடி உதவிக்கு 112 அழைக்கவும்.'
              : 'Stay clear of this hazard. Call emergency helpline 112 first.'}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
            <a
              href={emergencyLinks[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline"
              style={{ color: 'var(--status-red)' }}
            >
              <span>{emergencyLinks[0].label[locale]}</span>
              <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
            </a>
            {portal.helplineAlt ? (
              <span className="text-muted-foreground tabular">{portal.helplineAlt}</span>
            ) : null}
          </div>
          <p className="m-0 text-[13px] text-muted-foreground pt-0.5">
            {locale === 'ta'
              ? `கீழே ${underlyingPortal.name.ta} தளத்திலும் பதிவு செய்யலாம்:`
              : `Also file a formal complaint with ${underlyingPortal.name.en}:`}
          </p>
        </div>
      ) : null}

      {/* Direct primary registration CTA */}
      <div className="flex flex-wrap items-center gap-2">
        {primaryLink ? (
          <a
            href={primaryLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-[14px] font-semibold no-underline transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{
              background: 'var(--accent)',
              color: 'var(--accent-fg)'
            }}
          >
            <span className="optical-label">{primaryLink.label[locale]}</span>
            <ExternalLink size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
          </a>
        ) : null}

        {underlyingPortal.id === 'gcc' ? (
          <a
            href="https://wa.me/919445061913"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-border bg-secondary/70 hover:bg-secondary text-[13px] font-semibold text-foreground no-underline transition-colors"
          >
            <span className="optical-label">
              {locale === 'ta' ? 'GCC வாட்ஸ்அப்' : 'GCC WhatsApp'}
            </span>
            <ExternalLink size={13} strokeWidth={1.75} className="shrink-0 opacity-70" aria-hidden="true" />
          </a>
        ) : null}

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer border-0 bg-transparent transition-colors"
        >
          {copied ? (
            <>
              <Check size={14} strokeWidth={1.75} style={{ color: 'var(--status-green)' }} aria-hidden="true" />
              <span className="optical-label" style={{ color: 'var(--status-green)' }}>
                {locale === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'Copied'}
              </span>
            </>
          ) : (
            <>
              <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
              <span className="optical-label">
                {locale === 'ta' ? 'விவரத்தை நகலெடு' : 'Copy issue details'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* 1-line exact form step hint */}
      <p className="m-0 text-[13px] text-muted-foreground leading-snug">{pathHint}</p>

      {/* Quiet secondary status/service links */}
      {secondaryLinks.length > 0 || (underlyingPortal.helplineAlt && !isEmergency) ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
          {secondaryLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground underline underline-offset-2"
            >
              <span>{link.label[locale]}</span>
              <ExternalLink size={11} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ))}
          {underlyingPortal.helplineAlt && !isEmergency ? (
            <span className="tabular">{underlyingPortal.helplineAlt}</span>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
