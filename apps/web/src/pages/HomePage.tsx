import { useState } from 'react';
import { HelpCircle, List, Map, Phone, Plus, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WalkthroughModal } from '@/components/help/WalkthroughModal';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { usePinOor } from '@/lib/PinOorContext';

export default function HomePage() {
  const {
    t,
    selectedWardId,
    setSelectedWardId,
    selectedWard,
    serverPins,
    syncLabel,
    refreshNow,
    outbox
  } = usePinOor();
  const [walkOpen, setWalkOpen] = useState(false);

  const wardPins = serverPins.filter(
    (p) => p.ward === selectedWard.ward || !p.ward
  );
  const openCount = wardPins.filter(
    (p) => p.status === 'open' || p.status === 'reopened' || p.status === 'under_appeal'
  ).length;
  const inProgressCount = wardPins.filter((p) => p.status === 'in_progress').length;
  const needsCheckCount = wardPins.filter((p) => p.status === 'awaiting_confirmation').length;
  const confirmedCount = wardPins.filter((p) => p.status === 'confirmed').length;
  const pendingOutbox = outbox.filter((o) => o.status !== 'confirmed').length;

  return (
    <>
      <section className="cc-card p-5 md:p-6 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-[680px]">
            <h1 className="m-0 text-[28px] md:text-[32px] font-bold leading-tight text-[var(--text)]">
              {t(
                'Report a street problem in Pallikaranai',
                'பள்ளிக்கரணையில் தெருப் பிரச்சினையை புகாரளிக்கவும்'
              )}
            </h1>
            <p className="m-0 text-[18px] text-[var(--text-muted)]">
              {t(
                'No login needed. Free for everyone in Wards 190 & 191.',
                'உள்நுழைவு தேவையில்லை. வார்டு 190 & 191 மக்களுக்கு இலவசம்.'
              )}
            </p>
          </div>

          <div className="w-full md:w-[270px] shrink-0">
            <label
              htmlFor="home-ward-select"
              className="block text-[17px] font-bold mb-1.5 text-[var(--text)]"
            >
              {t('Your ward', 'உங்கள் வார்டு')}
            </label>
            <Select
              value={selectedWardId}
              onValueChange={(val) => {
                if (val) setSelectedWardId(String(val));
              }}
            >
              <SelectTrigger
                id="home-ward-select"
                className="min-h-[48px] w-full rounded-[8px] border border-[#D9D2C5] bg-white text-[18px] font-semibold text-[#1A1F24]"
              >
                <SelectValue>
                  {selectedWardId === 'ward-191'
                    ? t('Ward 191 · Jalladianpet', 'வார்டு 191 · ஜல்லடியன்பேட்டை')
                    : t('Ward 190 · Pallikaranai', 'வார்டு 190 · பள்ளிக்கரணை')}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                <SelectItem value="ward-190">
                  {t('Ward 190 · Pallikaranai', 'வார்டு 190 · பள்ளிக்கரணை')}
                </SelectItem>
                <SelectItem value="ward-191">
                  {t('Ward 191 · Jalladianpet', 'வார்டு 191 · ஜல்லடியன்பேட்டை')}
                </SelectItem>
              </SelectPopup>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Link to="/report" className="cc-btn cc-btn-primary">
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Report a problem', 'புகார் அளிக்கவும்')}</span>
          </Link>
          <Link to="/map" className="cc-btn">
            <Map size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('View map', 'வரைபடம் பார்க்க')}</span>
          </Link>
          <Link to="/list" className="cc-btn">
            <List size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Read list', 'பட்டியல் படிக்க')}</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
          <span aria-live="polite" className="text-[16px] text-[var(--text-muted)]">
            {syncLabel}
            {pendingOutbox > 0
              ? ` · ${t(`${pendingOutbox} waiting to send`, `${pendingOutbox} அனுப்ப காத்திருக்கிறது`)}`
              : ''}
          </span>
          <button
            type="button"
            className="cc-btn text-[16px] px-4 py-2"
            onClick={() => void refreshNow()}
          >
            <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Refresh', 'புதுப்பி')}</span>
          </button>
        </div>
      </section>

      <section aria-label={t('Ward counts', 'வார்டு எண்ணிக்கை')} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="cc-card p-4 flex flex-col gap-1">
          <span className="text-[16px] text-[var(--text-muted)]">{t('Open now', 'திறந்தவை')}</span>
          <strong className="tabular text-[30px] leading-tight text-[var(--status-open-text)]">
            {openCount}
          </strong>
          <span className="text-[15px] text-[var(--text-muted)]">{selectedWard.ward}</span>
        </div>
        <div className="cc-card p-4 flex flex-col gap-1">
          <span className="text-[16px] text-[var(--text-muted)]">{t('In progress', 'நடைபெறுபவை')}</span>
          <strong className="tabular text-[30px] leading-tight text-[var(--status-progress-text)]">
            {inProgressCount}
          </strong>
          <span className="text-[15px] text-[var(--text-muted)]">{selectedWard.ward}</span>
        </div>
        <div className="cc-card p-4 flex flex-col gap-1">
          <span className="text-[16px] text-[var(--text-muted)]">{t('Needs check', 'உறுதிப்படுத்தல்')}</span>
          <strong className="tabular text-[30px] leading-tight text-[var(--status-confirm-text)]">
            {needsCheckCount}
          </strong>
          <span className="text-[15px] text-[var(--text-muted)]">{selectedWard.ward}</span>
        </div>
        <div className="cc-card p-4 flex flex-col gap-1">
          <span className="text-[16px] text-[var(--text-muted)]">{t('Fixed (30d)', 'தீர்க்கப்பட்டது')}</span>
          <strong className="tabular text-[30px] leading-tight text-[var(--primary)]">
            {confirmedCount}
          </strong>
          <span className="text-[15px] text-[var(--text-muted)]">{selectedWard.ward}</span>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="cc-card-amber p-5 flex flex-col gap-3">
          <h2 className="m-0 text-[22px] font-bold flex items-center gap-2 text-[var(--text)]">
            <HelpCircle size={22} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('First time using PinOor?', 'முதல் முறை பயன்படுத்துகிறீர்களா?')}</span>
          </h2>
          <p className="m-0 text-[18px] text-[var(--text)]">
            {t(
              'Learn what every pin means and how to report a problem in 4 easy steps.',
              'ஒவ்வொரு பின்னின் அர்த்தத்தையும் 4 எளிய படிகளில் புகார் அளிப்பதையும் அறிந்து கொள்ளுங்கள்.'
            )}
          </p>
          <div className="flex flex-wrap gap-2 mt-auto">
            <button
              type="button"
              className="cc-btn cc-btn-amber"
              onClick={() => setWalkOpen(true)}
            >
              <HelpCircle size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Show walkthrough', 'வழிகாட்டியைக் காட்டு')}</span>
            </button>
            <Link to="/help" className="cc-btn">
              <span>{t('Printable guide', 'அச்சிடும் வழிகாட்டி')}</span>
            </Link>
            <Link to="/pins-explained" className="cc-btn">
              <span>{t('What do pins mean?', 'பின்கள் விளக்கம்')}</span>
            </Link>
          </div>
        </div>

        <div className="cc-card p-5 flex flex-col gap-3">
          <h2 className="m-0 text-[22px] font-bold flex items-center gap-2 text-[var(--text)]">
            <Phone size={22} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Official helplines', 'அதிகாரப்பூர்வ உதவி எண்கள்')}</span>
          </h2>
          <p className="m-0 text-[18px]">
            <strong>GCC Civic:</strong> <a className="text-[var(--primary)] font-bold underline" href="tel:1913">1913</a> ·{' '}
            <strong>GCC WhatsApp:</strong>{' '}
            <a
              className="text-[var(--primary)] font-bold underline"
              href="https://wa.me/919445061913"
              target="_blank"
              rel="noreferrer"
            >
              94450 61913
            </a>
          </p>
          <p className="m-0 text-[18px]">
            <strong>{t('Water', 'குடிநீர்')}:</strong>{' '}
            <a className="text-[var(--primary)] font-bold underline" href="tel:1916">1916</a> ·{' '}
            <strong>{t('Power', 'மின்சாரம்')}:</strong>{' '}
            <a className="text-[var(--primary)] font-bold underline" href="tel:9498794987">94987 94987</a> ·{' '}
            <strong>{t('Emergency', 'அவசரம்')}:</strong>{' '}
            <a className="text-[var(--primary)] font-bold underline" href="tel:112">112</a>
          </p>
          <div className="mt-auto">
            <Link to="/contacts" className="cc-btn">
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('View all contacts', 'அனைத்து தொடர்புகளும்')}</span>
            </Link>
          </div>
        </div>
      </section>

      <WalkthroughModal open={walkOpen} onOpenChange={setWalkOpen} />
    </>
  );
}
