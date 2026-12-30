import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { usePinOor } from '@/lib/PinOorContext';

export const WALKTHROUGH_SEEN_KEY = 'pinoor.walkthroughSeen.v1';

export function markWalkthroughSeen() {
  try {
    localStorage.setItem(WALKTHROUGH_SEEN_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function StepIllustration({ step }: { step: 1 | 2 | 3 | 4 }) {
  if (step === 1) {
    return (
      <svg width="160" height="96" viewBox="0 0 160 96" aria-hidden="true">
        <rect x="6" y="8" width="44" height="36" rx="8" fill="#E5F0F0" stroke="#0F5257" strokeWidth="2" />
        <rect x="58" y="8" width="44" height="36" rx="8" fill="#FFFFFF" stroke="#D9D2C5" strokeWidth="2" />
        <rect x="110" y="8" width="44" height="36" rx="8" fill="#FFFFFF" stroke="#D9D2C5" strokeWidth="2" />
        <rect x="6" y="52" width="44" height="36" rx="8" fill="#FFFFFF" stroke="#D9D2C5" strokeWidth="2" />
        <rect x="58" y="52" width="44" height="36" rx="8" fill="#FDF1DA" stroke="#D9A043" strokeWidth="2" />
        <rect x="110" y="52" width="44" height="36" rx="8" fill="#FFFFFF" stroke="#D9D2C5" strokeWidth="2" />
        <path d="M18 30c3-2 7-3 10-3s7 1 10 3" fill="none" stroke="#0F5257" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M74 68l6-10 6 10h-12Z" fill="#8A5A00" />
        <circle cx="80" cy="74" r="2" fill="#8A5A00" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg width="160" height="96" viewBox="0 0 160 96" aria-hidden="true">
        <rect x="8" y="8" width="144" height="80" rx="10" fill="#EDEAE1" stroke="#B8AE9E" strokeWidth="2" />
        <line x1="8" y1="48" x2="152" y2="48" stroke="#FFFFFF" strokeWidth="10" />
        <line x1="76" y1="8" x2="76" y2="88" stroke="#FFFFFF" strokeWidth="8" />
        <rect x="24" y="18" width="112" height="60" rx="8" fill="none" stroke="#0F5257" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx="76" cy="48" r="18" fill="#0F5257" fillOpacity="0.14" stroke="#0F5257" strokeWidth="1.5" />
        <path d="M76 22c-8 0-14 6.2-14 14 0 9.6 14 21 14 21s14-11.4 14-21c0-7.8-6-14-14-14Z" fill="#0F5257" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="76" cy="36" r="5" fill="#F2A93B" />
      </svg>
    );
  }
  if (step === 3) {
    return (
      <svg width="160" height="96" viewBox="0 0 160 96" aria-hidden="true">
        <rect x="24" y="12" width="84" height="72" rx="10" fill="#FFFFFF" stroke="#0F5257" strokeWidth="2" />
        <circle cx="66" cy="48" r="16" fill="#E5F0F0" stroke="#0F5257" strokeWidth="2" />
        <circle cx="66" cy="48" r="7" fill="#0F5257" />
        <path d="M108 32l24 8v16c0 12-9 20-24 26-15-6-24-14-24-26V40l24-8Z" fill="#E7F3EC" stroke="#1B5E3A" strokeWidth="2" />
        <path d="M98 56l7 7 13-15" fill="none" stroke="#1B5E3A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="160" height="96" viewBox="0 0 160 96" aria-hidden="true">
      <rect x="18" y="14" width="124" height="68" rx="10" fill="#FFFFFF" stroke="#0F5257" strokeWidth="2" />
      <rect x="34" y="28" width="60" height="8" rx="4" fill="#D9D2C5" />
      <rect x="34" y="44" width="44" height="8" rx="4" fill="#D9D2C5" />
      <rect x="34" y="60" width="52" height="8" rx="4" fill="#D9D2C5" />
      <circle cx="116" cy="48" r="18" fill="#0F5257" />
      <path d="M108 48l5.5 6 11-12" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WalkthroughModal({
  open,
  onOpenChange
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const { t } = usePinOor();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const steps: Array<{
    n: 1 | 2 | 3 | 4;
    titleEn: string;
    titleTa: string;
    bodyEn: string;
    bodyTa: string;
  }> = [
    {
      n: 1,
      titleEn: 'Pick what is broken',
      titleTa: 'பிரச்சினையைத் தேர்ந்தெடுக்கவும்',
      bodyEn: 'Tap a large card like Pothole, Drainage, Streetlight, Garbage, Water, or Power cut.',
      bodyTa: 'சாலை குழி, வடிகால், தெருவிளக்கு, குப்பை, குடிநீர் அல்லது மின்வெட்டு போன்ற பெரிய அட்டையைத் தட்டவும்.'
    },
    {
      n: 2,
      titleEn: 'Pin the spot & check duplicates',
      titleTa: 'இடத்தைக் குறித்து நகல்களை சரிபார்க்கவும்',
      bodyEn: 'Use your GPS or tap the map inside Ward 190 / 191. If someone already reported the same spot nearby, you can support their pin instead.',
      bodyTa: 'GPS அல்லது வரைபடத்தைத் தட்டி வார்டு 190 / 191-க்குள் குறிக்கவும். அருகில் ஏற்கனவே புகார் இருந்தால் அதற்கு ஆதரவு அளிக்கலாம்.'
    },
    {
      n: 3,
      titleEn: 'Add a photo (location stripped)',
      titleTa: 'புகைப்படம் சேர்க்கவும் (இடத் தகவல் நீக்கப்படும்)',
      bodyEn: 'Take a clear photo of the issue (optional for Water & Power). Hidden GPS metadata inside the photo is stripped automatically for privacy.',
      bodyTa: 'தெளிவான புகைப்படம் எடுக்கவும் (குடிநீர் & மின்வெட்டுக்கு கட்டாயமில்லை). தனியுரிமைக்காக புகைப்படத்தில் உள்ள GPS மெட்டாடேட்டா தானாக நீக்கப்படும்.'
    },
    {
      n: 4,
      titleEn: 'Review, save & file officially',
      titleTa: 'சரிபார்த்து, சேமித்து, அதிகாரப்பூர்வமாக புகார் அளி',
      bodyEn: 'No internet? It saves safely on your phone and sends later. After sending, use "File officially" (GCC 1913 / WhatsApp 94450 61913) to get a government ticket.',
      bodyTa: 'இணையம் இல்லாவிட்டாலும் தொலைபேசியில் பாதுகாப்பாக சேமிக்கப்படும். பின்னர் "அதிகாரப்பூர்வமாக புகார் அளி" (GCC 1913 / வாட்ஸ்அப் 94450 61913) மூலம் பதிவு செய்யலாம்.'
    }
  ];

  const cur = steps[step - 1];

  const handleClose = () => {
    markWalkthroughSeen();
    setStep(1);
    onOpenChange(false);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) handleClose();
        else onOpenChange(true);
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[1140] bg-[#1A1F24]/55" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[1150] w-[calc(100%-32px)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] border border-[#D9D2C5] bg-white p-5 md:p-6 text-[#1A1F24] outline-none max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="tabular text-[16px] font-bold text-[var(--primary)]">
              {t(`Step ${cur.n} of 4`, `படி ${cur.n} / 4`)}
            </span>
            <button
              type="button"
              onClick={handleClose}
              className="cc-btn text-[16px] px-3 py-2"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Skip', 'தவிர்க்கவும்')}</span>
            </button>
          </div>

          <div className="cc-card-teal p-5 flex flex-col items-center text-center gap-3 mb-5">
            <StepIllustration step={cur.n} />
            <Dialog.Title className="m-0 text-[24px] font-bold leading-snug text-[#1A1F24]">
              {t(cur.titleEn, cur.titleTa)}
            </Dialog.Title>
            <Dialog.Description className="m-0 text-[18px] leading-relaxed text-[#1A1F24]">
              {t(cur.bodyEn, cur.bodyTa)}
            </Dialog.Description>
          </div>

          {/* Step progress indicators (text-backed, no decorative pulsing dots) */}
          <div className="grid grid-cols-4 gap-2 mb-5" aria-hidden="true">
            {([1, 2, 3, 4] as const).map((n) => (
              <div
                key={n}
                className={`h-2 rounded-full ${
                  n <= step ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              className="cc-btn"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))}
            >
              <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Back', 'முந்தைய')}</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                className="cc-btn cc-btn-primary"
                onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : 4))}
              >
                <span>{t('Next', 'அடுத்து')}</span>
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="cc-btn cc-btn-primary"
                onClick={handleClose}
              >
                <Check size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Done', 'முடிந்தது')}</span>
              </button>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
