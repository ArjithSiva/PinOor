import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import {
  AlertTriangle,
  ArrowUp,
  Check,
  Crosshair,
  LocateFixed,
  MapPin,
  Save,
  Trash2,
  WifiOff,
  X
} from 'lucide-react';
import type { CategoryKey, Complaint, Locale } from '@/types/domain';
import type { Messages } from '@/i18n/messages';
import { CATEGORIES, getStatusLabel } from '@/lib/pins';
import { FileOfficiallyCard } from '@/components/shell/FileOfficiallyCard';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';
import { findNearbyDuplicates, formatCaptureMeta } from '@/lib/geo';
import {
  isExactDuplicateSubmission,
  loadReporterProfile,
  saveReporterProfile
} from '@/lib/complaintService';
import {
  compressImageFile,
  formatBytesKb,
  isPhotoRequiredCategory
} from '@/lib/photoCompress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Dropzone, DropzoneEmptyState } from '@/components/ui/dropzone';

export interface ReportPinState {
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt: string;
  locationUnverified: boolean;
}

export interface ReportPhotoState {
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  dataUrl: string;
  isSamplePhoto: boolean;
}

export interface ReportFormValues {
  draftId?: string;
  title: string;
  category: CategoryKey;
  description: string;
  safetyHazard: boolean;
  pin: ReportPinState;
  photo: ReportPhotoState | null;
}

interface ReportPanelProps {
  complaints: Complaint[];
  initialValues?: ReportFormValues | null;
  pin: ReportPinState;
  pickingPin: boolean;
  isOffline: boolean;
  locale: Locale;
  t: Messages;
  onPinChange: (next: ReportPinState) => void;
  onTogglePickingPin: (picking: boolean) => void;
  onUpvoteInstead: (id: string) => void;
  onSubmitOnline: (values: ReportFormValues) => void;
  onSaveDraft: (values: ReportFormValues) => Promise<void>;
  onClose: () => void;
}

const CATEGORY_ORDER: CategoryKey[] = [
  'pothole',
  'drainage',
  'streetlight',
  'garbage',
  'water',
  'power',
  'hazard',
  'footpath'
];

export function ReportPanel({
  complaints,
  initialValues,
  pin,
  pickingPin,
  isOffline,
  locale,
  t,
  onPinChange,
  onTogglePickingPin,
  onUpvoteInstead,
  onSubmitOnline,
  onSaveDraft,
  onClose
}: ReportPanelProps) {
  const [draftId, setDraftId] = useState<string | undefined>(initialValues?.draftId);
  const [category, setCategory] = useState<CategoryKey>(initialValues?.category ?? 'pothole');
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [safetyHazard, setSafetyHazard] = useState(initialValues?.safetyHazard ?? false);
  const [photo, setPhoto] = useState<ReportPhotoState | null>(initialValues?.photo ?? null);
  const [compressing, setCompressing] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reporterName, setReporterName] = useState(() => loadReporterProfile().name);
  const [reporterStreet, setReporterStreet] = useState(() => loadReporterProfile().street);
  const [errors, setErrors] = useState<string[]>([]);
  const [savingDraft, setSavingDraft] = useState(false);

  const [errorsRef] = useAutoAnimate<HTMLDivElement>({ duration: 150 });
  const [dupRef] = useAutoAnimate<HTMLDivElement>({ duration: 150 });

  useEffect(() => {
    saveReporterProfile({ name: reporterName, street: reporterStreet });
  }, [reporterName, reporterStreet]);

  useEffect(() => {
    if (!initialValues) return;
    setDraftId(initialValues.draftId);
    setCategory(initialValues.category);
    setTitle(initialValues.title);
    setDescription(initialValues.description);
    setSafetyHazard(initialValues.safetyHazard);
    setPhoto(initialValues.photo);
    setErrors([]);
    setDuplicateConfirmed(false);
  }, [initialValues]);

  useEffect(() => {
    setDuplicateConfirmed(false);
  }, [category, pin.lat, pin.lng]);

  const wardInfo = useMemo(
    () => lookupWardFromCoordinates(pin.lat, pin.lng),
    [pin.lat, pin.lng]
  );

  const nearbyDuplicates = useMemo(
    () => findNearbyDuplicates(complaints, category, pin.lat, pin.lng, 50, 15),
    [complaints, category, pin.lat, pin.lng]
  );

  const exactDuplicate = useMemo(
    () => isExactDuplicateSubmission(complaints, title, pin.lat, pin.lng),
    [complaints, title, pin.lat, pin.lng]
  );

  const submitBlockedByDuplicate =
    Boolean(exactDuplicate) || (nearbyDuplicates.length > 0 && !duplicateConfirmed);

  const categoryItems = useMemo(
    () =>
      CATEGORY_ORDER.map((key) => {
        const cat = CATEGORIES[key];
        const optional = !isPhotoRequiredCategory(key);
        const label = locale === 'ta' ? cat.ta : cat.en;
        return {
          value: key,
          label: `${label} (${cat.department})${optional ? ' — photo optional' : ''}`
        };
      }),
    [locale]
  );

  const selectedCategoryLabel =
    categoryItems.find((item) => item.value === category)?.label ?? category;

  const photoRequired = isPhotoRequiredCategory(category);
  const isHazardSelected = safetyHazard || category === 'hazard';
  const captureMetaPreview = formatCaptureMeta({
    accuracyMeters: pin.accuracyMeters,
    capturedAt: pin.capturedAt,
    locationUnverified: pin.locationUnverified,
    photoAttached: Boolean(photo)
  });

  const currentFormValues = (): ReportFormValues => ({
    draftId,
    title,
    category,
    description,
    safetyHazard,
    pin,
    photo
  });

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocError(t.reportLocationFailed);
      return;
    }
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onPinChange({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: pos.coords.accuracy,
          capturedAt: new Date().toISOString(),
          locationUnverified: false
        });
        onTogglePickingPin(false);
      },
      () => {
        setLocating(false);
        setLocError(t.reportLocationFailed);
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }
    );
  };

  const handleDropFiles = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setPhotoError('');
    setCompressing(true);
    try {
      const res = await compressImageFile(file, 1280, 0.82);
      setPhoto({
        blob: res.blob,
        mimeType: res.mimeType,
        width: res.width,
        height: res.height,
        dataUrl: res.dataUrl,
        isSamplePhoto: false
      });
      setErrors((prev) => prev.filter((msg) => msg !== t.reportValidationPhoto));
    } catch {
      setPhotoError(t.reportPhotoError);
    } finally {
      setCompressing(false);
    }
  };

  const validateForSubmit = (): string[] => {
    const next: string[] = [];
    if (!title.trim()) next.push(t.reportValidationTitle);
    if (!description.trim()) next.push(t.reportValidationDesc);
    if (!Number.isFinite(pin.lat) || !Number.isFinite(pin.lng)) next.push(t.reportValidationPin);
    if (photoRequired && !photo) next.push(t.reportValidationPhoto);
    return next;
  };

  const handleSaveDraftClick = async () => {
    setSavingDraft(true);
    try {
      await onSaveDraft(currentFormValues());
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (exactDuplicate) {
      setErrors([
        locale === 'ta'
          ? `இதே தலைப்பில் ${exactDuplicate.id} ஏற்கனவே உள்ளது — ஆதரவு வாக்களிக்கவும்.`
          : `An identical issue (${exactDuplicate.id}) already exists here — upvote it instead.`
      ]);
      return;
    }
    if (nearbyDuplicates.length > 0 && !duplicateConfirmed) {
      setErrors([
        locale === 'ta'
          ? 'அருகில் உள்ள புகார் நகல் இல்லை என்பதை உறுதிப்படுத்தவும் அல்லது ஆதரவு வாக்களிக்கவும்.'
          : 'Confirm this is a separate issue at this spot, or upvote the existing pin instead.'
      ]);
      return;
    }
    const validation = validateForSubmit();
    if (validation.length > 0) {
      setErrors(validation);
      return;
    }
    setErrors([]);
    setIsSubmitting(true);
    try {
      if (isOffline) {
        await handleSaveDraftClick();
        return;
      }
      onSubmitOnline(currentFormValues());
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg font-bold m-0 leading-snug">{t.reportTitle}</h2>
          <p className="text-xs m-0 mt-0.5 text-muted-foreground">{t.reportSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="no-ghost-close"
        >
          <X size={20} strokeWidth={1.75} />
        </button>
      </div>

      <Separator />

      {/* Offline auto-save notice */}
      {isOffline ? (
        <div
          role="status"
          className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium"
          style={{
            background: '#FEF3C7',
            color: '#451A03',
            borderColor: '#D97706'
          }}
        >
          <WifiOff size={16} strokeWidth={1.75} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.reportOfflineAutoNote}</span>
        </div>
      ) : null}

      {/* Category (@coss/select — Base UI native) */}
      <Field>
        <FieldLabel htmlFor="report-category">{t.reportCategoryLabel}</FieldLabel>
        <Select
          value={category}
          onValueChange={(val) => {
            if (val) setCategory(val as CategoryKey);
          }}
        >
          <SelectTrigger
            id="report-category"
            className="min-h-[44px] w-full text-base sm:text-sm"
          >
            <SelectValue>{selectedCategoryLabel}</SelectValue>
          </SelectTrigger>
          <SelectPopup>
            {categoryItems.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="min-h-[40px] cursor-pointer text-sm"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </Field>

      {/* Pin placement & derived ward */}
      <section className="flex flex-col gap-2.5 p-3 rounded-lg border border-border bg-secondary/50">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-semibold inline-flex items-center gap-1.5">
            <MapPin
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              style={{ color: 'var(--accent-text)' }}
            />
            {t.reportPinTitle}
          </span>
          <Badge variant="outline" className="tabular text-xs">
            {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={pickingPin ? 'default' : 'outline'}
            onClick={() => onTogglePickingPin(!pickingPin)}
            aria-pressed={pickingPin}
            className="min-h-[44px] px-3 text-sm font-semibold active:scale-[0.98]"
          >
            <Crosshair size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{pickingPin ? t.reportDonePicking : t.reportPickOnMap}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleUseMyLocation}
            loading={locating}
            className="min-h-[44px] px-3 text-sm font-semibold active:scale-[0.98]"
          >
            <LocateFixed size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{locating ? t.reportLocating : t.reportUseMyLocation}</span>
          </Button>
        </div>

        {pickingPin ? (
          <p className="text-xs m-0 font-medium" style={{ color: 'var(--accent-text)' }}>
            {t.reportPickingHint}
          </p>
        ) : null}

        {locError ? (
          <p role="alert" className="text-xs m-0 font-semibold" style={{ color: 'var(--status-red)' }}>
            {locError}
          </p>
        ) : null}

        <label className="flex items-center gap-2.5 text-xs min-h-[44px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={pin.locationUnverified}
            onChange={(e) =>
              onPinChange({
                ...pin,
                locationUnverified: e.target.checked,
                accuracyMeters: e.target.checked ? undefined : pin.accuracyMeters,
                capturedAt: new Date().toISOString()
              })
            }
            className="w-4 h-4 shrink-0 accent-[var(--accent)]"
          />
          <span>{t.reportManualFallback}</span>
        </label>

        {/* Derived ward (read-only, never typed) */}
        <div className="px-3 py-2.5 rounded-md border border-border bg-card text-xs flex flex-col gap-0.5">
          <span className="text-muted-foreground">{t.reportDerivedWardLabel}</span>
          <strong className="text-sm">
            {wardInfo.ward} · {wardInfo.area}
          </strong>
          <span className="text-muted-foreground">{wardInfo.zone}</span>
          <span className="mt-0.5 font-medium" style={{ color: 'var(--accent-text)' }}>
            {t.reportSampleBoundaryNote}
          </span>
          {!wardInfo.inChennaiBounds ? (
            <span className="font-semibold mt-0.5 text-amber-600 dark:text-amber-400">
              {t.reportOutOfBoundsWarning}
            </span>
          ) : null}
        </div>
      </section>

      {/* Strict duplicate-pin warning & prevention (50 m same-category / 15 m any-category) */}
      <div ref={dupRef}>
        {nearbyDuplicates.length > 0 ? (
          <section
            role="alert"
            className="flex flex-col gap-2.5 p-3.5 rounded-xl border-2"
            style={{
              background: 'var(--surface-alt)',
              borderColor: 'var(--status-red)'
            }}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                size={18}
                strokeWidth={1.75}
                className="shrink-0 mt-0.5"
                style={{ color: 'var(--status-red)' }}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-[14px] font-bold m-0 text-foreground">
                  {locale === 'ta'
                    ? `அருகில் ஏற்கனவே புகார் உள்ளது (${nearbyDuplicates[0].distanceMeters} மீ)`
                    : `A similar issue already exists ${nearbyDuplicates[0].distanceMeters} m away (${nearbyDuplicates[0].complaint.id})`}
                </h3>
                <p className="text-[13px] m-0 mt-0.5 text-muted-foreground leading-snug">
                  {locale === 'ta'
                    ? 'நகல் புகார் நிராகரிக்கப்படும் — ஏற்கனவே உள்ள பின்னுக்கு ஆதரவு வாக்களிக்கவும்.'
                    : 'Submitting a duplicate will be rejected — upvote the existing pin instead.'}
                </p>
              </div>
            </div>

            <ul className="list-none m-0 p-0 flex flex-col gap-2">
              {nearbyDuplicates.map(({ complaint, distanceMeters }) => (
                <li
                  key={complaint.id}
                  className="p-3 rounded-lg border border-border bg-card flex flex-col gap-2"
                >
                  <div className="text-[12px] flex items-center justify-between gap-2 tabular">
                    <Badge variant="outline" className="font-bold">
                      {complaint.id}
                    </Badge>
                    <span className="text-muted-foreground">
                      {distanceMeters} {t.reportMetersAway} ·{' '}
                      {getStatusLabel(complaint.status, locale)}
                    </span>
                  </div>
                  <div className="text-[14px] font-semibold leading-snug">
                    {locale === 'ta' && complaint.titleTa ? complaint.titleTa : complaint.title}
                  </div>
                  <Button
                    type="button"
                    onClick={() => onUpvoteInstead(complaint.id)}
                    className="min-h-[42px] px-3.5 text-[14px] font-semibold self-start active:scale-[0.98]"
                  >
                    <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      {locale === 'ta'
                        ? `ஏற்கனவே உள்ள பின்னுக்கு ஆதரவு (${complaint.votes})`
                        : `Upvote existing pin instead (${complaint.votes})`}
                    </span>
                  </Button>
                </li>
              ))}
            </ul>

            <label className="flex items-start gap-2.5 text-[13px] pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={duplicateConfirmed}
                onChange={(e) => setDuplicateConfirmed(e.target.checked)}
                className="w-4 h-4 mt-0.5 shrink-0 accent-[var(--accent)]"
              />
              <span className="text-foreground leading-snug">
                {locale === 'ta'
                  ? 'இது இந்த இடத்தில் உள்ள தனிப்பட்ட புகார் என்பதை உறுதிப்படுத்துகிறேன்'
                  : 'Confirm this is a separate issue at this spot'}
              </span>
            </label>
          </section>
        ) : null}
      </div>

      {/* Title (@coss/field + @coss/input) */}
      <Field>
        <FieldLabel htmlFor="report-title">{t.reportTitleLabel}</FieldLabel>
        <Input
          id="report-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.length) {
              setErrors((prev) => prev.filter((m) => m !== t.reportValidationTitle));
            }
          }}
          placeholder={t.reportTitlePlaceholder}
          aria-invalid={errors.includes(t.reportValidationTitle) || undefined}
          className="min-h-[44px] text-base"
        />
      </Field>

      {/* Description (@coss/field + @coss/textarea) */}
      <Field>
        <FieldLabel htmlFor="report-desc">{t.reportDescLabel}</FieldLabel>
        <Textarea
          id="report-desc"
          rows={3}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.length) {
              setErrors((prev) => prev.filter((m) => m !== t.reportValidationDesc));
            }
          }}
          placeholder={t.reportDescPlaceholder}
          aria-invalid={errors.includes(t.reportValidationDesc) || undefined}
          className="text-base"
        />
      </Field>

      {/* Optional local-only My Details for faster Guided Handoff */}
      <section className="flex flex-col gap-2.5 p-3 rounded-xl border border-border bg-secondary/35">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-foreground">
            {locale === 'ta' ? 'என் விவரங்கள் (விருப்பத்தேர்வு)' : 'My details (optional, stored on device)'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Field>
            <FieldLabel htmlFor="reporter-name" className="text-[12px]">
              {locale === 'ta' ? 'பெயர்' : 'Name'}
            </FieldLabel>
            <Input
              id="reporter-name"
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder={locale === 'ta' ? 'உங்கள் பெயர்' : 'Your name'}
              className="min-h-[40px] text-[14px]"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="reporter-street" className="text-[12px]">
              {locale === 'ta' ? 'தெரு / அடையாளம்' : 'Street / Landmark'}
            </FieldLabel>
            <Input
              id="reporter-street"
              type="text"
              value={reporterStreet}
              onChange={(e) => setReporterStreet(e.target.value)}
              placeholder={locale === 'ta' ? 'அருகிலுள்ள அடையாளம்' : 'Nearby landmark'}
              className="min-h-[40px] text-[14px]"
            />
          </Field>
        </div>
        <span className="text-[12px] text-muted-foreground">
          {locale === 'ta'
            ? 'GCC வாட்ஸ்அப் & நகலெடுக்கும் விவரங்களில் மட்டும் சேர்க்கப்படும்.'
            : 'Used only to pre-fill GCC WhatsApp & copy chips. Never sent to any server.'}
        </span>
      </section>

      {/* Safety hazard toggle + live contextual File officially card */}
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2.5 text-sm min-h-[44px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isHazardSelected}
            disabled={category === 'hazard'}
            onChange={(e) => setSafetyHazard(e.target.checked)}
            className="w-4 h-4 shrink-0 accent-[var(--accent)]"
          />
          <span>{t.reportHazardLabel}</span>
        </label>

        <FileOfficiallyCard
          category={category}
          localBody={wardInfo.localBody}
          safetyHazard={isHazardSelected}
          title={title}
          area={wardInfo.area}
          ward={wardInfo.ward}
          zone={wardInfo.zone}
          lat={pin.lat}
          lng={pin.lng}
          description={description}
          date={new Date().toISOString().slice(0, 10)}
          locale={locale}
          reporterName={reporterName}
          reporterStreet={reporterStreet}
          photoDataUrl={photo?.dataUrl}
        />
      </div>

      {/* Photo capture & compression (@kibo-ui/dropzone backed by Base UI button) */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-semibold">{t.reportPhotoTitle}</span>
          <Badge
            variant={photoRequired ? 'outline' : 'secondary'}
            className="text-xs whitespace-normal h-auto py-1 text-left leading-snug max-w-full"
          >
            {photoRequired ? t.reportPhotoRequiredHint : t.reportPhotoOptionalHint}
          </Badge>
        </div>

        {photo ? (
          <figure className="m-0 rounded-lg border border-border overflow-hidden bg-card">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={photo.dataUrl}
                alt={t.reportPhotoTitle}
                className="w-full h-full object-cover block"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPhoto(null)}
                className="absolute top-2 right-2 min-h-[36px] bg-slate-950/85 text-slate-100 border-slate-500 hover:bg-slate-900 active:scale-[0.98]"
              >
                <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.reportRemovePhoto}</span>
              </Button>
            </div>
            <figcaption className="px-3 py-2 text-xs flex flex-col gap-0.5 text-muted-foreground">
              <span>
                {captureMetaPreview}
                {photo.isSamplePhoto ? ' · sample photo (demo)' : ''}
              </span>
              <span className="tabular">
                {photo.width}×{photo.height} · {formatBytesKb(photo.blob.size)} (
                {photo.mimeType.replace('image/', '').toUpperCase()})
              </span>
            </figcaption>
          </figure>
        ) : (
          <div className="flex flex-col gap-2">
            <Dropzone
              accept={{ 'image/*': [] }}
              capture="environment"
              maxFiles={1}
              disabled={compressing}
              onDrop={handleDropFiles}
              onError={() => setPhotoError(t.reportPhotoError)}
              className={
                errors.includes(t.reportValidationPhoto)
                  ? 'border-destructive'
                  : 'border-input bg-background/60 hover:bg-accent/40'
              }
            >
              <DropzoneEmptyState>
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-sm font-semibold">
                    {compressing ? t.reportCompressing : t.reportTakeOrUploadPhoto}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {photoRequired ? t.reportPhotoRequiredHint : t.reportPhotoOptionalHint}
                  </span>
                </div>
              </DropzoneEmptyState>
            </Dropzone>
          </div>
        )}

        {photoError ? (
          <FieldDescription role="alert" className="text-xs font-semibold text-destructive">
            {photoError}
          </FieldDescription>
        ) : null}
      </section>

      {/* Inline validation errors */}
      <div ref={errorsRef}>
        {errors.length > 0 ? (
          <div
            role="alert"
            className="p-3 rounded-lg border text-xs flex flex-col gap-1"
            style={{
              background: 'var(--surface-alt)',
              borderColor: 'var(--status-red)',
              color: 'var(--status-red)'
            }}
          >
            {errors.map((msg) => (
              <span key={msg} className="font-semibold">
                {msg}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <Separator />

      {/* Truthful standalone community preview notice */}
      <p className="m-0 text-[13px] text-muted-foreground leading-snug">
        {locale === 'ta'
          ? "சமூக முன்னோட்டத்தில் இந்தச் சாதனத்தில் மட்டும் சேமிக்கப்பட்டது — நேரடியாகப் புகாரளிக்க 'அதிகாரப்பூர்வமாக புகார் அளிக்க' பகுதியைப் பயன்படுத்தவும்."
          : "Saved on this device during community preview — use 'File officially' to submit directly to the agency."}
      </p>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={compressing || savingDraft || isSubmitting || submitBlockedByDuplicate}
          className="min-h-[44px] px-4 font-semibold text-sm flex-1 active:scale-[0.98]"
          style={
            isOffline
              ? {
                  background: '#CA8A04',
                  color: '#111827',
                  borderColor: '#A16207'
                }
              : undefined
          }
        >
          {isOffline ? (
            <Save size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Check size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{isOffline ? t.reportSaveDraftOfflineBtn : t.reportSubmitBtn}</span>
        </Button>

        {!isOffline ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveDraftClick}
            loading={savingDraft}
            disabled={compressing}
            className="min-h-[44px] px-3.5 font-semibold text-sm active:scale-[0.98]"
          >
            <Save size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{t.reportSaveDraftBtn}</span>
          </Button>
        ) : null}
      </div>
    </form>
  );
}
