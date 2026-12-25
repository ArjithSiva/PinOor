import { Camera, CameraOff, CheckCircle2 } from 'lucide-react';
import type { Complaint, Locale } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';

interface SamplePhotoFrameProps {
  mode: 'before' | 'after' | 'none';
  issue: Complaint;
  locale: Locale;
  beforeLabel: string;
  afterLabel: string;
  noPhotoLabel: string;
}

export function SamplePhotoFrame({
  mode,
  issue,
  locale,
  beforeLabel,
  afterLabel,
  noPhotoLabel
}: SamplePhotoFrameProps) {
  const cat = CATEGORIES[issue.category];
  const catLabel = locale === 'ta' ? cat.ta : cat.en;

  if (mode === 'none') {
    return (
      <div
        className="max-h-[140px] rounded-lg px-3.5 py-3 flex items-center gap-3 text-[13px]"
        style={{
          background: 'var(--surface-alt)',
          color: 'var(--text-muted)'
        }}
        role="img"
        aria-label={noPhotoLabel}
      >
        <CameraOff size={18} strokeWidth={1.75} className="shrink-0 opacity-70" aria-hidden="true" />
        <div className="min-w-0 flex flex-col gap-0.5">
          <span className="font-semibold text-foreground">{noPhotoLabel}</span>
          <span className="truncate">{issue.captureMeta}</span>
        </div>
      </div>
    );
  }

  const isAfter = mode === 'after';
  const label = isAfter ? afterLabel : beforeLabel;
  const matchedEvidence = issue.evidence?.find((ev) => ev.kind === mode && ev.url);

  if (matchedEvidence?.url) {
    return (
      <figure className="m-0 flex flex-col gap-1.5">
        <div className="relative h-[136px] max-h-[140px] w-full rounded-lg overflow-hidden bg-secondary">
          <img
            src={matchedEvidence.url}
            alt={`${label} · ${catLabel}`}
            className="w-full h-full object-cover block"
          />
          <span
            className="absolute left-2 bottom-2 px-2 py-0.5 rounded-md text-[12px] font-semibold"
            style={{ background: 'rgba(7, 13, 22, 0.82)', color: '#F8FAFC' }}
          >
            {label}
          </span>
        </div>
        <figcaption className="text-[12px] text-muted-foreground leading-snug">
          {matchedEvidence.captureMeta || issue.captureMeta}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="m-0 flex flex-col gap-1.5">
      <div
        className="h-[104px] max-h-[140px] w-full rounded-lg px-4 flex flex-col items-center justify-center gap-1.5 text-center border border-dashed"
        style={{
          background: 'var(--surface-alt)',
          borderColor: 'var(--border)'
        }}
        role="img"
        aria-label={`${label} · ${catLabel} sample placeholder`}
      >
        {isAfter ? (
          <CheckCircle2
            size={20}
            strokeWidth={1.75}
            style={{ color: 'var(--status-green)' }}
            className="opacity-85"
            aria-hidden="true"
          />
        ) : (
          <Camera
            size={20}
            strokeWidth={1.75}
            className="text-muted-foreground opacity-80"
            aria-hidden="true"
          />
        )}
        <span className="text-[13px] font-semibold text-foreground leading-none">
          {label} · {catLabel}
        </span>
        <span className="text-[12px] text-muted-foreground leading-none">
          {locale === 'ta' ? 'மாதிரிப் படம் — அதிகாரப்பூர்வ பதிவு அல்ல' : 'Sample placeholder — no photo uploaded'}
        </span>
      </div>
      <figcaption className="text-[12px] text-muted-foreground leading-snug">
        {issue.captureMeta}
      </figcaption>
    </figure>
  );
}
