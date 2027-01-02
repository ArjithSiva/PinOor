import { useMemo, useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Clock, Info, Map, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { BackButton } from '@/components/shell/AppShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { WardFilterControl } from '@/components/common/WardFilterControl';
import { usePinOor } from '@/lib/PinOorContext';
import { CATEGORIES, STATUS_META, createPinSvg } from '@/lib/pins';
import type { CategoryKey, StatusKey } from '@/types/domain';

const ALL_CATS = Object.keys(CATEGORIES) as CategoryKey[];
const ALL_STATUSES = Object.keys(STATUS_META) as StatusKey[];

export default function ListPage() {
  const {
    t,
    locale,
    selectedWardId,
    selectedWard,
    serverPins,
    archivedPins,
    archiveLoaded,
    archiveLoading,
    loadArchive,
    syncLabel
  } = usePinOor();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | CategoryKey>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | StatusKey>('all');
  const [showArchive, setShowArchive] = useState(false);
  const [listRef] = useAutoAnimate<HTMLDivElement>();

  const handleToggleArchive = () => {
    const next = !showArchive;
    setShowArchive(next);
    if (next && !archiveLoaded) {
      void loadArchive();
    }
  };

  const sourceList = showArchive ? archivedPins : serverPins;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sourceList.filter((item) => {
      if (selectedWardId !== 'all' && item.ward && item.ward !== selectedWard.ward) return false;
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!showArchive && statusFilter === 'all' && item.status === 'rejected') return false;
      if (q) {
        const refText =
          typeof item.officialRef === 'string'
            ? item.officialRef
            : item.officialRef?.referenceId || '';
        const hay = [item.id, item.title, item.description, item.area, item.ward, refText]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catFilter, query, selectedWard.ward, selectedWardId, showArchive, sourceList, statusFilter]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton to="/" />
        <span className="text-[16px] text-[var(--text-muted)]">{syncLabel}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-[28px] font-bold">
          {showArchive
            ? t('Resolved archive (> 30 days)', 'தீர்க்கப்பட்ட காப்பகம் (> 30 நாள்)')
            : t('Issues list', 'புகார்கள் பட்டியல்')}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/map" className="cc-btn">
            <Map size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('View map', 'வரைபடம்')}</span>
          </Link>
          <Link to="/report" className="cc-btn cc-btn-primary">
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Report', 'புகார்')}</span>
          </Link>
        </div>
      </div>

      <section className="cc-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <WardFilterControl />
          <span className="tabular text-[16px] text-[var(--text-muted)]">
            {t(`${filtered.length} shown`, `${filtered.length} புகார்கள்`)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="list-search" className="block text-[17px] font-bold mb-1.5">
              {t('Search', 'தேடு')}
            </label>
            <div className="flex items-center gap-2.5 min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white px-3.5 focus-within:ring-2 focus-within:ring-[#0F5257] focus-within:border-[#0F5257]">
              <Search
                className="size-5 shrink-0 text-[#52606D]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id="list-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 p-0 outline-none focus-visible:outline-none text-[18px] text-[#1A1F24] placeholder:text-[#6B7280]"
                placeholder={t('Street, landmark, or ID', 'தெரு, அடையாளம் அல்லது எண்')}
              />
            </div>
          </div>

          <div>
            <span className="block text-[17px] font-bold mb-1.5">
              {t('Category', 'வகை')}
            </span>
            <Select
              value={catFilter}
              onValueChange={(val) => setCatFilter((val as 'all' | CategoryKey) || 'all')}
            >
              <SelectTrigger
                aria-label={t('Filter by category', 'வகை வடிகட்டி')}
                className="min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white text-[18px] text-[#1A1F24]"
              >
                <SelectValue>
                  {catFilter === 'all'
                    ? t('All categories', 'அனைத்து வகைகளும்')
                    : locale === 'ta'
                      ? CATEGORIES[catFilter].ta
                      : CATEGORIES[catFilter].en}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                <SelectItem value="all">{t('All categories', 'அனைத்து வகைகளும்')}</SelectItem>
                {ALL_CATS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {locale === 'ta' ? CATEGORIES[key].ta : CATEGORIES[key].en}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>

          <div>
            <span className="block text-[17px] font-bold mb-1.5">
              {t('Status', 'நிலை')}
            </span>
            <Select
              value={statusFilter}
              onValueChange={(val) => setStatusFilter((val as 'all' | StatusKey) || 'all')}
            >
              <SelectTrigger
                aria-label={t('Filter by status', 'நிலை வடிகட்டி')}
                className="min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white text-[18px] text-[#1A1F24]"
              >
                <SelectValue>
                  {statusFilter === 'all'
                    ? t('All active', 'அனைத்தும்')
                    : locale === 'ta'
                      ? STATUS_META[statusFilter].ta
                      : STATUS_META[statusFilter].en}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                <SelectItem value="all">{t('All active', 'அனைத்தும்')}</SelectItem>
                {ALL_STATUSES.map((key) => (
                  <SelectItem key={key} value={key}>
                    {locale === 'ta' ? STATUS_META[key].ta : STATUS_META[key].en}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            className={`cc-btn ${showArchive ? 'cc-btn-primary' : ''}`}
            onClick={handleToggleArchive}
            aria-pressed={showArchive}
          >
            <Clock size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {showArchive
                ? t('Showing resolved archive (> 30 days)', 'காப்பகம் காட்டப்படுகிறது (> 30 நாள்)')
                : t('Show resolved archive (> 30 days)', 'காப்பகம் காட்டு (> 30 நாள்)')}
            </span>
          </button>

          <span className="tabular text-[16px] text-[var(--text-muted)]">
            {t(`${filtered.length} shown`, `${filtered.length} புகார்கள்`)}
          </span>
        </div>
      </section>

      <div ref={listRef} className="flex flex-col gap-3">
        {archiveLoading && showArchive ? (
          <div className="cc-card p-6 text-center text-[18px] text-[var(--text-muted)]">
            {t('Loading archived reports...', 'காப்பக புகார்கள் ஏற்றப்படுகிறது...')}
          </div>
        ) : filtered.length === 0 ? (
          <div className="cc-card p-8 flex flex-col items-center text-center gap-3">
            <h2 className="m-0 text-[22px] font-bold">
              {showArchive
                ? t('No archived issues yet', 'காப்பக புகார்கள் இல்லை')
                : t('No matching issues found', 'பொருந்தும் புகார்கள் இல்லை')}
            </h2>
            <p className="m-0 text-[18px] text-[var(--text-muted)] max-w-[520px]">
              {showArchive
                ? t(
                    'Confirmed fixes stay on the active map for 30 days before moving here.',
                    'உறுதிப்படுத்தப்பட்ட தீர்வுகள் 30 நாட்களுக்குப் பின் இங்கு மாற்றப்படும்.'
                  )
                : t(
                    'Try clearing filters, or report a street problem in Pallikaranai.',
                    'வடிகட்டிகளை மாற்றிப் பார்க்கவும் அல்லது புதிய புகார் அளிக்கவும்.'
                  )}
            </p>
            {!showArchive ? (
              <Link to="/report" className="cc-btn cc-btn-primary mt-1">
                <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{t('Report a problem', 'புகார் அளிக்கவும்')}</span>
              </Link>
            ) : null}
          </div>
        ) : (
          filtered.map((item) => (
            <article key={item.id} className="cc-card p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className="shrink-0"
                    dangerouslySetInnerHTML={{
                      __html: createPinSvg(item, { size: 48, hideVoteBadge: true })
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="m-0 text-[20px] font-bold leading-snug text-[var(--text)]">
                      {item.title}
                    </h2>
                    <p className="m-0 text-[16px] text-[var(--text-muted)] mt-0.5">
                      {item.ward} · {item.area} · {item.date}
                    </p>
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
                <span className="tabular text-[17px]">
                  <strong>{item.votes}</strong> {t('residents support', 'பேர் ஆதரவு')}
                </span>
                <Link to={`/pins/${encodeURIComponent(item.id)}`} className="cc-btn">
                  <Info size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('Open details', 'விவரம் பார்க்க')}</span>
                </Link>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
