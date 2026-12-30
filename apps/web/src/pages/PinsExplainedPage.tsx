import { ExternalLink, Phone } from 'lucide-react';
import { BackButton } from '@/components/shell/AppShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { usePinOor } from '@/lib/PinOorContext';
import {
  CATEGORIES,
  CATEGORY_MEANINGS,
  STATUS_META,
  createClusterSvg,
  createPinSvg
} from '@/lib/pins';
import { getPortalForIssue, getPortalLinks } from '@/data/officialPortals';
import type { CategoryKey, StatusKey } from '@/types/domain';

const ALL_CATS = Object.keys(CATEGORIES) as CategoryKey[];
const ALL_STATUSES = Object.keys(STATUS_META) as StatusKey[];

const STATUS_DETAILS: Record<
  StatusKey,
  { meaningEn: string; meaningTa: string; nextEn: string; nextTa: string }
> = {
  open: {
    meaningEn: 'Newly reported and waiting for action.',
    meaningTa: 'புதிதாக பதிவு செய்யப்பட்டது; நடவடிக்கைக்கு காத்திருக்கிறது.',
    nextEn: 'Support this pin if you also see it, or file officially with the agency.',
    nextTa: 'நீங்களும் பார்த்திருந்தால் ஆதரவு அளிக்கவும் அல்லது அரசு தளத்தில் புகார் செய்யவும்.'
  },
  in_progress: {
    meaningEn: 'Assigned and repair work has started.',
    meaningTa: 'பணி ஒதுக்கப்பட்டு வேலை நடைபெறுகிறது.',
    nextEn: 'Check back after a few days or share your official ticket number.',
    nextTa: 'சில நாட்களுக்குப் பின் நிலையை சரிபார்க்கவும்.'
  },
  awaiting_confirmation: {
    meaningEn: 'Fix reported — please inspect the spot on the street.',
    meaningTa: 'சரிசெய்யப்பட்டதாக தகவல்; நேரில் சரிபார்க்கவும்.',
    nextEn: 'Tap "Confirm fixed" if resolved, or "Still not fixed" if the issue remains.',
    nextTa: 'சரியாகிவிட்டால் "சரிசெய்யப்பட்டது", இல்லையெனில் "இன்னும் சரியாகவில்லை" என அழுத்தவும்.'
  },
  confirmed: {
    meaningEn: 'Residents confirmed the issue is fixed. Stays on the map for 30 days, then moves to the List archive.',
    meaningTa: 'சரிசெய்யப்பட்டது உறுதிசெய்யப்பட்டது. 30 நாட்களுக்குப் பின் காப்பகத்திற்கு செல்லும்.',
    nextEn: 'If the problem returns later, report it again or ask a moderator to reopen.',
    nextTa: 'மீண்டும் ஏற்பட்டால் புதிய புகார் பதிவு செய்யவும்.'
  },
  under_appeal: {
    meaningEn: 'A resident marked the issue as still not fixed.',
    meaningTa: 'இன்னும் சரிசெய்யப்படவில்லை என தெரிவிக்கப்பட்டது.',
    nextEn: 'A moderator will review the appeal and decide whether to reopen it.',
    nextTa: 'மதிப்பாய்வாளர் இதைச் சரிபார்த்து மீண்டும் திறப்பார்.'
  },
  reopened: {
    meaningEn: 'Reopened after an appeal or recurring street problem.',
    meaningTa: 'மேல்முறையீடு அல்லது மீண்டும் ஏற்பட்டதால் திறக்கப்பட்டது.',
    nextEn: 'Support this pin to keep it visible for neighbours and ward escalation.',
    nextTa: 'அருகிலுள்ளவர்களுக்குத் தெரிய ஆதரவு அளிக்கவும்.'
  },
  rejected: {
    meaningEn: 'Duplicate or invalid report (hidden from the map by default).',
    meaningTa: 'நகல் அல்லது செல்லாத புகார் (வரைபடத்தில் மறைக்கப்பட்டுள்ளது).',
    nextEn: 'View the List page with status filter if you need to check rejected items.',
    nextTa: 'தேவைப்பட்டால் பட்டியல் பக்கத்தில் நிலை வடிகட்டி மூலம் பார்க்கலாம்.'
  }
};

export default function PinsExplainedPage() {
  const { t, locale } = usePinOor();

  return (
    <>
      <BackButton to="/map" />

      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[28px] md:text-[32px] font-bold">
          {t('Pins explained', 'பின்கள் விளக்கம்')}
        </h1>
        <p className="m-0 text-[18px] text-[var(--text-muted)] max-w-[780px]">
          {t(
            'Every pin shows a shape, an icon, and plain words — never colour alone. This page uses the exact same pin graphics and verified agency links as the map.',
            'ஒவ்வொரு பின்னும் வடிவம், படம் மற்றும் எழுத்துடன் காட்டப்படுகிறது — நிறம் மட்டும் அல்ல.'
          )}
        </p>
      </div>

      {/* Grouped Cluster vs Single Pin */}
      <section className="cc-card p-5 flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold">
          {t('Single pins vs grouped pins', 'தனி பின் மற்றும் குழு பின்')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="cc-card-soft p-4 flex items-center gap-4">
            <div
              className="shrink-0"
              dangerouslySetInnerHTML={{
                __html: createPinSvg({ category: 'pothole', status: 'open', votes: 14 }, { size: 52 })
              }}
            />
            <div className="flex flex-col gap-0.5">
              <strong className="text-[18px]">
                {t('Round pin + support badge', 'வட்ட பின் + ஆதரவு எண்')}
              </strong>
              <span className="text-[16px] text-[var(--text-muted)]">
                {t(
                  'One street problem. The small dark badge shows how many residents support it (capped at 99+). Bigger pins mean 10+ or 25+ supporters.',
                  'ஒரு தெருப் பிரச்சினை. சிறிய எண் எத்தனை பேர் ஆதரவு அளிக்கின்றனர் என்பதைக் காட்டும் (99+ வரை).'
                )}
              </span>
            </div>
          </div>

          <div className="cc-card-soft p-4 flex items-center gap-4">
            <div
              className="shrink-0"
              dangerouslySetInnerHTML={{ __html: createClusterSvg(4) }}
            />
            <div className="flex flex-col gap-0.5">
              <strong className="text-[18px]">
                {t('Octagonal GRP group', 'எண்கோண GRP குழு')}
              </strong>
              <span className="text-[16px] text-[var(--text-muted)]">
                {t(
                  '4 separate issues located close together. Tap it on the map to zoom in — the number is issues, not votes.',
                  'அருகருகே உள்ள 4 புகார்கள். வரைபடத்தில் தட்டி பெரிதாக்கவும் — இது புகார்களின் எண்ணிக்கை.'
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* All 8 Issue Types */}
      <section className="cc-card p-5 flex flex-col gap-4">
        <h2 className="m-0 text-[22px] font-bold">
          {t('All 8 issue types', 'அனைத்து 8 புகார் வகைகள்')}
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[17px]">
            <thead>
              <tr className="bg-[var(--surface-soft)]">
                <th className="p-3 border border-[var(--border)] font-bold min-w-[160px]">
                  {t('Pin', 'பின்')}
                </th>
                <th className="p-3 border border-[var(--border)] font-bold min-w-[240px]">
                  {t('What to report (EN / தமிழ்)', 'விளக்கம் (EN / தமிழ்)')}
                </th>
                <th className="p-3 border border-[var(--border)] font-bold min-w-[220px]">
                  {t('Who fixes it', 'யார் சரிசெய்வார்')}
                </th>
                <th className="p-3 border border-[var(--border)] font-bold min-w-[190px]">
                  {t('Official link & call', 'புகார் இணைப்பு')}
                </th>
              </tr>
            </thead>
            <tbody>
              {ALL_CATS.map((key) => {
                const portal = getPortalForIssue(key, 'GCC');
                const links = getPortalLinks(portal, locale);
                const primaryLink = links.find((l) => l.primary) || links[0];
                return (
                  <tr key={key} className="bg-white">
                    <td className="p-3 border border-[var(--border)] align-top">
                      <div className="flex items-center gap-3">
                        <div
                          className="shrink-0"
                          dangerouslySetInnerHTML={{
                            __html: createPinSvg(
                              { category: key, status: 'open', votes: 1 },
                              { size: 48, hideVoteBadge: true }
                            )
                          }}
                        />
                        <div className="flex flex-col">
                          <strong className="text-[17px] leading-snug">{CATEGORIES[key].en}</strong>
                          <span className="text-[16px] text-[var(--text-muted)] leading-snug">
                            {CATEGORIES[key].ta}
                          </span>
                          <span className="text-[14px] text-[var(--text-muted)] mt-0.5">
                            {t('Solid brick-red ring when open', 'திறந்த நிலையில் சிவப்பு வளையம்')}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 border border-[var(--border)] align-top">
                      <div className="font-semibold">{CATEGORY_MEANINGS[key].en}</div>
                      <div className="text-[var(--text-muted)] mt-0.5">{CATEGORY_MEANINGS[key].ta}</div>
                    </td>
                    <td className="p-3 border border-[var(--border)] align-top">
                      <div className="font-semibold">{portal.name[locale]}</div>
                      <div className="text-[16px] text-[var(--text-muted)] mt-0.5">
                        {CATEGORIES[key].department}
                      </div>
                    </td>
                    <td className="p-3 border border-[var(--border)] align-top">
                      <div className="flex flex-col gap-2">
                        <a
                          href={primaryLink.url}
                          target="_blank"
                          rel="noreferrer"
                          className="cc-btn text-[15px] px-3 py-2"
                        >
                          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
                          <span>{t('Open form', 'படிவம் திற')}</span>
                        </a>
                        <a
                          href={`tel:${portal.helplineTel}`}
                          className="cc-btn text-[15px] px-3 py-2"
                        >
                          <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
                          <span>{t('Call', 'அழை')} {portal.helpline}</span>
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* All 7 Statuses */}
      <section className="cc-card p-5 flex flex-col gap-4">
        <h2 className="m-0 text-[22px] font-bold">
          {t('All 7 statuses', 'அனைத்து 7 நிலைகள்')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ALL_STATUSES.map((key) => {
            const detail = STATUS_DETAILS[key];
            return (
              <article key={key} className="cc-card-soft p-4 flex items-start gap-4">
                <div
                  className="shrink-0 pt-0.5"
                  dangerouslySetInnerHTML={{
                    __html: createPinSvg(
                      { category: 'pothole', status: key, votes: 1 },
                      { size: 52, hideVoteBadge: true }
                    )
                  }}
                />
                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={key} />
                  </div>
                  <div className="text-[16px] font-bold text-[var(--text)]">
                    {locale === 'ta' ? STATUS_META[key].shapeTa : STATUS_META[key].shapeEn}
                  </div>
                  <p className="m-0 text-[16px] text-[var(--text)]">
                    {locale === 'ta' ? detail.meaningTa : detail.meaningEn}
                  </p>
                  <p className="m-0 text-[15px] text-[var(--text-muted)]">
                    <strong>{t('What you can do:', 'அடுத்து என்ன செய்யலாம்:')}</strong>{' '}
                    {locale === 'ta' ? detail.nextTa : detail.nextEn}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
