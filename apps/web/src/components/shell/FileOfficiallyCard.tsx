import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Copy, Download, ExternalLink, Phone, ShieldAlert } from 'lucide-react';
import type { CategoryKey, LocalBodyKey, Locale } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';
import {
  buildGccWhatsAppHandoffUrl,
  formatIssueForClipboard,
  getNonEmergencyPortal,
  getPortalChecklistSteps,
  getPortalForIssue,
  getPortalLinks,
  getPortalPathHint,
  getPortalStatusUrl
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
  reporterName?: string;
  reporterStreet?: string;
  photoDataUrl?: string;
  photoFilename?: string;
  officialRef?: string;
  onSaveOfficialRef?: (ref: string) => void;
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
  editorial = false,
  reporterName = '',
  reporterStreet = '',
  photoDataUrl,
  photoFilename,
  officialRef,
  onSaveOfficialRef
}: FileOfficiallyCardProps) {
  const [copiedKey, setCopiedKey] = useState<'all' | 'name' | 'street' | 'desc' | 'ref' | null>(null);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [editingRef, setEditingRef] = useState(false);
  const [refDraft, setRefDraft] = useState(officialRef ?? '');
  const effectiveCategory: CategoryKey = safetyHazard ? 'hazard' : category;
  const portal = getPortalForIssue(effectiveCategory, localBody);
  const isEmergency = portal.id === 'emergency';

  const underlyingPortal = isEmergency ? getNonEmergencyPortal(category, localBody) : portal;
  const underlyingLinks = getPortalLinks(underlyingPortal, locale);
  const primaryLink = underlyingLinks[0];
  const secondaryLinks = underlyingLinks.slice(1);
  const emergencyLinks = getPortalLinks(portal, locale);
  const pathHint = getPortalPathHint(category, localBody, ward, locale);
  const checklistSteps = getPortalChecklistSteps(underlyingPortal.id, category, ward, locale);
  const statusUrl = getPortalStatusUrl(underlyingPortal.id, locale);
  const mapUrl = `https://www.google.com/maps?q=${lat.toFixed(5)},${lng.toFixed(5)}`;

  const handleCommitRef = () => {
    onSaveOfficialRef?.(refDraft.trim());
    setEditingRef(false);
  };

  const handleSavePhoto = () => {
    if (!photoDataUrl) return;
    const ext = photoDataUrl.startsWith('data:image/webp') ? 'webp' : 'jpg';
    const a = document.createElement('a');
    a.href = photoDataUrl;
    a.download = photoFilename || `pinoor-${issueId || category}-${date}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const fullText = [
    reporterName.trim() ? `Name: ${reporterName.trim()}` : null,
    reporterStreet.trim() ? `Street / Landmark: ${reporterStreet.trim()}` : null,
    formatIssueForClipboard({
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
    }),
    `Map link: ${mapUrl}`
  ]
    .filter(Boolean)
    .join('\n');

  const gccWhatsAppUrl = buildGccWhatsAppHandoffUrl({
    name: reporterName,
    street: reporterStreet,
    ward,
    zone,
    area,
    categoryLabel: CATEGORIES[category].en,
    title,
    description,
    lat,
    lng,
    locale
  });

  const copyText = async (text: string, key: 'all' | 'name' | 'street' | 'desc' | 'ref') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2200);
    } catch {
      // Fallback ignored cleanly on restricted origins
    }
  };

  const handleOpenOfficialForm = () => {
    void copyText(fullText, 'all');
  };

  const streetAndGpsText = [
    reporterStreet.trim() ? `${reporterStreet.trim()}, ${area}` : area,
    `${ward} · ${zone}`,
    mapUrl
  ].join('\n');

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
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[13px] font-semibold tabular no-underline shrink-0 hover:bg-secondary transition-colors"
          style={
            isEmergency
              ? { color: 'var(--status-red)' }
              : { color: 'var(--accent-text)' }
          }
        >
          <Phone size={14} strokeWidth={1.75} aria-hidden="true" />
          <span className="optical-label">{isEmergency ? portal.helpline : underlyingPortal.helpline}</span>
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

      {/* Direct primary registration CTA (auto-copies full pack to clipboard on click) */}
      <div className="flex flex-wrap items-center gap-2">
        {primaryLink ? (
          <a
            href={primaryLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenOfficialForm}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-[14px] font-semibold no-underline transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{
              background: 'var(--accent)',
              color: 'var(--accent-fg)'
            }}
          >
            <span className="optical-label">
              {locale === 'ta' ? 'அதிகாரப்பூர்வ படிவத்தைத் திற' : 'Open official form'}
            </span>
            <ExternalLink size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
          </a>
        ) : null}

        {underlyingPortal.id === 'gcc' ? (
          <a
            href={gccWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-[13px] font-semibold text-foreground no-underline transition-colors"
          >
            <span className="optical-label">
              {locale === 'ta' ? 'GCC வாட்ஸ்அப்' : 'GCC WhatsApp'}
            </span>
            <ExternalLink size={13} strokeWidth={1.75} className="shrink-0 opacity-70" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {/* Clear 1-line GCC WhatsApp helper note */}
      {underlyingPortal.id === 'gcc' ? (
        <p className="m-0 text-[12px] text-muted-foreground leading-snug">
          {locale === 'ta'
            ? 'வாட்ஸ்அப்பில் புகைப்படத்தை இணைக்கவும்; போட் முதலில் மெனு காட்டினால், Complaints தேர்ந்தெடுத்து நகலெடுத்த விவரங்களை ஒட்டவும்.'
            : 'Attach your photo inside WhatsApp; if the bot replies with a menu first, pick Complaints and paste your copied details.'}
        </p>
      ) : null}

      {/* Crisp auto-copy feedback toast/badge */}
      {copiedKey === 'all' ? (
        <p
          role="status"
          className="m-0 inline-flex items-center gap-1.5 text-[13px] font-semibold"
          style={{ color: 'var(--status-green)' }}
        >
          <Check size={14} strokeWidth={2} aria-hidden="true" />
          <span>
            {locale === 'ta'
              ? 'விவரங்கள் நகலெடுக்கப்பட்டன — தளத்தில் ஒட்டவும்'
              : 'Details copied — paste into the portal'}
          </span>
        </p>
      ) : null}

      {/* Compact 1-tap copy chips for Guided Handoff */}
      <div className="flex flex-wrap items-center gap-1.5">
        {reporterName.trim() ? (
          <button
            type="button"
            onClick={() => void copyText(reporterName.trim(), 'name')}
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-border bg-card hover:bg-secondary text-[12px] font-medium text-foreground cursor-pointer transition-colors"
          >
            {copiedKey === 'name' ? <Check size={12} strokeWidth={2} style={{ color: 'var(--status-green)' }} /> : <Copy size={12} strokeWidth={1.75} className="opacity-70" />}
            <span>{copiedKey === 'name' ? (locale === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'Copied') : (locale === 'ta' ? 'பெயர் நகலெடு' : 'Copy Name')}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => void copyText(streetAndGpsText, 'street')}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-border bg-card hover:bg-secondary text-[12px] font-medium text-foreground cursor-pointer transition-colors"
        >
          {copiedKey === 'street' ? <Check size={12} strokeWidth={2} style={{ color: 'var(--status-green)' }} /> : <Copy size={12} strokeWidth={1.75} className="opacity-70" />}
          <span>{copiedKey === 'street' ? (locale === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'Copied') : (locale === 'ta' ? 'தெரு + GPS நகலெடு' : 'Copy Street + GPS')}</span>
        </button>

        <button
          type="button"
          onClick={() => void copyText(description || title || '—', 'desc')}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-border bg-card hover:bg-secondary text-[12px] font-medium text-foreground cursor-pointer transition-colors"
        >
          {copiedKey === 'desc' ? <Check size={12} strokeWidth={2} style={{ color: 'var(--status-green)' }} /> : <Copy size={12} strokeWidth={1.75} className="opacity-70" />}
          <span>{copiedKey === 'desc' ? (locale === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'Copied') : (locale === 'ta' ? 'விளக்கம் நகலெடு' : 'Copy Description')}</span>
        </button>

        <button
          type="button"
          onClick={() => void copyText(fullText, 'all')}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-transparent hover:bg-secondary text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors bg-transparent"
        >
          <Copy size={12} strokeWidth={1.75} className="opacity-70" />
          <span>{locale === 'ta' ? 'அனைத்தும் நகலெடு' : 'Copy all'}</span>
        </button>

        {photoDataUrl ? (
          <button
            type="button"
            onClick={handleSavePhoto}
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-border bg-card hover:bg-secondary text-[12px] font-medium text-foreground cursor-pointer transition-colors"
          >
            <Download size={12} strokeWidth={1.75} className="opacity-80" aria-hidden="true" />
            <span>{locale === 'ta' ? 'தளத்திற்கு புகைப்படம் சேமி' : 'Save photo for portal'}</span>
          </button>
        ) : null}
      </div>

      {/* Collapsible 3-step Guided Website Filing Checklist */}
      <div className="rounded-lg border border-border bg-card/60 overflow-hidden">
        <button
          type="button"
          onClick={() => setChecklistOpen((v) => !v)}
          aria-expanded={checklistOpen}
          className="w-full px-3 py-2 flex items-center justify-between gap-2 text-[13px] font-semibold text-foreground hover:bg-secondary/60 cursor-pointer border-0 bg-transparent transition-colors"
        >
          <span className="optical-label">
            {locale === 'ta' ? 'தளத்தில் புகார் சமர்ப்பிப்பது எப்படி' : 'How to submit on the portal'}
          </span>
          <ChevronDown
            size={15}
            strokeWidth={1.75}
            className={`shrink-0 opacity-70 transition-transform duration-150 ${checklistOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        <AnimatePresence initial={false}>
          {checklistOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <ol className="m-0 px-3 pb-2.5 pt-0.5 pl-7 flex flex-col gap-1 text-[13px] text-muted-foreground leading-snug border-t border-border/60">
                {checklistSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Compact inline Official Ref / Token # tracker (zero extra box clutter) */}
      {onSaveOfficialRef ? (
        <div className="flex flex-col gap-1.5 pt-2 border-t border-border/60">
          {officialRef && !editingRef ? (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <button
                type="button"
                onClick={() => void copyText(officialRef, 'ref')}
                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-border bg-card hover:bg-secondary text-[12px] font-semibold tabular text-foreground cursor-pointer transition-colors"
                title={locale === 'ta' ? 'நகலெடுக்க தட்டவும்' : 'Tap to copy reference number'}
              >
                {copiedKey === 'ref' ? (
                  <Check size={12} strokeWidth={2} style={{ color: 'var(--status-green)' }} aria-hidden="true" />
                ) : (
                  <Copy size={12} strokeWidth={1.75} className="opacity-70" aria-hidden="true" />
                )}
                <span>Ref: {officialRef}</span>
              </button>
              <a
                href={statusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-semibold underline underline-offset-2"
                style={{ color: 'var(--accent-text)' }}
              >
                <span>{locale === 'ta' ? 'நிலை சரிபார்' : 'Check status'}</span>
                <ExternalLink size={11} strokeWidth={1.75} aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setRefDraft(officialRef);
                  setEditingRef(true);
                }}
                className="text-[12px] font-medium text-muted-foreground hover:text-foreground border-0 bg-transparent cursor-pointer p-0 underline underline-offset-2"
              >
                {locale === 'ta' ? 'திருத்து' : 'Edit'}
              </button>
            </div>
          ) : editingRef ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={refDraft}
                onChange={(e) => setRefDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCommitRef();
                  } else if (e.key === 'Escape') {
                    setEditingRef(false);
                  }
                }}
                placeholder={
                  locale === 'ta'
                    ? 'GCC / CMWSSB / TNPDCL டோக்கன் எண்'
                    : 'e.g. GCC-2026-12345'
                }
                aria-label={locale === 'ta' ? 'அதிகாரப்பூர்வ குறிப்பு எண்' : 'Official reference number'}
                className="min-w-0 flex-1 h-8 px-2.5 rounded-md border border-input bg-background text-[13px] text-foreground outline-none focus:border-ring"
              />
              <button
                type="button"
                onClick={handleCommitRef}
                className="inline-flex items-center justify-center h-8 px-2.5 rounded-md text-[12px] font-semibold border-0 cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {locale === 'ta' ? 'சேமி' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setEditingRef(false)}
                className="inline-flex items-center justify-center h-8 px-2 rounded-md text-[12px] font-medium text-muted-foreground hover:text-foreground border-0 bg-transparent cursor-pointer"
              >
                {locale === 'ta' ? 'ரத்து' : 'Cancel'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setRefDraft('');
                setEditingRef(true);
              }}
              className="self-start text-[12px] font-semibold underline underline-offset-2 border-0 bg-transparent cursor-pointer p-0"
              style={{ color: 'var(--accent-text)' }}
            >
              {locale === 'ta'
                ? '+ அதிகாரப்பூர்வ குறிப்பு / டோக்கன் எண் சேர்'
                : '+ Save official ref / token # (1913 / PGR / CMWSSB)'}
            </button>
          )}
        </div>
      ) : null}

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
