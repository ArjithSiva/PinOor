import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, LocateFixed, MapPin, X } from 'lucide-react';
import type { Locale } from '@/types/domain';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface WardOnboardingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  onSelectWard: (wardId: string) => void;
  onLocationDetected?: (loc: { lat: number; lng: number; accuracy?: number }) => void;
  onChooseCityView: () => void;
}

const QUICK_PICKS = [
  {
    id: 'ward-190',
    titleEn: 'Ward 190 · Pallikaranai',
    titleTa: 'வார்டு 190 · பள்ளிக்கரணை',
    subEn: 'Oil Mill, Ambal Nagar, Kovalan Nagar',
    subTa: 'ஆயில் மில், அம்பாள் நகர், கோவலன் நகர்'
  },
  {
    id: 'ward-191',
    titleEn: 'Ward 191 · Jalladianpet / Pallikaranai',
    titleTa: 'வார்டு 191 · ஜல்லடியன்பேட்டை / பள்ளிக்கரணை',
    subEn: 'Jalladianpet, Dharmalinga Nagar, South edge',
    subTa: 'ஜல்லடியன்பேட்டை, தர்மலிங்க நகர்'
  },
  {
    id: 'velachery',
    titleEn: 'Velachery · Ward 175 / 181',
    titleTa: 'வேளச்சேரி · வார்டு 175 / 181',
    subEn: 'MRTS, Bypass Rd (GCC)',
    subTa: 'MRTS, பைபாஸ் சாலை (GCC)'
  },
  {
    id: 'perumbakkam',
    titleEn: 'Perumbakkam · Village Panchayat',
    titleTa: 'பெரும்பாக்கம் · கிராம ஊராட்சி',
    subEn: 'St. Thomas Mount PU (outside GCC)',
    subTa: 'செயின்ட் தாமஸ் மவுண்ட் ஊராட்சி ஒன்றியம்'
  }
];

/**
 * First-visit / Switch-ward dialog built on @base-ui/react/dialog + motion/react AnimatePresence.
 */
export function WardOnboardingDialog({
  open,
  onOpenChange,
  locale,
  onSelectWard,
  onLocationDetected,
  onChooseCityView
}: WardOnboardingDialogProps) {
  const [locating, setLocating] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setHint(
        locale === 'ta'
          ? 'உங்கள் சாதனத்தில் GPS கிடைக்கவில்லை. கீழே உள்ள வார்டைத் தேர்ந்தெடுக்கவும்.'
          : 'GPS unavailable on this device. Choose a ward below or browse city view.'
      );
      return;
    }
    setLocating(true);
    setHint(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onLocationDetected?.({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        });
        const match = lookupWardFromCoordinates(pos.coords.latitude, pos.coords.longitude);
        if (match.distanceKm <= 3.5) {
          onSelectWard(match.id);
          onOpenChange(false);
        } else {
          setHint(
            locale === 'ta'
              ? `நீங்கள் POC வார்டுகளுக்கு வெளியே உள்ளீர்கள். அருகிலுள்ள வார்டு: ${match.ward} (${match.area}).`
              : `You appear outside the POC wards. Nearest match: ${match.ward} (${match.area}). Pick Ward 190, Ward 191, or City view below.`
          );
        }
      },
      () => {
        setLocating(false);
        setHint(
          locale === 'ta'
            ? 'இட அனுமதி கிடைக்கவில்லை. கீழே உள்ள வார்டைத் தேர்ந்தெடுக்கவும்.'
            : 'Location permission declined or unavailable. Pick a ward below or browse city view.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal keepMounted>
            <Dialog.Backdrop
              render={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
                  style={{ zIndex: 1074 }}
                />
              }
            />
            <Dialog.Viewport
              className="fixed inset-0 flex items-center justify-center p-4"
              style={{ zIndex: 1075 }}
            >
              <Dialog.Popup
                render={
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-md rounded-2xl border border-border bg-card text-foreground shadow-xl overflow-hidden flex flex-col max-h-[88vh] outline-none"
                  />
                }
              >
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
                  <div className="min-w-0">
                    <Dialog.Title className="m-0 text-lg font-bold leading-snug">
                      {locale === 'ta' ? 'உங்கள் வார்டைத் தேர்ந்தெடுக்கவும்' : 'Find your ward'}
                    </Dialog.Title>
                    <Dialog.Description className="m-0 mt-1 text-[13px] text-muted-foreground leading-relaxed">
                      {locale === 'ta'
                        ? 'பள்ளிக்கரணை வார்டு 190 & 191 சுற்றியுள்ள புகார்களைக் காணவும்.'
                        : 'Focus the map and counts on your ward, or explore the full South Chennai corridor.'}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close className="no-ghost-close" aria-label={locale === 'ta' ? 'மூடு' : 'Close'}>
                    <X size={20} strokeWidth={1.75} />
                  </Dialog.Close>
                </div>

                <div className="px-5 pb-5 flex flex-col gap-3 overflow-y-auto pinor-scroll">
                  <Button
                    type="button"
                    onClick={handleUseMyLocation}
                    loading={locating}
                    className="w-full min-h-[44px] font-semibold text-sm active:scale-[0.98]"
                  >
                    <LocateFixed size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      {locating
                        ? locale === 'ta'
                          ? 'இடம் கண்டறிகிறது…'
                          : 'Detecting location…'
                        : locale === 'ta'
                          ? 'என் இடத்தைப் பயன்படுத்து'
                          : 'Use my location'}
                    </span>
                  </Button>

                  {hint ? (
                    <p
                      role="status"
                      className="m-0 px-3 py-2 rounded-lg border border-border bg-secondary/60 text-[13px] text-muted-foreground"
                    >
                      {hint}
                    </p>
                  ) : null}

                  <Separator />

                  <div className="flex flex-col gap-2">
                    {QUICK_PICKS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectWard(item.id);
                          onOpenChange(false);
                        }}
                        className="w-full min-h-[52px] px-3 py-2 rounded-lg border border-border bg-secondary/40 hover:bg-secondary/80 flex items-center gap-2.5 text-left cursor-pointer transition-colors duration-150 active:scale-[0.99]"
                      >
                        <MapPin
                          size={16}
                          strokeWidth={1.75}
                          className="shrink-0"
                          style={{ color: 'var(--accent-text)' }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-foreground truncate">
                            {locale === 'ta' ? item.titleTa : item.titleEn}
                          </div>
                          <div className="text-[13px] text-muted-foreground truncate">
                            {locale === 'ta' ? item.subTa : item.subEn}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      onChooseCityView();
                      onOpenChange(false);
                    }}
                    className="w-full min-h-[44px] font-semibold text-sm active:scale-[0.98]"
                  >
                    <Globe size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>{locale === 'ta' ? 'நகரக் காட்சி (அனைத்து வார்டுகள்)' : 'Browse city view'}</span>
                  </Button>
                </div>
              </Dialog.Popup>
            </Dialog.Viewport>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
