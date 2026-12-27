import { useState, type FormEvent } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { AlertTriangle, Check, Clock, Link2, MapPin, Save, Share2, ShieldAlert, Vote } from 'lucide-react';
import { motion } from 'motion/react';
import type { Complaint, Locale, ThemeMode } from '@/types/domain';
import type { Messages } from '@/i18n/messages';
import { CATEGORIES, createLegendRingSvg, createPinSvg, getStatusLabel } from '@/lib/pins';
import { isOwnComplaint, loadReporterProfile } from '@/lib/complaintService';
import { buildIssueShareUrl } from '@/lib/shareLink';
import {
  buildWhatsAppShareUrl,
  getNonEmergencyPortal,
  getPortalLinks
} from '@/data/officialPortals';
import { FileOfficiallyCard } from '@/components/shell/FileOfficiallyCard';
import { SamplePhotoFrame } from '@/components/detail/SamplePhotoFrame';
import { VoteCount } from '@/components/detail/VoteCount';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldLabel } from '@/components/ui/field';

interface ComplaintDetailProps {
  issue: Complaint;
  isUpvoted: boolean;
  theme: ThemeMode;
  locale: Locale;
  t: Messages;
  onToggleUpvote: (id: string) => void;
  onConfirmFixed: (id: string) => void;
  onSubmitAppeal: (id: string, reason: string) => void;
  onUpdateOfficialRef?: (id: string, ref: string) => void;
  onOpenPinGuide?: () => void;
  isSharedPreview?: boolean;
  onSaveShared?: () => void;
}

export function ComplaintDetail({
  issue,
  isUpvoted,
  theme,
  locale,
  t,
  onToggleUpvote,
  onConfirmFixed,
  onSubmitAppeal,
  onUpdateOfficialRef,
  onOpenPinGuide,
  isSharedPreview = false,
  onSaveShared
}: ComplaintDetailProps) {
  const [appealOpen, setAppealOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const [timelineRef] = useAutoAnimate<HTMLOListElement>({ duration: 150 });
  const [appealSectionRef] = useAutoAnimate<HTMLDivElement>({ duration: 150 });

  const isDark = theme === 'dark';
  const isOwn = isOwnComplaint(issue);
  const reporterProfile = loadReporterProfile();
  const statusLabel = getStatusLabel(issue.status, locale);
  const cat = CATEGORIES[issue.category];
  const catLabel = locale === 'ta' ? cat.ta : cat.en;
  const title = locale === 'ta' && issue.titleTa ? issue.titleTa : issue.title;
  const ageText = issue.ageDays === 0 ? t.today : `${issue.ageDays}${t.daysAgo}`;

  const canVerify = issue.status === 'awaiting_confirmation';
  const officialPortal = getNonEmergencyPortal(issue.category, issue.localBody ?? 'GCC');
  const officialPrimaryUrl = getPortalLinks(officialPortal, locale)[0]?.url ?? '';
  const shareUrl = buildIssueShareUrl(issue);
  const whatsappShareUrl = buildWhatsAppShareUrl({
    id: issue.id,
    title,
    ward: issue.ward,
    area: issue.area,
    statusLabel,
    votes: issue.votes,
    lat: issue.lat,
    lng: issue.lng,
    portalName: officialPortal.name[locale],
    portalUrl: officialPrimaryUrl,
    officialRef: issue.officialRef,
    shareUrl,
    locale
  });

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard blocked on restricted origins
    }
  };

  const sizeStepText =
    issue.votes >= 100
      ? locale === 'ta'
        ? `99+ உச்சம் · ${issue.votes} ஆதரவுகள்`
        : `99+ cap · ${issue.votes} upvotes · Large pin`
      : issue.votes >= 25
        ? locale === 'ta'
          ? `${issue.votes} வாக்குகள் · பெரிய பின்`
          : `${issue.votes} votes · Large pin`
        : issue.votes >= 10
          ? locale === 'ta'
            ? `${issue.votes} வாக்குகள் · நடுத்தரம் · ${25 - issue.votes} இல் பெரிதாகும்`
            : `${issue.votes} votes · Medium pin · ${25 - issue.votes} to Large`
          : locale === 'ta'
            ? `${issue.votes} வாக்குகள் · சாதாரணம் · ${10 - issue.votes} இல் நடுத்தரமாகும்`
            : `${issue.votes} votes · Standard pin · ${10 - issue.votes} to Medium`;

  const handleAppealSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setErrorMsg(t.appealRequiredError);
      return;
    }
    setErrorMsg('');
    onSubmitAppeal(issue.id, reason);
    setReason('');
    setAppealOpen(false);
  };

  return (
    <article className="flex flex-col" data-detail-id={issue.id}>
      {/* Section 1: Quiet single-row pin explainer (subtle alternating band) */}
      <div
        className="px-5 py-3.5 border-b flex items-center gap-3.5"
        style={{ background: 'var(--band-alt)', borderColor: 'var(--divider-strong)' }}
      >
        <span
          className="shrink-0 w-9 h-9 inline-flex items-center justify-center"
          style={{ transform: 'scale(0.86)' }}
          dangerouslySetInnerHTML={{
            __html: createPinSvg(issue, { dark: isDark, selected: false })
          }}
        />
        <div className="min-w-0 flex-1 flex flex-col gap-0.5 text-[13px]">
          <span className="text-foreground font-semibold leading-snug">
            {statusLabel} · {catLabel}
          </span>
          <span className="text-muted-foreground tabular leading-snug">{sizeStepText}</span>
        </div>
        {onOpenPinGuide ? (
          <button
            type="button"
            onClick={onOpenPinGuide}
            className="shrink-0 text-[13px] font-semibold underline underline-offset-2 border-0 bg-transparent cursor-pointer p-0"
            style={{ color: 'var(--accent-text)' }}
          >
            {locale === 'ta' ? 'வழிகாட்டி' : 'Full pin guide'}
          </button>
        ) : null}
      </div>

      {/* Section 2: Title, Metadata & Prominent Community Upvote */}
      <div
        className="px-5 py-5 border-b flex flex-col gap-3"
        style={{ background: 'var(--surface)', borderColor: 'var(--divider-strong)' }}
      >
        <div className="flex items-center gap-2 flex-wrap text-[13px] text-muted-foreground">
          <span className="font-semibold text-foreground">{catLabel}</span>
          <span>·</span>
          <span>
            {issue.ward} · {issue.area}
          </span>
          <span>·</span>
          <span className="tabular">{ageText}</span>
        </div>

        <h2 className="text-[20px] font-bold leading-snug m-0 text-foreground">{title}</h2>

        {locale === 'ta' && issue.titleTa && issue.translationSample ? (
          <span className="text-[12px] font-medium" style={{ color: 'var(--accent-text)' }}>
            {t.sampleTranslation}
          </span>
        ) : null}

        {issue.safetyHazard || issue.overdue || issue.locationUnverified ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] font-semibold">
            {issue.safetyHazard ? (
              <span className="inline-flex items-center gap-1" style={{ color: 'var(--status-red)' }}>
                <ShieldAlert size={14} strokeWidth={1.75} aria-hidden="true" />
                {t.hazardBadge}
              </span>
            ) : null}
            {issue.overdue ? (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md"
                style={{
                  background: 'var(--status-yellow-bg)',
                  color: 'var(--status-yellow-fg)'
                }}
              >
                <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
                {t.overdueBadge}
              </span>
            ) : null}
            {issue.locationUnverified ? (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
                {t.locationUnverified}
              </span>
            ) : null}
          </div>
        ) : null}

        <p className="text-[15px] leading-relaxed m-0 text-foreground/90">{issue.description}</p>

        {isSharedPreview ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] py-1">
            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: 'var(--accent-text)' }}>
              <Share2 size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>{locale === 'ta' ? 'அண்டை வீட்டார் பகிர்ந்த புகார்' : 'Shared by a neighbour'}</span>
            </span>
            {onSaveShared ? (
              <Button
                type="button"
                variant="outline"
                onClick={onSaveShared}
                className="min-h-[34px] h-[34px] px-3 text-[13px] font-semibold gap-1.5"
              >
                <Save size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{locale === 'ta' ? 'என் சாதனத்தில் சேமி' : 'Save to my device'}</span>
              </Button>
            ) : null}
          </div>
        ) : null}

        {issue.isLocalSubmission ? (
          <p className="m-0 text-[13px] text-muted-foreground leading-snug">
            {locale === 'ta'
              ? "சமூக முன்னோட்டத்தில் இந்தச் சாதனத்தில் மட்டும் சேமிக்கப்பட்டது — நேரடியாகப் புகாரளிக்க 'அதிகாரப்பூர்வமாக புகார் அளிக்க' பகுதியைப் பயன்படுத்தவும்."
              : "Saved on this device during community preview — use 'File officially' to submit directly to the agency."}
          </p>
        ) : null}

        {/* Action Row: Self-report muted badge OR prominent Upvote + Share + Verification */}
        <div className="flex flex-wrap items-center gap-2 pt-1.5">
          {isOwn ? (
            <span
              className="inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-xl border border-border bg-secondary/70 text-[14px] font-semibold text-muted-foreground select-none"
              aria-label={
                locale === 'ta'
                  ? `உங்கள் புகார் · ${issue.votes}`
                  : `Your report · ${issue.votes}`
              }
            >
              <Check size={16} strokeWidth={1.75} className="shrink-0 opacity-80" aria-hidden="true" />
              <span className="optical-label tabular">
                {locale === 'ta' ? `உங்கள் புகார் · ${issue.votes}` : `Your report · ${issue.votes}`}
              </span>
            </span>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onToggleUpvote(issue.id)}
              aria-pressed={isUpvoted}
              className="vote-btn inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-xl border text-[14px] font-bold cursor-pointer transition-colors duration-150"
            >
              <Vote
                size={18}
                strokeWidth={1.75}
                className="shrink-0"
                aria-hidden="true"
              />
              <span className="optical-label">{isUpvoted ? t.upvoted : t.vote}</span>
              <span className="h-4 w-px bg-current opacity-25" aria-hidden="true" />
              <VoteCount value={issue.votes} />
            </motion.button>
          )}

          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-[42px] px-3.5 rounded-xl border border-border bg-secondary/70 hover:bg-secondary text-[14px] font-semibold text-foreground no-underline transition-colors duration-150 active:scale-[0.98]"
          >
            <Share2 size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            <span className="optical-label">
              {locale === 'ta' ? 'வாட்ஸ்அப் பகிர்' : 'Share to WhatsApp'}
            </span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopyShareLink()}
            className="inline-flex items-center justify-center gap-1.5 h-[42px] px-3 rounded-xl border border-border bg-transparent hover:bg-secondary/70 text-[13px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150 active:scale-[0.98]"
          >
            {copiedLink ? (
              <Check size={15} strokeWidth={1.75} style={{ color: 'var(--status-green)' }} aria-hidden="true" />
            ) : (
              <Link2 size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span
              className="optical-label"
              style={copiedLink ? { color: 'var(--status-green)' } : undefined}
            >
              {copiedLink
                ? locale === 'ta'
                  ? 'நகலெடுக்கப்பட்டது'
                  : 'Link copied'
                : locale === 'ta'
                  ? 'இணைப்பு நகலெடு'
                  : 'Copy share link'}
            </span>
          </button>

          {canVerify ? (
            <>
              <Button
                type="button"
                onClick={() => onConfirmFixed(issue.id)}
                className="min-h-[42px] px-3.5 font-semibold text-[14px] active:scale-[0.98]"
                style={{
                  background: '#15803D',
                  color: '#FFFFFF',
                  borderColor: '#15803D'
                }}
              >
                <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.confirmFixed}</span>
              </Button>
              <button
                type="button"
                onClick={() => {
                  setAppealOpen((prev) => !prev);
                  setErrorMsg('');
                }}
                aria-expanded={appealOpen}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-lg border text-[14px] font-semibold cursor-pointer transition-colors duration-150 border-red-500/45 text-red-600 dark:text-red-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/15 dark:hover:text-red-300 bg-transparent"
              >
                <AlertTriangle size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.notFixed}</span>
              </button>
            </>
          ) : null}
        </div>

        {/* Inline appeal form */}
        <div ref={appealSectionRef}>
          {appealOpen ? (
            <form
              onSubmit={handleAppealSubmit}
              className="flex flex-col gap-3 pt-4 mt-2 border-t"
              style={{ borderColor: 'var(--divider-strong)' }}
              noValidate
            >
              <Field>
                <FieldLabel htmlFor={`appeal-${issue.id}`}>{t.appealReasonLabel}</FieldLabel>
                <Textarea
                  id={`appeal-${issue.id}`}
                  rows={3}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={t.appealReasonPlaceholder}
                  aria-invalid={Boolean(errorMsg) || undefined}
                  className="text-[15px]"
                />
              </Field>
              {errorMsg ? (
                <p role="alert" className="text-[13px] font-semibold m-0" style={{ color: 'var(--status-red)' }}>
                  {errorMsg}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  variant="destructive"
                  className="min-h-[42px] px-4 font-semibold text-[14px] active:scale-[0.98]"
                >
                  {t.submitAppeal}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setAppealOpen(false);
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center justify-center min-h-[42px] px-3.5 rounded-lg border border-transparent text-[14px] font-semibold text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400 cursor-pointer bg-transparent transition-colors"
                >
                  {t.cancel}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      {/* Section 3: Editorial File officially block (alternating band) */}
      <div
        className="px-5 py-5 border-b"
        style={{ background: 'var(--band-alt)', borderColor: 'var(--divider-strong)' }}
      >
        <FileOfficiallyCard
          editorial
          category={issue.category}
          localBody={issue.localBody ?? 'GCC'}
          safetyHazard={issue.safetyHazard}
          issueId={issue.id}
          title={title}
          area={issue.area}
          ward={issue.ward}
          zone={issue.zone}
          lat={issue.lat}
          lng={issue.lng}
          description={issue.description}
          date={issue.date}
          locale={locale}
          reporterName={reporterProfile.name}
          reporterStreet={reporterProfile.street}
          photoDataUrl={issue.evidence?.[0]?.url}
          officialRef={issue.officialRef}
          onSaveOfficialRef={
            !isSharedPreview && onUpdateOfficialRef
              ? (ref) => onUpdateOfficialRef(issue.id, ref)
              : undefined
          }
        />
      </div>

      {/* Section 4: Key Facts */}
      <div
        className="px-5 py-5 border-b"
        style={{ background: 'var(--surface)', borderColor: 'var(--divider-strong)' }}
      >
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 m-0 text-[14px]">
          <div>
            <dt className="text-muted-foreground text-[12px]">{t.wardLabel}</dt>
            <dd className="m-0 font-semibold text-foreground">
              {issue.ward} · {issue.area}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-[12px]">{t.zoneLabel}</dt>
            <dd className="m-0 font-semibold text-foreground">{issue.zone}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-[12px]">{t.departmentLabel}</dt>
            <dd className="m-0 font-semibold text-foreground">{issue.department}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-[12px]">{t.reportedLabel}</dt>
            <dd className="m-0 font-semibold tabular text-foreground">
              {issue.date}
            </dd>
          </div>
        </dl>
      </div>

      {/* Section 5: Understated Evidence Photos (alternating band) */}
      <section
        className="px-5 py-5 border-b flex flex-col gap-3"
        style={{ background: 'var(--band-alt)', borderColor: 'var(--divider-strong)' }}
      >
        <h3 className="text-[15px] font-bold m-0 text-foreground">{t.photosTitle}</h3>
        {issue.photoMode === 'before_after' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SamplePhotoFrame
              mode="before"
              issue={issue}
              locale={locale}
              beforeLabel={t.beforeLabel}
              afterLabel={t.afterLabel}
              noPhotoLabel={t.noPhotoLabel}
            />
            <SamplePhotoFrame
              mode="after"
              issue={issue}
              locale={locale}
              beforeLabel={t.beforeLabel}
              afterLabel={t.afterLabel}
              noPhotoLabel={t.noPhotoLabel}
            />
          </div>
        ) : (
          <SamplePhotoFrame
            mode={issue.photoMode}
            issue={issue}
            locale={locale}
            beforeLabel={t.beforeLabel}
            afterLabel={t.afterLabel}
            noPhotoLabel={t.noPhotoLabel}
          />
        )}
      </section>

      {/* Section 6: Append-only Timeline */}
      <section
        className="px-5 py-5 flex flex-col gap-3"
        style={{ background: 'var(--surface)' }}
      >
        <h3 className="text-[15px] font-bold m-0 text-foreground">{t.timelineTitle}</h3>
        <ol ref={timelineRef} className="list-none m-0 p-0 flex flex-col gap-3">
          {issue.events.map((ev, idx) => (
            <li key={`${issue.id}-ev-${idx}-${ev.status}`} className="flex gap-2.5 text-[14px]">
              <span
                className="pt-1 shrink-0"
                dangerouslySetInnerHTML={{ __html: createLegendRingSvg(ev.status, isDark) }}
              />
              <div className="min-w-0 flex-1 pl-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <strong className="text-foreground">{getStatusLabel(ev.status, locale)}</strong>
                  <span className="tabular text-[12px] text-muted-foreground">{ev.date}</span>
                </div>
                <p className="m-0 mt-0.5 text-muted-foreground leading-snug">{ev.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
