import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Flag,
  Phone,
  Share2,
  ThumbsUp
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BackButton } from '@/components/shell/AppShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { usePinOor } from '@/lib/PinOorContext';
import { CATEGORIES, createPinSvg, getStatusLabel } from '@/lib/pins';
import {
  buildGccWhatsAppHandoffUrl,
  buildWhatsAppShareUrl,
  formatIssueForClipboard,
  getPortalChecklistSteps,
  getPortalForIssue,
  getPortalLinks
} from '@/data/officialPortals';
import { buildIssueShareUrl } from '@/lib/shareLink';

export default function PinDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    t,
    locale,
    getPinById,
    supportPin,
    confirmFixed,
    appealPin,
    flagPin,
    saveOfficialRef,
    myDetails,
    showToast
  } = usePinOor();

  const pin = id ? getPinById(decodeURIComponent(id)) : undefined;

  const [refInput, setRefInput] = useState(pin?.officialRef || '');
  const [busy, setBusy] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagReason, setFlagReason] = useState('duplicate');
  const [flagNote, setFlagNote] = useState('');
  const [flagFeedback, setFlagFeedback] = useState<string | null>(null);

  useEffect(() => {
    setRefInput(pin?.officialRef || '');
  }, [pin?.id, pin?.officialRef]);

  if (!pin) {
    return (
      <>
        <BackButton to="/list" />
        <div className="cc-card p-8 flex flex-col items-center text-center gap-3">
          <h1 className="m-0 text-[24px] font-bold">
            {t('Pin not found', 'புகார் கிடைக்கவில்லை')}
          </h1>
          <p className="m-0 text-[18px] text-[var(--text-muted)]">
            {t(
              'This pin may not be synced yet, or the ID may have changed.',
              'இந்த புகார் இன்னும் ஒத்திசைக்கப்படாமல் இருக்கலாம்.'
            )}
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            <Link to="/list" className="cc-btn cc-btn-primary">
              <span>{t('Open list', 'பட்டியல் பார்க்க')}</span>
            </Link>
            <Link to="/map" className="cc-btn">
              <span>{t('Open map', 'வரைபடம் பார்க்க')}</span>
            </Link>
          </div>
        </div>
      </>
    );
  }

  const localBody = pin.localBody || 'GCC';
  const portal = getPortalForIssue(pin.category, localBody);
  const portalLinks = getPortalLinks(portal, locale);
  const primaryPortalLink = portalLinks.find((l) => l.primary) || portalLinks[0];
  const checklistSteps = getPortalChecklistSteps(portal.id, pin.category, pin.ward, locale);

  const shareUrl = buildIssueShareUrl(pin);
  const waShareUrl = buildWhatsAppShareUrl({
    id: pin.id,
    title: pin.title,
    ward: pin.ward,
    area: pin.area,
    statusLabel: getStatusLabel(pin.status, locale),
    votes: pin.votes,
    lat: pin.lat,
    lng: pin.lng,
    portalName: portal.name[locale],
    portalUrl: primaryPortalLink.url,
    officialRef: pin.officialRef,
    shareUrl,
    locale
  });

  const gccWaUrl = buildGccWhatsAppHandoffUrl({
    name: myDetails.name,
    street: myDetails.street,
    ward: pin.ward,
    zone: pin.zone,
    area: pin.area,
    categoryLabel: locale === 'ta' ? CATEGORIES[pin.category].ta : CATEGORIES[pin.category].en,
    title: pin.title,
    description: pin.description,
    lat: pin.lat,
    lng: pin.lng,
    locale
  });

  const fullClipboard = formatIssueForClipboard({
    id: pin.id,
    category: CATEGORIES[pin.category].en,
    title: pin.title,
    area: pin.area,
    ward: pin.ward,
    zone: pin.zone,
    lat: pin.lat,
    lng: pin.lng,
    description: pin.description,
    date: pin.date
  });

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t(`${label} copied.`, `${label} நகலெடுக்கப்பட்டது.`));
    } catch {
      showToast(t('Could not copy automatically.', 'நகலெடுக்க முடியவில்லை.'));
    }
  };

  const handleSupport = async () => {
    setBusy(true);
    const res = await supportPin(pin.id);
    setBusy(false);
    if (!res.ok && res.error) showToast(res.error);
  };

  const handleConfirmFixed = async () => {
    setBusy(true);
    const res = await confirmFixed(pin.id);
    setBusy(false);
    if (!res.ok && res.error) showToast(res.error);
  };

  const handleAppeal = async () => {
    setBusy(true);
    const res = await appealPin(pin.id, 'Issue is still not fixed on site.');
    setBusy(false);
    if (!res.ok && res.error) showToast(res.error);
  };

  const FLAG_REASONS: Record<string, { en: string; ta: string }> = {
    duplicate: { en: 'Duplicate report', ta: 'நகல் புகார்' },
    spam: { en: 'Spam or unrelated content', ta: 'ஸ்பாம் அல்லது தொடர்பில்லாத பதிவு' },
    wrong_location: { en: 'Wrong location / outside ward', ta: 'தவறான இடம் / வார்டுக்கு வெளியே' },
    offensive: { en: 'Offensive photo or text', ta: 'தவறான புகைப்படம் அல்லது வாசகம்' }
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFlagFeedback(null);
    const baseLabel = FLAG_REASONS[flagReason]?.en || flagReason;
    const reasonText = flagNote.trim() ? `${baseLabel}: ${flagNote.trim()}` : baseLabel;
    const res = await flagPin(pin.id, reasonText);
    setBusy(false);
    if (res.ok) {
      setFlagFeedback(t('Thank you. Flagged for moderator review.', 'நன்றி. மதிப்பாய்விற்கு அனுப்பப்பட்டது.'));
      setFlagNote('');
      setFlagOpen(false);
    } else if (res.error) {
      setFlagFeedback(res.error);
    }
  };

  const photoUrl = pin.evidence?.[0]?.url;

  return (
    <>
      <BackButton to="/list" />

      <article className="cc-card p-5 md:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={pin.status} />
          <span className="tabular text-[16px] text-[var(--text-muted)]">
            {pin.id} · {pin.ward} · {pin.date}
          </span>
        </div>

        <div className="flex items-start gap-4">
          <div
            className="shrink-0"
            dangerouslySetInnerHTML={{
              __html: createPinSvg(pin, { size: 54, hideVoteBadge: true })
            }}
          />
          <div className="min-w-0 flex-1">
            <h1 className="m-0 text-[26px] md:text-[30px] font-bold leading-snug">
              {pin.title}
            </h1>
            <p className="m-0 text-[17px] text-[var(--text-muted)] mt-1">
              {locale === 'ta' ? CATEGORIES[pin.category].ta : CATEGORIES[pin.category].en} ·{' '}
              {pin.area}
            </p>
          </div>
        </div>

        {photoUrl ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border)] overflow-hidden bg-[var(--surface-soft)]">
            <img
              src={photoUrl}
              alt={pin.title}
              loading="lazy"
              decoding="async"
              className="w-full max-h-[420px] aspect-[16/10] object-cover block"
            />
          </div>
        ) : (
          <div className="cc-card-soft p-5 text-[17px] text-[var(--text-muted)]">
            {t('No photo attached to this report.', 'இந்தப் புகாருக்கு புகைப்படம் இணைக்கப்படவில்லை.')}
          </div>
        )}

        {pin.description ? (
          <p className="m-0 text-[18px] leading-relaxed">{pin.description}</p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]">
          {pin.reportedByMe ? (
            <span className="cc-status-badge cc-status-rejected justify-center min-h-[48px] text-[17px]">
              {t(`Your report · ${pin.votes} support`, `உங்கள் புகார் · ${pin.votes} ஆதரவு`)}
            </span>
          ) : (
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              disabled={busy}
              onClick={() => void handleSupport()}
            >
              <ThumbsUp size={20} strokeWidth={1.75} aria-hidden="true" />
              <span className="tabular">
                {t(`Support this pin (${pin.votes})`, `ஆதரவு அளிக்கவும் (${pin.votes})`)}
              </span>
            </button>
          )}

          <a
            href={waShareUrl}
            target="_blank"
            rel="noreferrer"
            className="cc-btn"
          >
            <Share2 size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Share to WhatsApp', 'வாட்ஸ்அப்பில் பகிர்')}</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            className="cc-btn"
            disabled={busy}
            onClick={() => void handleConfirmFixed()}
          >
            <Check size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Confirm fixed', 'சரிசெய்யப்பட்டது')}</span>
          </button>
          <button
            type="button"
            className="cc-btn"
            disabled={busy}
            onClick={() => void handleAppeal()}
          >
            <AlertTriangle size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Still not fixed', 'இன்னும் சரியாகவில்லை')}</span>
          </button>
          <button
            type="button"
            className="cc-btn cc-btn-danger"
            disabled={busy}
            aria-expanded={flagOpen}
            onClick={() => {
              setFlagOpen((v) => !v);
              setFlagFeedback(null);
            }}
          >
            <Flag size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Report abuse', 'தவறான புகார்')}</span>
          </button>
        </div>

        {flagFeedback ? (
          <p role="status" className="m-0 text-[16px] font-semibold text-[var(--primary)]">
            {flagFeedback}
          </p>
        ) : null}

        {flagOpen ? (
          <form
            onSubmit={(e) => void handleFlagSubmit(e)}
            className="cc-card-soft p-4 flex flex-col gap-3"
          >
            <strong className="text-[18px]">
              {t('Why are you reporting this pin?', 'இந்தப் புகாரை ஏன் அறிவிக்கிறீர்கள்?')}
            </strong>
            <div>
              <span className="block text-[16px] font-bold mb-1">
                {t('Reason', 'காரணம்')}
              </span>
              <Select
                value={flagReason}
                onValueChange={(val) => {
                  if (val) setFlagReason(String(val));
                }}
              >
                <SelectTrigger
                  aria-label={t('Report abuse reason', 'காரணம் தேர்வு')}
                  className="min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white text-[18px] text-[#1A1F24]"
                >
                  <SelectValue>
                    {locale === 'ta'
                      ? FLAG_REASONS[flagReason]?.ta
                      : FLAG_REASONS[flagReason]?.en}
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {Object.entries(FLAG_REASONS).map(([k, labels]) => (
                    <SelectItem key={k} value={k}>
                      {locale === 'ta' ? labels.ta : labels.en}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>
            <div>
              <label htmlFor="flag-note-input" className="block text-[16px] font-bold mb-1">
                {t('Optional note', 'கூடுதல் குறிப்பு (விருப்பம்)')}
              </label>
              <input
                id="flag-note-input"
                type="text"
                value={flagNote}
                onChange={(e) => setFlagNote(e.target.value)}
                maxLength={240}
                className="cc-input"
                placeholder={t('Short explanation for the moderator', 'மதிப்பாய்வாளருக்கான சுருக்கமான விளக்கம்')}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={busy}
                className="cc-btn cc-btn-danger"
              >
                <Flag size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Submit report', 'அறிவிப்பை அனுப்பு')}</span>
              </button>
              <button
                type="button"
                className="cc-btn"
                onClick={() => setFlagOpen(false)}
              >
                <span>{t('Cancel', 'ரத்து')}</span>
              </button>
            </div>
          </form>
        ) : null}
      </article>

      {/* File Officially Section */}
      <section className="cc-card p-5 md:p-6 flex flex-col gap-4">
        <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
          <ExternalLink size={22} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('File officially', 'அதிகாரப்பூர்வமாக புகார் அளி')}</span>
        </h2>

        <p className="m-0 text-[17px] text-[var(--text-muted)]">
          {t(
            'Save your official ticket number here once filed on the government portal.',
            'அரசு இணையத்தில் பதிவு செய்த பின் கிடைக்கும் புகார் எண்ணை இங்கு சேமிக்கவும்.'
          )}
        </p>

        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            saveOfficialRef(pin.id, refInput);
          }}
        >
          <label htmlFor="official-ref-input" className="sr-only">
            {t('Official Ref #', 'அதிகாரப்பூர்வ எண்')}
          </label>
          <input
            id="official-ref-input"
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            className="cc-input flex-1 min-w-[220px]"
            placeholder={t('Official Ref # (e.g. GCC-12345)', 'அதிகாரப்பூர்வ எண்')}
          />
          <button type="submit" className="cc-btn cc-btn-primary">
            <span>{t('Save Ref #', 'எண்ணைச் சேமி')}</span>
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={primaryPortalLink.url}
            target="_blank"
            rel="noreferrer"
            className="cc-btn cc-btn-primary"
          >
            <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{portal.name[locale]}</span>
          </a>
          <a
            href={gccWaUrl}
            target="_blank"
            rel="noreferrer"
            className="cc-btn"
          >
            <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('GCC WhatsApp (94450 61913)', 'GCC வாட்ஸ்அப் (94450 61913)')}</span>
          </a>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="cc-btn text-[16px]"
            onClick={() =>
              void copyText(
                `${pin.ward} · ${pin.area} (${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)})`,
                t('Street + GPS', 'தெரு + GPS')
              )
            }
          >
            <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Copy street + GPS', 'தெரு + GPS நகல்')}</span>
          </button>
          <button
            type="button"
            className="cc-btn text-[16px]"
            onClick={() => void copyText(fullClipboard, t('Full details', 'முழு விவரம்'))}
          >
            <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Copy full details', 'முழு விவரம் நகல்')}</span>
          </button>
          <button
            type="button"
            className="cc-btn text-[16px]"
            onClick={() => void copyText(shareUrl, t('Share link', 'பகிர் இணைப்பு'))}
          >
            <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Copy share link', 'இணைப்பை நகலெடு')}</span>
          </button>
        </div>

        <div className="cc-card-soft p-4 flex flex-col gap-1.5">
          <strong className="text-[17px]">
            {t('3-step filing checklist', '3-படி புகார் வழிமுறை')}
          </strong>
          <ol className="m-0 pl-5 flex flex-col gap-1 text-[17px]">
            {checklistSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
