import { useState } from 'react';
import { ChevronDown, ChevronUp, Download, ExternalLink, Globe, ShieldCheck, Smartphone } from 'lucide-react';
import { PwaInstallButton } from '@/components/common/PwaInstallBanner';
import {
  ANDROID_APK_SHA256_URL,
  ANDROID_APK_URL,
  ANDROID_RELEASES_URL,
  hasDirectApkUrl
} from '@/lib/appDownloads';
import { usePinOor } from '@/lib/PinOorContext';

export function GetAppSection() {
  const { t } = usePinOor();
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <section
      id="get-pinoor"
      aria-label={t('Get PinOor app', 'PinOor செயலியைப் பெறுக')}
      className="flex flex-col gap-3 print:hidden"
    >
      <h2 className="m-0 text-[24px] font-bold text-[var(--text)]">
        {t('Get PinOor on your phone', 'உங்கள் போனில் PinOor பெறுக')}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Instant Web App (PWA) */}
        <article className="cc-card p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <Globe size={22} strokeWidth={1.75} aria-hidden="true" />
            <h3 className="m-0 text-[20px] font-bold text-[var(--text)]">
              {t('Instant Web App (PWA)', 'உடனடி இணையச் செயலி (PWA)')}
            </h3>
          </div>
          <p className="m-0 text-[16px] text-[var(--text-muted)]">
            {t(
              'Zero download needed — install straight from your browser. Works on Android, iPhone (Safari), and Desktop.',
              'பதிவிறக்கம் தேவையில்லை — உலாவியிலிருந்தே நேரடியாக நிறுவலாம். Android, iPhone மற்றும் கணினியில் இயங்கும்.'
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-auto pt-1">
            <PwaInstallButton />
            <span className="text-[14px] text-[var(--text-muted)]">
              {t(
                'Already installed or on desktop? Use your browser menu → Install PinOor.',
                'ஏற்கனவே நிறுவியிருந்தால் முகப்புத் திரையில் திறக்கவும்.'
              )}
            </span>
          </div>
        </article>

        {/* Card 2: Android Native App (APK) */}
        <article className="cc-card p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <Smartphone size={22} strokeWidth={1.75} aria-hidden="true" />
            <h3 className="m-0 text-[20px] font-bold text-[var(--text)]">
              {t('Android Native App (APK)', 'Android செயலி (APK)')}
            </h3>
          </div>
          <p className="m-0 text-[16px] text-[var(--text-muted)]">
            {hasDirectApkUrl
              ? t(
                  'Direct signed Android package with secure Keystore storage, SQLite offline queue, and on-device EXIF removal.',
                  'பாதுகாப்பான Android செயலி — ஆஃப்லைன் சேமிப்பு மற்றும் புகைப்பட EXIF நீக்கத்துடன்.'
                )
              : t(
                  'Release coming soon — built automatically via GitHub Releases once signed. Use the instant Web App (PWA) today.',
                  'விரைவில் வெளியாகும் — தற்போது உடனடி இணையச் செயலியை (PWA) பயன்படுத்தலாம்.'
                )}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-auto pt-1">
            {hasDirectApkUrl ? (
              <a
                href={ANDROID_APK_URL}
                download="pinoor-android-latest.apk"
                rel="noopener noreferrer"
                className="cc-btn cc-btn-primary text-[16px]"
              >
                <Download size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Download Android APK', 'Android APK பதிவிறக்கு')}</span>
              </a>
            ) : (
              <a
                href={ANDROID_RELEASES_URL}
                target="_blank"
                rel="noreferrer"
                className="cc-btn text-[16px]"
              >
                <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('View GitHub Releases', 'GitHub வெளியீடுகள்')}</span>
              </a>
            )}

            {ANDROID_APK_SHA256_URL ? (
              <a
                href={ANDROID_APK_SHA256_URL}
                target="_blank"
                rel="noreferrer"
                className="cc-btn text-[15px] min-h-[44px]"
              >
                <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Verify SHA-256', 'SHA-256 சரிபார்')}</span>
              </a>
            ) : null}

            <button
              type="button"
              onClick={() => setGuideOpen((v) => !v)}
              aria-expanded={guideOpen}
              className="cc-btn text-[15px] min-h-[44px]"
            >
              {guideOpen ? (
                <ChevronUp size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{t('3-step install guide', '3-படி நிறுவும் வழிமுறை')}</span>
            </button>
          </div>

          {guideOpen ? (
            <ol className="m-0 pl-5 pt-2 border-t border-[var(--border)] flex flex-col gap-1.5 text-[15px] text-[var(--text)]">
              <li>
                {t(
                  'Download the APK file (and optionally check the .sha256 checksum).',
                  'APK கோப்பை பதிவிறக்கம் செய்யவும் (விருப்பமானால் .sha256 சரிபார்க்கவும்).'
                )}
              </li>
              <li>
                {t(
                  'When prompted, allow “Install unknown apps” for your browser.',
                  'அனுமதி கேட்கும்போது உங்கள் உலாவிக்கு “Install unknown apps” அனுமதிக்கவும்.'
                )}
              </li>
              <li>
                {t(
                  'Open the downloaded file and tap Install to launch PinOor.',
                  'கோப்பை திறந்து Install என்பதைத் தட்டி PinOor-ஐ தொடங்கவும்.'
                )}
              </li>
            </ol>
          ) : null}
        </article>
      </div>
    </section>
  );
}
