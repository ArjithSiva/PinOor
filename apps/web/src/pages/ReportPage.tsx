import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  Crosshair,
  Shield,
  ThumbsUp,
  Trash2,
  Upload
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Dropzone, DropzoneEmptyState } from '@/components/ui/dropzone';
import { BackButton } from '@/components/shell/AppShell';
import { CategoryIcon } from '@/components/common/CategoryIcon';
import { PortalHandoffSheet } from '@/components/pin/PortalHandoffSheet';
import { usePinOor } from '@/lib/PinOorContext';
import { CATEGORIES, CATEGORY_MEANINGS, createReportPinSvg } from '@/lib/pins';
import { findNearbyDuplicates, formatCaptureMeta } from '@/lib/geo';
import {
  compressImageFile,
  formatBytesKb,
  isPhotoRequiredCategory
} from '@/lib/photoCompress';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';
import { SOUTH_CHENNAI_WARDS } from '@/data/southChennaiWards';
import { escapeHtmlAttr } from '@/lib/utils';
import type { CategoryKey, Complaint } from '@/types/domain';

const ALL_CATS = Object.keys(CATEGORIES) as CategoryKey[];
const WARD_190 = SOUTH_CHENNAI_WARDS.find((w) => w.id === 'ward-190')!;
const WARD_191 = SOUTH_CHENNAI_WARDS.find((w) => w.id === 'ward-191')!;
const BOTH_WARDS_BOUNDS: [[number, number], [number, number]] = [
  [12.900, 80.184],
  [12.970, 80.238]
];

export default function ReportPage() {
  const {
    t,
    locale,
    selectedWard,
    serverPins,
    submitReport,
    supportPin,
    myDetails,
    saveMyDetails,
    showToast
  } = usePinOor();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [category, setCategory] = useState<CategoryKey>('pothole');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Location state
  const [lat, setLat] = useState<number>(selectedWard.center[0]);
  const [lng, setLng] = useState<number>(selectedWard.center[1]);
  const [accuracyMeters, setAccuracyMeters] = useState<number | undefined>(undefined);
  const [locationUnverified, setLocationUnverified] = useState(true);
  const [locating, setLocating] = useState(false);

  // Photo state (binary Blob for IndexedDB outbox)
  const [photoBlob, setPhotoBlob] = useState<Blob | undefined>(undefined);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>(undefined);
  const [photoFile, setPhotoFile] = useState<File | undefined>(undefined);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Duplicate override
  const [ignoreDuplicate, setIgnoreDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedPin, setSubmittedPin] = useState<Complaint | null>(null);

  // Local-only optional contact details
  const [localName, setLocalName] = useState(myDetails.name);
  const [localStreet, setLocalStreet] = useState(myDetails.street);

  // Mini Leaflet map refs for Step 2
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinMarkerRef = useRef<L.Marker | null>(null);

  const wardCheck = useMemo(() => lookupWardFromCoordinates(lat, lng), [lat, lng]);
  const inWard190Or191 = wardCheck.id === 'ward-190' || wardCheck.id === 'ward-191';

  const duplicates = useMemo(
    () => findNearbyDuplicates(serverPins, category, lat, lng),
    [category, lat, lng, serverPins]
  );
  const topDuplicate = duplicates[0];
  const photoRequired = isPhotoRequiredCategory(category);

  // Sync default pin when ward changes and user hasn't picked GPS
  useEffect(() => {
    if (locationUnverified && !accuracyMeters) {
      setLat(selectedWard.center[0]);
      setLng(selectedWard.center[1]);
    }
  }, [accuracyMeters, locationUnverified, selectedWard]);

  // Mount/unmount Step 2 Leaflet map showing BOTH Ward 190 & Ward 191 boundaries
  useEffect(() => {
    if (step !== 2 || !mapElRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [12.934, 80.210],
      zoom: 13,
      minZoom: 12,
      maxZoom: 19,
      maxBounds: BOTH_WARDS_BOUNDS,
      maxBoundsViscosity: 0.7,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      noWrap: true
    }).addTo(map);

    const poly190 = L.polygon(
      WARD_190.polygon.map(([plng, plat]) => [plat, plng] as [number, number]),
      {
        color: '#0F5257',
        weight: 2.5,
        dashArray: '6 5',
        fillColor: '#0F5257',
        fillOpacity: 0.07,
        interactive: false
      }
    ).addTo(map);

    const poly191 = L.polygon(
      WARD_191.polygon.map(([plng, plat]) => [plat, plng] as [number, number]),
      {
        color: '#9A6300',
        weight: 2.5,
        dashArray: '6 5',
        fillColor: '#F2A93B',
        fillOpacity: 0.11,
        interactive: false
      }
    ).addTo(map);

    L.marker([12.954, 80.210], {
      interactive: false,
      icon: L.divIcon({
        className: 'pinor-div-icon',
        html: `<div style="transform:translate(-50%,-50%);background:#FFFFFF;border:1px solid #0F5257;color:#0F5257;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;">${escapeHtmlAttr(t('Ward 190', 'வார்டு 190'))}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }).addTo(map);

    L.marker([12.916, 80.210], {
      interactive: false,
      icon: L.divIcon({
        className: 'pinor-div-icon',
        html: `<div style="transform:translate(-50%,-50%);background:#FFFFFF;border:1px solid #9A6300;color:#5C3D00;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;">${escapeHtmlAttr(t('Ward 191', 'வார்டு 191'))}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }).addTo(map);

    map.fitBounds(poly190.getBounds().extend(poly191.getBounds()), { padding: [20, 20], animate: false });

    const pinIcon = L.divIcon({
      className: 'pinor-div-icon',
      html: `<div style="transform:translate(-50%,-92%);">${createReportPinSvg()}</div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });

    const marker = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(map);
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      setLat(pos.lat);
      setLng(pos.lng);
      setAccuracyMeters(undefined);
      setLocationUnverified(true);
      setIgnoreDuplicate(false);
    });
    pinMarkerRef.current = marker;

    map.on('click', (e: L.LeafletMouseEvent) => {
      setLat(e.latlng.lat);
      setLng(e.latlng.lng);
      marker.setLatLng(e.latlng);
      setAccuracyMeters(undefined);
      setLocationUnverified(true);
      setIgnoreDuplicate(false);
    });

    mapRef.current = map;
    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      pinMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, t]);

  useEffect(() => {
    if (pinMarkerRef.current) {
      pinMarkerRef.current.setLatLng([lat, lng]);
    }
    if (mapRef.current && accuracyMeters !== undefined) {
      mapRef.current.setView([lat, lng], 17, { animate: true });
    }
  }, [accuracyMeters, lat, lng]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      showToast(t('GPS is not supported on this device.', 'இந்தச் சாதனத்தில் GPS இல்லை.'));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setAccuracyMeters(pos.coords.accuracy);
        setLocationUnverified(false);
        setIgnoreDuplicate(false);
      },
      () => {
        setLocating(false);
        showToast(
          t(
            'Could not read GPS location. Tap the map to place the pin manually.',
            'GPS இடத்தை அறிய முடியவில்லை. வரைபடத்தில் தட்டி குறிக்கவும்.'
          )
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePhotoDrop = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const compressed = await compressImageFile(file, 1280, 0.82);
      if (compressed.blob.size > 2 * 1024 * 1024) {
        setPhotoError(
          t(
            'Photo is still over 2 MB after compression. Please pick a smaller image.',
            'புகைப்படம் 2 MB-க்கு மேல் உள்ளது. சிறிய படத்தைத் தேர்ந்தெடுக்கவும்.'
          )
        );
        return;
      }
      setPhotoFile(file);
      setPhotoBlob(compressed.blob);
      setPhotoPreviewUrl(compressed.dataUrl);
    } catch {
      setPhotoError(
        t(
          'Could not process this image. Please choose a JPEG, PNG, or WebP photo.',
          'படத்தை செயலாக்க முடியவில்லை. JPEG, PNG அல்லது WebP படத்தைத் தேர்வு செய்யவும்.'
        )
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (topDuplicate && !ignoreDuplicate) {
      setStep(2);
      showToast(
        t(
          'A similar report already exists nearby. Support it or confirm this is different.',
          'அருகில் இதே புகார் உள்ளது. அதை ஆதரிக்கவும் அல்லது வேறு புகார் என உறுதிப்படுத்தவும்.'
        )
      );
      return;
    }
    setSubmitting(true);
    saveMyDetails({ name: localName.trim(), street: localStreet.trim() });

    const finalTitle =
      title.trim() ||
      `${CATEGORIES[category].en} near ${wardCheck.area || selectedWard.area}`;
    const captureMeta = formatCaptureMeta({
      accuracyMeters,
      capturedAt: new Date().toISOString(),
      locationUnverified,
      photoAttached: Boolean(photoBlob)
    });

    try {
      const entry = await submitReport({
        title: finalTitle,
        category,
        description: description.trim() || finalTitle,
        lat,
        lng,
        accuracyMeters,
        locationUnverified,
        safetyHazard: category === 'hazard',
        photoBlob,
        captureMeta
      });
      setSubmittedPin({
        id: entry.clientRequestId,
        title: finalTitle,
        category,
        department: CATEGORIES[category].department,
        status: 'open',
        lat,
        lng,
        localBody: wardCheck.localBody,
        zone: wardCheck.zone,
        ward: wardCheck.ward,
        area: wardCheck.area,
        date: new Date().toISOString().slice(0, 10),
        ageDays: 0,
        votes: 1,
        overdue: false,
        safetyHazard: category === 'hazard',
        locationUnverified,
        photoMode: photoBlob ? 'before' : 'none',
        captureMeta,
        evidence: photoPreviewUrl ? [{ kind: 'before', url: photoPreviewUrl, captureMeta }] : undefined,
        description: description.trim() || finalTitle,
        events: []
      });
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    t('1. What', '1. என்ன'),
    t('2. Where', '2. எங்கே'),
    t('3. Photo', '3. புகைப்படம்'),
    t('4. Confirm', '4. உறுதிப்படுத்து')
  ];

  if (submittedPin) {
    return (
      <>
        <section className="cc-card-teal p-5 md:p-6 flex flex-col gap-3">
          <h1 className="m-0 text-[26px] md:text-[30px] font-bold flex items-center gap-2 text-[var(--primary)]">
            <Check size={28} strokeWidth={2.2} aria-hidden="true" />
            <span>{t('Report saved & queued to send!', 'புகார் சேமிக்கப்பட்டது!')}</span>
          </h1>
          <p className="m-0 text-[18px] text-[var(--text)]">
            {t(
              'Want official action faster? Use 1 tap below to send this same report to GCC / CMWSSB / TNPDCL with zero re-typing.',
              'அரசு நடவடிக்கைக்கு, மீண்டும் தட்டச்சு செய்யாமல் கீழே ஒரு தட்டில் அதிகாரப்பூர்வ தளத்தில் அனுப்பவும்.'
            )}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link to="/my-reports" className="cc-btn cc-btn-primary">
              <span>{t('View My Reports', 'என் புகார்களைப் பார்')}</span>
            </Link>
            <Link to="/map" className="cc-btn">
              <span>{t('Back to Map', 'வரைபடம் செல்')}</span>
            </Link>
          </div>
        </section>

        <PortalHandoffSheet pin={submittedPin} canEditRef={false} compact />
      </>
    );
  }

  return (
    <>
      <BackButton to="/" />
      <h1 className="m-0 text-[28px] font-bold">
        {t('Report a problem', 'புகார் அளிக்கவும்')}
      </h1>

      {/* 4-Step Progress Bar */}
      <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label={t('Report steps', 'புகார் படிகள்')}>
        {stepLabels.map((label, idx) => {
          const n = (idx + 1) as 1 | 2 | 3 | 4;
          const active = step === n;
          const done = step > n;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStep(n)}
              className={`min-h-[48px] px-2 py-2 rounded-[var(--radius-sm)] border text-[15px] font-bold cursor-pointer transition-colors duration-150 ${
                active
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : done
                    ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Step 1: What */}
      {step === 1 ? (
        <section className="cc-card p-5 flex flex-col gap-4">
          <div>
            <h2 className="m-0 text-[22px] font-bold">
              {t('What is the problem?', 'பிரச்சினை என்ன?')}
            </h2>
            <p className="m-0 text-[17px] text-[var(--text-muted)] mt-0.5">
              {t('Tap the category that matches best.', 'பொருந்தும் வகையைத் தட்டவும்.')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ALL_CATS.map((key) => {
              const selected = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  aria-pressed={selected}
                  className={`flex flex-col items-start gap-1.5 min-h-[96px] p-4 rounded-[var(--radius-md)] border text-left cursor-pointer transition-colors duration-150 ${
                    selected
                      ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-soft)]'
                  }`}
                >
                  <CategoryIcon category={key} size={26} />
                  <strong className="text-[19px]">
                    {locale === 'ta' ? CATEGORIES[key].ta : CATEGORIES[key].en}
                  </strong>
                  <span className="text-[15px] text-[var(--text-muted)] font-normal">
                    {locale === 'ta' ? CATEGORY_MEANINGS[key].ta : CATEGORY_MEANINGS[key].en}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="cc-btn cc-btn-primary w-full"
            onClick={() => setStep(2)}
          >
            <span>{t('Next: Choose location', 'அடுத்து: இடம் தேர்வு')}</span>
          </button>
        </section>
      ) : null}

      {/* Step 2: Where */}
      {step === 2 ? (
        <section className="cc-card p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="m-0 text-[22px] font-bold">
                {t('Where is this problem?', 'இந்தப் பிரச்சினை எங்கே உள்ளது?')}
              </h2>
              <p className="m-0 text-[16px] text-[var(--text-muted)]">
                {t(
                  'Tap the map or drag the pin. PinOor auto-detects Ward 190 or Ward 191.',
                  'வரைபடத்தில் தட்டி அல்லது பின்னை நகர்த்தவும். வார்டு தானாக கண்டறியப்படும்.'
                )}
              </p>
            </div>
          </div>

          {/* Quick-jump pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="cc-btn cc-btn-primary text-[16px] min-h-[44px]"
              disabled={locating}
              onClick={handleUseGps}
            >
              <Crosshair size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {locating
                  ? t('Getting GPS...', 'GPS தேடுகிறது...')
                  : t('Use My GPS', 'என் GPS')}
              </span>
            </button>
            <button
              type="button"
              className="cc-btn text-[16px] min-h-[44px]"
              onClick={() => {
                setLat(WARD_190.center[0]);
                setLng(WARD_190.center[1]);
                setAccuracyMeters(undefined);
                setLocationUnverified(true);
                setIgnoreDuplicate(false);
                mapRef.current?.setView(WARD_190.center, 15, { animate: true });
              }}
            >
              {t('Jump to Ward 190', 'வார்டு 190')}
            </button>
            <button
              type="button"
              className="cc-btn text-[16px] min-h-[44px]"
              onClick={() => {
                setLat(WARD_191.center[0]);
                setLng(WARD_191.center[1]);
                setAccuracyMeters(undefined);
                setLocationUnverified(true);
                setIgnoreDuplicate(false);
                mapRef.current?.setView(WARD_191.center, 15, { animate: true });
              }}
            >
              {t('Jump to Ward 191', 'வார்டு 191')}
            </button>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--border-strong)] overflow-hidden">
            <div
              ref={mapElRef}
              className="w-full h-[300px] md:h-[360px]"
              aria-label={t('Select report location map', 'இடத் தேர்வு வரைபடம்')}
            />
          </div>

          {/* Live auto-detected ward confirmation chip */}
          {inWard190Or191 ? (
            <div className="cc-card-teal p-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-bold text-[17px] text-[var(--primary)]">
                <Check size={18} strokeWidth={2} aria-hidden="true" />
                <span>
                  {t(
                    `Detected: ${wardCheck.ward} — ${wardCheck.area}`,
                    `கண்டறியப்பட்டது: ${wardCheck.id === 'ward-191' ? 'வார்டு 191 — ஜல்லடியன்பேட்டை / பள்ளிக்கரணை' : 'வார்டு 190 — பள்ளிக்கரணை'}`
                  )}
                </span>
              </span>
              <span className="text-[14px] text-[var(--text-muted)] tabular">
                {lat.toFixed(5)}, {lng.toFixed(5)}
                {typeof accuracyMeters === 'number'
                  ? ` · ±${Math.round(accuracyMeters)} m`
                  : ` · ${t('Manual pin', 'கையால் குறித்தது')}`}
              </span>
            </div>
          ) : null}

          {!inWard190Or191 ? (
            <div className="cc-card-danger p-4 flex flex-col gap-2.5">
              <strong className="flex items-center gap-2 text-[18px]">
                <AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {t(
                    'This pin is outside Ward 190 & Ward 191',
                    'இந்த பின் வார்டு 190 & 191 எல்லைக்கு வெளியே உள்ளது'
                  )}
                </span>
              </strong>
              <p className="m-0 text-[16px]">
                {t(
                  'PinOor currently accepts reports inside Pallikaranai Wards 190 & 191. Jump back to either ward below.',
                  'தற்போது பள்ளிக்கரணை வார்டு 190 & 191-க்குள் மட்டுமே புகார்கள் ஏற்கப்படுகின்றன.'
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="cc-btn text-[16px] min-h-[44px]"
                  onClick={() => {
                    setLat(WARD_190.center[0]);
                    setLng(WARD_190.center[1]);
                    setAccuracyMeters(undefined);
                    setLocationUnverified(true);
                    mapRef.current?.setView(WARD_190.center, 15, { animate: true });
                  }}
                >
                  {t('Move to Ward 190', 'வார்டு 190-க்கு செல்')}
                </button>
                <button
                  type="button"
                  className="cc-btn text-[16px] min-h-[44px]"
                  onClick={() => {
                    setLat(WARD_191.center[0]);
                    setLng(WARD_191.center[1]);
                    setAccuracyMeters(undefined);
                    setLocationUnverified(true);
                    mapRef.current?.setView(WARD_191.center, 15, { animate: true });
                  }}
                >
                  {t('Move to Ward 191', 'வார்டு 191-க்கு செல்')}
                </button>
              </div>
            </div>
          ) : null}

          {topDuplicate ? (
            <div className="cc-card-amber p-4 flex flex-col gap-3">
              <h3 className="m-0 text-[19px] font-bold flex items-center gap-2">
                <AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {t(
                    `Similar report exists ${topDuplicate.distanceMeters} m away`,
                    `${topDuplicate.distanceMeters} மீ தொலைவில் இதே புகார் உள்ளது`
                  )}
                </span>
              </h3>
              <p className="m-0 text-[17px]">
                <strong>{topDuplicate.complaint.title}</strong> ({topDuplicate.complaint.votes}{' '}
                {t('support', 'ஆதரவு')})
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="cc-btn cc-btn-primary"
                  onClick={async () => {
                    const res = await supportPin(topDuplicate.complaint.id);
                    if (res.ok) {
                      showToast(t('Supported existing pin.', 'ஏற்கனவே உள்ள புகாருக்கு ஆதரவு அளிக்கப்பட்டது.'));
                      navigate(`/pins/${encodeURIComponent(topDuplicate.complaint.id)}`);
                    } else if (res.error) {
                      showToast(res.error);
                    }
                  }}
                >
                  <ThumbsUp size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('Support existing pin instead', 'ஏற்கனவே உள்ள புகாருக்கு ஆதரவு')}</span>
                </button>
                <Link
                  to={`/pins/${encodeURIComponent(topDuplicate.complaint.id)}`}
                  className="cc-btn"
                >
                  <span>{t('View pin', 'பின்னைப் பார்')}</span>
                </Link>
              </div>
              <button
                type="button"
                aria-pressed={ignoreDuplicate}
                onClick={() => setIgnoreDuplicate((v) => !v)}
                className={`cc-btn self-start text-[16px] ${ignoreDuplicate ? 'cc-btn-primary' : ''}`}
              >
                <Check size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {ignoreDuplicate
                    ? t('Confirmed: this is a different issue', 'உறுதி: இது வேறு பிரச்சினை')
                    : t('This is a different issue', 'இது வேறு பிரச்சினை')}
                </span>
              </button>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <button type="button" className="cc-btn" onClick={() => setStep(1)}>
              <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Previous', 'முந்தைய')}</span>
            </button>
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              disabled={Boolean(topDuplicate && !ignoreDuplicate)}
              onClick={() => setStep(3)}
            >
              <span>{t('Next: Add photo', 'அடுத்து: புகைப்படம்')}</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 3: Photo & Short Note */}
      {step === 3 ? (
        <section className="cc-card p-5 flex flex-col gap-4">
          <h2 className="m-0 text-[22px] font-bold">
            {t('Add a clear photo', 'தெளிவான புகைப்படம் சேர்க்கவும்')}
          </h2>

          {photoPreviewUrl && photoBlob ? (
            <div className="flex flex-col gap-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border)] overflow-hidden bg-[var(--surface-soft)]">
                <img
                  src={photoPreviewUrl}
                  alt={t('Selected report photo preview', 'தேர்ந்தெடுத்த புகைப்படம்')}
                  className="w-full max-h-[320px] object-cover block"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[16px] text-[var(--text-muted)] tabular">
                  {t(
                    `Ready (${formatBytesKb(photoBlob.size)}, EXIF stripped)`,
                    `தயார் (${formatBytesKb(photoBlob.size)}, EXIF நீக்கப்பட்டது)`
                  )}
                </span>
                <button
                  type="button"
                  className="cc-btn cc-btn-danger"
                  onClick={() => {
                    setPhotoBlob(undefined);
                    setPhotoPreviewUrl(undefined);
                    setPhotoFile(undefined);
                  }}
                >
                  <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('Remove photo', 'புகைப்படத்தை நீக்கு')}</span>
                </button>
              </div>
            </div>
          ) : (
            <Dropzone
              accept={{ 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] }}
              maxFiles={1}
              capture="environment"
              src={photoFile ? [photoFile] : undefined}
              onDrop={(accepted) => void handlePhotoDrop(accepted)}
              onError={(err) => setPhotoError(err.message)}
              disabled={photoBusy}
              className="border-2 border-dashed border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text)] min-h-[180px] p-6"
            >
              <DropzoneEmptyState>
                <div className="flex flex-col items-center gap-2 text-center">
                  <Camera size={34} strokeWidth={1.75} aria-hidden="true" className="text-[var(--primary)]" />
                  <strong className="text-[19px]">
                    {photoBusy
                      ? t('Compressing photo...', 'புகைப்படம் சுருக்கப்படுகிறது...')
                      : t('Take a photo or choose from phone', 'புகைப்படம் எடுக்கவும் அல்லது தேர்வு செய்யவும்')}
                  </strong>
                  <span className="text-[16px] text-[var(--text-muted)]">
                    {t('Maximum 2 MB · JPEG, PNG, or WebP', 'அதிகபட்சம் 2 MB · JPEG, PNG, WebP')}
                  </span>
                  <span className="cc-btn cc-btn-primary mt-1 text-[16px]">
                    <Upload size={18} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t('Choose photo', 'புகைப்படம் தேர்வு')}</span>
                  </span>
                </div>
              </DropzoneEmptyState>
            </Dropzone>
          )}

          {photoError ? (
            <p className="m-0 text-[16px] font-semibold text-[var(--status-open-text)]">
              {photoError}
            </p>
          ) : null}

          <div className="cc-card-teal p-4 flex flex-col gap-1">
            <strong className="flex items-center gap-2 text-[17px]">
              <Shield size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Your privacy is protected', 'உங்கள் தனியுரிமை பாதுகாக்கப்படுகிறது')}</span>
            </strong>
            <p className="m-0 text-[16px]">
              {t(
                'Location metadata (EXIF/GPS) inside your photo is removed automatically before saving.',
                'புகைப்படத்தில் உள்ள இடம் சார்ந்த மெட்டாடேட்டா தானாக நீக்கப்படும்.'
              )}
            </p>
          </div>

          {!photoRequired ? (
            <p className="m-0 text-[16px] text-[var(--text-muted)]">
              {t(
                'Photo is optional for Water supply and Power cut reports.',
                'குடிநீர் மற்றும் மின்வெட்டு புகார்களுக்கு புகைப்படம் கட்டாயமில்லை.'
              )}
            </p>
          ) : null}

          <div>
            <label htmlFor="report-title" className="block text-[17px] font-bold mb-1.5">
              {t('Short title', 'சுருக்கமான தலைப்பு')}
            </label>
            <input
              id="report-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cc-input"
              placeholder={t(
                'Example: Deep pothole near Oil Mill bus stop',
                'உதாரணம்: ஆயில் மில் பேருந்து நிறுத்தம் அருகே குழி'
              )}
            />
          </div>

          <div>
            <label htmlFor="report-desc" className="block text-[17px] font-bold mb-1.5">
              {t('Landmark or note (optional)', 'குறிப்பு / அடையாளம் (விருப்பம்)')}
            </label>
            <textarea
              id="report-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cc-textarea"
              placeholder={t(
                'Opposite school gate, blocking left lane.',
                'பள்ளி வாயில் எதிரே, இடது பக்கம்.'
              )}
            />
          </div>

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <button type="button" className="cc-btn" onClick={() => setStep(2)}>
              <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Previous', 'முந்தைய')}</span>
            </button>
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => setStep(4)}
            >
              <span>{t('Next: Review & send', 'அடுத்து: சரிபார் & அனுப்பு')}</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 4: Confirm */}
      {step === 4 ? (
        <section className="cc-card p-5 flex flex-col gap-4">
          <h2 className="m-0 text-[22px] font-bold">
            {t('Check your report before sending', 'அனுப்பும் முன் சரிபார்க்கவும்')}
          </h2>

          <div className="cc-card-soft p-4 flex flex-col gap-1.5 text-[18px]">
            <p className="m-0">
              <strong>{t('Problem:', 'பிரச்சினை:')}</strong>{' '}
              {locale === 'ta' ? CATEGORIES[category].ta : CATEGORIES[category].en}
            </p>
            <p className="m-0">
              <strong>{t('Title:', 'தலைப்பு:')}</strong>{' '}
              {title.trim() || `${CATEGORIES[category].en} near ${wardCheck.area || selectedWard.area}`}
            </p>
            <p className="m-0">
              <strong>{t('Ward:', 'வார்டு:')}</strong> {wardCheck.ward} · {wardCheck.area}
            </p>
            <p className="m-0">
              <strong>{t('Photo:', 'புகைப்படம்:')}</strong>{' '}
              {photoBlob
                ? t(
                    `1 photo ready (${formatBytesKb(photoBlob.size)}, EXIF stripped)`,
                    `1 புகைப்படம் தயார் (${formatBytesKb(photoBlob.size)})`
                  )
                : t('No photo attached', 'புகைப்படம் இல்லை')}
            </p>
          </div>

          <div className="cc-card p-4 flex flex-col gap-3">
            <div>
              <strong className="text-[18px] block">
                {t('Optional: My details for official filing (stays on this phone ONLY)', 'விருப்பம்: அரசு புகாருக்கான விவரம் (இந்தத் தொலைபேசியில் மட்டுமே)')}
              </strong>
              <span className="text-[15px] text-[var(--text-muted)]">
                {t(
                  'Never uploaded to PinOor servers. Used only to pre-fill your GCC WhatsApp message.',
                  'PinOor சேவையகத்தில் சேமிக்கப்படாது.'
                )}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                className="cc-input"
                aria-label={t('Your name (optional, local only)', 'உங்கள் பெயர் (விருப்பம்)')}
                placeholder={t('Your name (optional)', 'உங்கள் பெயர் (விருப்பம்)')}
              />
              <input
                type="text"
                value={localStreet}
                onChange={(e) => setLocalStreet(e.target.value)}
                className="cc-input"
                aria-label={t('Street / landmark (optional, local only)', 'தெரு / அடையாளம் (விருப்பம்)')}
                placeholder={t('Street / landmark (optional)', 'தெரு / அடையாளம் (விருப்பம்)')}
              />
            </div>
          </div>

          <div className="cc-card-amber p-4 text-[16px]">
            {t(
              'No internet right now? Your report is saved safely on this phone as “Waiting to send” and sent automatically when online.',
              'இணையம் இல்லையா? உங்கள் புகார் “அனுப்ப காத்திருக்கிறது” என தொலைபேசியில் சேமிக்கப்பட்டு பின்னர் தானாக அனுப்பப்படும்.'
            )}
          </div>

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <button type="button" className="cc-btn" onClick={() => setStep(3)}>
              <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Edit', 'திருத்து')}</span>
            </button>
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              disabled={submitting}
              onClick={() => void handleSubmit()}
            >
              <Check size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {submitting
                  ? t('Saving...', 'சேமிக்கிறது...')
                  : t('Send report', 'புகார் அனுப்பு')}
              </span>
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
