import { BarChart3, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackButton } from '@/components/shell/AppShell';
import { WardFilterControl } from '@/components/common/WardFilterControl';
import { usePinOor } from '@/lib/PinOorContext';
import { CATEGORIES } from '@/lib/pins';
import type { CategoryKey } from '@/types/domain';

export default function SummaryPage() {
  const { t, locale, selectedWardId, selectedWard, serverPins, showToast } = usePinOor();

  const wardPins =
    selectedWardId === 'all'
      ? serverPins
      : serverPins.filter(
          (p) => p.ward === selectedWard.ward || !p.ward
        );
  const wardHeading =
    selectedWardId === 'all'
      ? t('Wards 190 & 191', 'வார்டு 190 & 191')
      : selectedWard.ward;

  const openPins = wardPins.filter(
    (p) => p.status === 'open' || p.status === 'reopened' || p.status === 'under_appeal'
  );
  const inProgressPins = wardPins.filter((p) => p.status === 'in_progress');
  const confirmedPins = wardPins.filter((p) => p.status === 'confirmed');

  const countsByCat = new Map<CategoryKey, number>();
  for (const p of wardPins) {
    countsByCat.set(p.category, (countsByCat.get(p.category) || 0) + 1);
  }
  const sortedCats = Array.from(countsByCat.entries()).sort((a, b) => b[1] - a[1]);
  const maxCount = Math.max(1, sortedCats[0]?.[1] ?? 1);

  const oldestOpen = [...openPins]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const copySummary = async () => {
    const lines = [
      `PinOor Ward Summary — ${selectedWardId === 'all' ? 'Wards 190 & 191 (Pallikaranai)' : selectedWard.shortLabel}`,
      `Open: ${openPins.length} | In progress: ${inProgressPins.length} | Confirmed (30d): ${confirmedPins.length}`,
      sortedCats.length > 0
        ? `Top categories: ${sortedCats
            .slice(0, 4)
            .map(([k, v]) => `${CATEGORIES[k].en} (${v})`)
            .join(', ')}`
        : 'No reported issues yet.',
      oldestOpen[0] ? `Oldest open: ${oldestOpen[0].id} — ${oldestOpen[0].title}` : '',
      '(Independent community tracker — not official records)'
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast(t('Ward summary copied.', 'வார்டு சுருக்கம் நகலெடுக்கப்பட்டது.'));
    } catch {
      showToast(t('Could not copy automatically.', 'நகலெடுக்க முடியவில்லை.'));
    }
  };

  return (
    <>
      <BackButton to="/" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-[28px] font-bold">
          {t('Ward summary', 'வார்டு சுருக்கம்')} · {wardHeading}
        </h1>
        <button type="button" className="cc-btn cc-btn-primary" onClick={() => void copySummary()}>
          <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Copy summary', 'சுருக்கத்தை நகலெடு')}</span>
        </button>
      </div>

      <WardFilterControl />

      <p className="m-0 text-[17px] text-[var(--text-muted)]">
        {t(
          'Live counts from the shared database (not official government records). Resolved pins stay on the map for 30 days, then move to the List archive.',
          'பொது தரவுத்தள எண்ணிக்கை (அரசு பதிவு அல்ல). தீர்க்கப்பட்டவை 30 நாட்களுக்குப் பின் காப்பகத்திற்கு செல்லும்.'
        )}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="cc-card p-4">
          <span className="text-[16px] text-[var(--text-muted)]">{t('Open', 'திறந்தவை')}</span>
          <strong className="block tabular text-[32px] text-[var(--status-open-text)]">
            {openPins.length}
          </strong>
        </div>
        <div className="cc-card p-4">
          <span className="text-[16px] text-[var(--text-muted)]">{t('In progress', 'நடைபெறுபவை')}</span>
          <strong className="block tabular text-[32px] text-[var(--status-progress-text)]">
            {inProgressPins.length}
          </strong>
        </div>
        <div className="cc-card p-4">
          <span className="text-[16px] text-[var(--text-muted)]">{t('Confirmed (30d)', 'உறுதிசெய்யப்பட்டது')}</span>
          <strong className="block tabular text-[32px] text-[var(--status-confirm-text)]">
            {confirmedPins.length}
          </strong>
        </div>
      </div>

      <section className="cc-card p-5 flex flex-col gap-4">
        <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
          <BarChart3 size={22} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Top categories', 'முக்கிய வகைகள்')}</span>
        </h2>

        {sortedCats.length === 0 ? (
          <p className="m-0 text-[17px] text-[var(--text-muted)]">
            {t('No issues recorded in this ward yet.', 'இந்த வார்டில் இன்னும் புகார்கள் பதிவு செய்யப்படவில்லை.')}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {sortedCats.map(([catKey, count], idx) => {
              const pct = Math.max(6, Math.round((count / maxCount) * 100));
              return (
                <div key={catKey} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[17px]">
                    <strong>{locale === 'ta' ? CATEGORIES[catKey].ta : CATEGORIES[catKey].en}</strong>
                    <span className="tabular font-bold">{count}</span>
                  </div>
                  <div className="w-full h-4 rounded-full bg-[var(--surface-soft)] border border-[var(--border)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: idx === 0 ? 'var(--amber)' : 'var(--primary)'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="cc-card p-5 flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold">
          {t('Oldest open issues', 'நீண்ட நாட்களாகத் தீராதவை')}
        </h2>
        {oldestOpen.length === 0 ? (
          <p className="m-0 text-[17px] text-[var(--text-muted)]">
            {t('No unresolved issues right now.', 'தீர்க்கப்படாத புகார்கள் இல்லை.')}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {oldestOpen.map((pin) => (
              <div
                key={pin.id}
                className="cc-card-soft p-4 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <strong className="text-[18px]">{pin.title}</strong>
                  <div className="tabular text-[16px] text-[var(--text-muted)]">
                    {pin.id} · {pin.date} · {pin.votes} {t('support', 'ஆதரவு')}
                  </div>
                </div>
                <Link to={`/pins/${encodeURIComponent(pin.id)}`} className="cc-btn">
                  <span>{t('View', 'பார்க்க')}</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
