import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Share2,
  Ticket
} from 'lucide-react';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { usePinOor } from '@/lib/PinOorContext';
import {
  ALL_OFFICIAL_PORTALS,
  buildComplaintPacket,
  buildGccWhatsAppDeepLink,
  buildSafePinShareUrl,
  downloadPhotoForUpload,
  formatOfficialPortalLabel,
  getPortalUrlForLocale,
  getRecommendedPortals,
  normalizeOfficialRef,
  shareComplaintWithPhoto
} from '@/lib/portalHandoff';
import type { Complaint, OfficialPortalKey } from '@/types/domain';

interface PortalHandoffSheetProps {
  pin: Complaint;
  canEditRef?: boolean;
  compact?: boolean;
}

export function PortalHandoffSheet({
  pin,
  canEditRef = false,
  compact = false
}: PortalHandoffSheetProps) {
  const { t, locale, myDetails, saveOfficialRef, showToast } = usePinOor();

  const { recommended, others } = getRecommendedPortals(pin.category);
  const existingRef = normalizeOfficialRef(pin.officialRef);

  const [portalSelection, setPortalSelection] = useState<OfficialPortalKey>(
    existingRef?.portal || recommended[0]?.id || 'gcc_pgr'
  );
  const [refInput, setRefInput] = useState(existingRef?.referenceId || '');
  const [savingRef, setSavingRef] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showAllPortals, setShowAllPortals] = useState(false);

  useEffect(() => {
    const next = normalizeOfficialRef(pin.officialRef);
    setRefInput(next?.referenceId || '');
    if (next?.portal) setPortalSelection(next.portal);
  }, [pin.id, pin.officialRef]);

  const shareUrl = buildSafePinShareUrl(pin);
  const packet = buildComplaintPacket(pin, {
    reporterName: myDetails.name,
    street: myDetails.street,
    shareUrl
  });
  const waUrl = buildGccWhatsAppDeepLink(packet);
  const photoUrl = pin.evidence?.[0]?.url;

  const handleCopyAndOpen = async (portalId: OfficialPortalKey) => {
    const portal = ALL_OFFICIAL_PORTALS.find((p) => p.id === portalId) || recommended[0];
    try {
      await navigator.clipboard.writeText(packet);
      showToast(
        t(
          `Details copied. Paste them into ${portal.nameEn}.`,
          `விவரங்கள் நகலெடுக்கப்பட்டன. ${portal.nameTa} தளத்தில் ஒட்டவும்.`
        )
      );
    } catch {
      showToast(t('Opening portal — copy details manually if needed.', 'தளம் திறக்கப்படுகிறது.'));
    }
    const targetUrl = getPortalUrlForLocale(portal, locale);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    setSharing(true);
    try {
      const outcome = await shareComplaintWithPhoto(pin, packet);
      if (outcome === 'copied') {
        showToast(
          t(
            'Complaint details copied — paste into WhatsApp, Namma Chennai, or Email.',
            'புகார் விவரம் நகலெடுக்கப்பட்டது — வாட்ஸ்அப் அல்லது செயலியில் ஒட்டவும்.'
          )
        );
      } else if (outcome === 'shared_with_photo') {
        showToast(t('Shared complaint with photo.', 'புகைப்படத்துடன் புகார் பகிரப்பட்டது.'));
      }
    } finally {
      setSharing(false);
    }
  };

  const handleDownloadPhoto = async () => {
    if (!photoUrl) return;
    setDownloading(true);
    const ok = await downloadPhotoForUpload(photoUrl, pin.id);
    setDownloading(false);
    if (ok) {
      showToast(t('Photo saved for portal upload.', 'தளத்தில் பதிவேற்ற புகைப்படம் சேமிக்கப்பட்டது.'));
    } else {
      showToast(t('Could not download photo automatically.', 'புகைப்படத்தை பதிவிறக்க முடியவில்லை.'));
    }
  };

  const handleSaveRef = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = refInput.trim();
    if (trimmed.length < 3) {
      showToast(t('Enter a valid ticket number (at least 3 characters).', 'சரியான புகார் எண்ணை உள்ளிடவும்.'));
      return;
    }
    setSavingRef(true);
    const res = await saveOfficialRef(pin.id, {
      portal: portalSelection,
      referenceId: trimmed,
      filedAt: new Date().toISOString()
    });
    setSavingRef(false);
    if (!res.ok && res.error) {
      showToast(res.error);
    }
  };

  return (
    <section className="cc-card p-5 md:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[22px] font-bold flex items-center gap-2 text-[var(--text)]">
            <ExternalLink size={22} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {t('Official Portal Handoff', 'அதிகாரப்பூர்வ தளத்தில் புகார் அளி')}
            </span>
          </h2>
          <p className="m-0 text-[16px] text-[var(--text-muted)]">
            {t(
              'Government portals require OTP/CAPTCHA. Use 1 tap below to send your pre-filled report with zero re-typing.',
              'அரசு தளங்களில் OTP/CAPTCHA தேவை. மீண்டும் தட்டச்சு செய்யாமல் கீழே ஒரு தட்டில் அனுப்பவும்.'
            )}
          </p>
        </div>

        {existingRef ? (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] border border-[var(--status-confirm-border)] bg-[var(--status-confirm-soft)] text-[var(--status-confirm-text)]">
            <Ticket size={18} strokeWidth={1.75} aria-hidden="true" />
            <span className="text-[15px] font-bold">
              {t('Official Ticket Filed:', 'அரசு புகார் எண்:')}{' '}
              {formatOfficialPortalLabel(existingRef.portal, locale)} ·{' '}
              <span className="tabular">{existingRef.referenceId}</span>
            </span>
            <button
              type="button"
              aria-label={t('Copy ticket number', 'புகார் எண்ணை நகலெடு')}
              onClick={() => {
                void navigator.clipboard.writeText(existingRef.referenceId);
                showToast(t('Ticket number copied.', 'புகார் எண் நகலெடுக்கப்பட்டது.'));
              }}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[6px] border border-[var(--status-confirm-border)] bg-white text-[var(--status-confirm-text)] cursor-pointer"
            >
              <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      {/* 1-Tap Direct Handoff Actions */}
      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-2.5`}>
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="cc-btn cc-btn-primary text-[16px]"
        >
          <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('GCC WhatsApp (94450 61913)', 'GCC வாட்ஸ்அப்')}</span>
        </a>

        <button
          type="button"
          className="cc-btn cc-btn-amber text-[16px]"
          onClick={() => void handleCopyAndOpen(recommended[0].id)}
        >
          <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>
            {t(
              `Copy & Open ${recommended[0].nameEn}`,
              `நகலெடுத்து திற (${recommended[0].nameTa})`
            )}
          </span>
        </button>

        <button
          type="button"
          className="cc-btn text-[16px]"
          disabled={sharing}
          onClick={() => void handleNativeShare()}
        >
          <Share2 size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>
            {sharing
              ? t('Preparing...', 'தயாராகிறது...')
              : t('Share with Photo', 'புகைப்படத்துடன் பகிர்')}
          </span>
        </button>

        {photoUrl ? (
          <button
            type="button"
            className="cc-btn text-[16px]"
            disabled={downloading}
            onClick={() => void handleDownloadPhoto()}
          >
            <Download size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {downloading
                ? t('Saving...', 'சேமிக்கிறது...')
                : t('Save Photo for Upload', 'படத்தை சேமி')}
            </span>
          </button>
        ) : (
          <button
            type="button"
            className="cc-btn text-[16px]"
            onClick={() => {
              void navigator.clipboard.writeText(packet);
              showToast(t('Complaint packet copied.', 'புகார் விவரம் நகலெடுக்கப்பட்டது.'));
            }}
          >
            <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Copy Complaint Packet', 'புகார் விவரம் நகல்')}</span>
          </button>
        )}
      </div>

      {/* Smart Authority Routing */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-[16px] text-[var(--text)]">
            {t('Recommended official portals for this category', 'இந்த வகைக்கான பரிந்துரைக்கப்பட்ட அரசு தளங்கள்')}
          </strong>
          {others.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowAllPortals((v) => !v)}
              className="text-[15px] font-bold text-[var(--primary)] bg-transparent border-0 cursor-pointer underline p-1 min-h-[44px]"
            >
              {showAllPortals
                ? t('Hide other portals', 'பிற தளங்களை மறை')
                : t(`Show all portals (${ALL_OFFICIAL_PORTALS.length})`, `அனைத்து தளங்களும் (${ALL_OFFICIAL_PORTALS.length})`)}
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {(showAllPortals ? [...recommended, ...others] : recommended).map((portal) => {
            const isRec = recommended.some((r) => r.id === portal.id);
            return (
              <div
                key={portal.id}
                className={`p-3.5 rounded-[10px] border flex flex-col gap-2 ${
                  isRec
                    ? 'bg-[var(--primary-soft)] border-[var(--primary-border)]'
                    : 'bg-[var(--surface-soft)] border-[var(--border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <strong className="text-[17px] text-[var(--text)] block">
                      {locale === 'ta' ? portal.nameTa : portal.nameEn}
                      {portal.helpline ? (
                        <span className="ml-2 text-[14px] font-semibold text-[var(--primary)] tabular">
                          {portal.helpline}
                        </span>
                      ) : null}
                    </strong>
                    <span className="text-[14px] text-[var(--text-muted)]">
                      {locale === 'ta' ? portal.hintTa : portal.hintEn}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyAndOpen(portal.id)}
                  className="cc-btn text-[15px] min-h-[44px] self-start"
                >
                  <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('Copy & Open', 'நகலெடுத்து திற')}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Docket / Reference Number Recorder */}
      {canEditRef ? (
        <form
          onSubmit={(e) => void handleSaveRef(e)}
          className="cc-card-soft p-4 flex flex-col gap-3"
        >
          <strong className="text-[17px] text-[var(--text)]">
            {t(
              'Already filed on an official portal? Record your ticket number',
              'அரசு தளத்தில் புகார் அளித்துவிட்டீர்களா? புகார் எண்ணை சேமிக்கவும்'
            )}
          </strong>
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr_auto] gap-2.5 items-center">
            <Select
              value={portalSelection}
              onValueChange={(val) => {
                if (val) setPortalSelection(val as OfficialPortalKey);
              }}
            >
              <SelectTrigger
                aria-label={t('Select official portal', 'அரசு தளம் தேர்வு')}
                className="min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white text-[17px] text-[#1A1F24]"
              >
                <SelectValue>
                  {formatOfficialPortalLabel(portalSelection, locale)}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {ALL_OFFICIAL_PORTALS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {locale === 'ta' ? p.nameTa : p.nameEn}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>

            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              className="cc-input"
              maxLength={40}
              aria-label={t('Official ticket or docket number', 'அதிகாரப்பூர்வ புகார் எண்')}
              placeholder={t('Ticket / Docket # (e.g. GCC-2026-4812)', 'புகார் எண் (எ.கா. GCC-2026-4812)')}
            />

            <button
              type="submit"
              disabled={savingRef}
              className="cc-btn cc-btn-primary"
            >
              <Check size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{savingRef ? t('Saving...', 'சேமிக்கிறது...') : t('Save Ticket', 'சேமி')}</span>
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
