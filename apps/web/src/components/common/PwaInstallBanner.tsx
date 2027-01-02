import { Dialog } from '@base-ui/react/dialog';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isAndroidBrowser } from '@/lib/appDownloads';
import { usePinOor } from '@/lib/PinOorContext';
import { usePwaInstall } from '@/lib/usePwaInstall';

export function PwaInstallBanner() {
  const { t } = usePinOor();
  const {
    showBanner,
    iosGuideOpen,
    setIosGuideOpen,
    triggerInstall,
    dismissBanner
  } = usePwaInstall();

  return (
    <>
      {showBanner ? (
        <div
          role="region"
          aria-label={t('Install PinOor app', 'PinOor செயலியை நிறுவவும்')}
          className="cc-card-teal px-4 py-3 flex flex-wrap items-center justify-between gap-3 print:hidden"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Download size={20} strokeWidth={1.75} aria-hidden="true" className="text-[var(--primary)] shrink-0" />
            <div className="min-w-0">
              <strong className="block text-[16px] text-[var(--text)] leading-snug">
                {t('Install PinOor on your phone', 'PinOor செயலியை உங்கள் போனில் நிறுவவும்')}
              </strong>
              <span className="block text-[14px] text-[var(--text-muted)] leading-snug">
                {t(
                  'Quick 1-tap access from your home screen — no app store needed.',
                  'ஆப் ஸ்டோர் தேவையில்லை — முகப்புத் திரையிலிருந்து நேரடியாக திறக்கலாம்.'
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAndroidBrowser() ? (
              <Link
                to="/help#get-pinoor"
                className="text-[14px] font-bold text-[var(--primary)] underline px-1.5 min-h-[44px] inline-flex items-center whitespace-nowrap"
              >
                {t('Prefer the Android APK?', 'Android APK வேண்டுமா?')}
              </Link>
            ) : null}
            <button
              type="button"
              className="cc-btn cc-btn-primary text-[15px] min-h-[44px] px-3.5 py-1.5"
              onClick={() => void triggerInstall()}
            >
              <Download size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Install PinOor', 'நிறுவு')}</span>
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label={t('Dismiss install banner', 'அறிவிப்பை மூடு')}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-white text-[var(--text)] cursor-pointer hover:bg-[var(--surface-soft)]"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <Dialog.Root open={iosGuideOpen} onOpenChange={setIosGuideOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[var(--z-dialog)] bg-black/40" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[var(--z-dialog)] w-[min(92vw,420px)] cc-card p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <Dialog.Title className="m-0 text-[22px] font-bold text-[var(--text)]">
                {t('Add PinOor to iPhone', 'iPhone-ல் PinOor சேர்க்கவும்')}
              </Dialog.Title>
              <Dialog.Close
                aria-label={t('Close', 'மூடு')}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-white text-[var(--text)] cursor-pointer hover:bg-[var(--surface-soft)]"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </Dialog.Close>
            </div>

            <Dialog.Description className="m-0 text-[16px] text-[var(--text-muted)]">
              {t(
                'Follow these 2 quick steps in Safari to install PinOor with no app store required.',
                'ஆப் ஸ்டோர் இன்றி Safari-ல் இந்த 2 படிகளைப் பின்பற்றி PinOor-ஐ சேர்க்கவும்.'
              )}
            </Dialog.Description>

            <ol className="m-0 pl-0 list-none flex flex-col gap-3">
              <li className="cc-card-soft p-3.5 flex items-center gap-3">
                <span className="min-w-[40px] min-h-[40px] rounded-[8px] bg-white border border-[var(--border)] inline-flex items-center justify-center text-[var(--primary)]">
                  <Share size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="text-[16px] text-[var(--text)]">
                  <strong>{t('Step 1:', 'படி 1:')}</strong>{' '}
                  {t('Tap the Share button at the bottom of Safari.', 'Safari கீழே உள்ள Share பொத்தானைத் தட்டவும்.')}
                </span>
              </li>
              <li className="cc-card-soft p-3.5 flex items-center gap-3">
                <span className="min-w-[40px] min-h-[40px] rounded-[8px] bg-white border border-[var(--border)] inline-flex items-center justify-center text-[var(--primary)]">
                  <PlusSquare size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="text-[16px] text-[var(--text)]">
                  <strong>{t('Step 2:', 'படி 2:')}</strong>{' '}
                  {t('Tap “Add to Home Screen”, then tap Add.', '“Add to Home Screen” தட்டி Add என்பதை அழுத்தவும்.')}
                </span>
              </li>
            </ol>

            <Dialog.Close className="cc-btn cc-btn-primary w-full">
              {t('Got it', 'புரிந்தது')}
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

export function PwaInstallButton() {
  const { t } = usePinOor();
  const { canShowInstall, iosGuideOpen, setIosGuideOpen, triggerInstall } = usePwaInstall();

  if (!canShowInstall) return null;

  return (
    <>
      <button
        type="button"
        className="cc-btn cc-btn-amber"
        onClick={() => void triggerInstall()}
      >
        <Download size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{t('Install PinOor', 'PinOor நிறுவு')}</span>
      </button>

      <Dialog.Root open={iosGuideOpen} onOpenChange={setIosGuideOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[var(--z-dialog)] bg-black/40" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[var(--z-dialog)] w-[min(92vw,420px)] cc-card p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <Dialog.Title className="m-0 text-[22px] font-bold text-[var(--text)]">
                {t('Add PinOor to iPhone', 'iPhone-ல் PinOor சேர்க்கவும்')}
              </Dialog.Title>
              <Dialog.Close
                aria-label={t('Close', 'மூடு')}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-white text-[var(--text)] cursor-pointer hover:bg-[var(--surface-soft)]"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </Dialog.Close>
            </div>
            <ol className="m-0 pl-0 list-none flex flex-col gap-3">
              <li className="cc-card-soft p-3.5 flex items-center gap-3">
                <Share size={20} strokeWidth={1.75} aria-hidden="true" className="text-[var(--primary)] shrink-0" />
                <span className="text-[16px] text-[var(--text)]">
                  <strong>{t('Step 1:', 'படி 1:')}</strong>{' '}
                  {t('Tap Share at the bottom of Safari.', 'Safari கீழே உள்ள Share பொத்தானைத் தட்டவும்.')}
                </span>
              </li>
              <li className="cc-card-soft p-3.5 flex items-center gap-3">
                <PlusSquare size={20} strokeWidth={1.75} aria-hidden="true" className="text-[var(--primary)] shrink-0" />
                <span className="text-[16px] text-[var(--text)]">
                  <strong>{t('Step 2:', 'படி 2:')}</strong>{' '}
                  {t('Tap “Add to Home Screen”, then Add.', '“Add to Home Screen” தட்டி Add என்பதை அழுத்தவும்.')}
                </span>
              </li>
            </ol>
            <Dialog.Close className="cc-btn cc-btn-primary w-full">
              {t('Got it', 'புரிந்தது')}
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
