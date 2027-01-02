import { usePinOor, type WardFilterId } from '@/lib/PinOorContext';

interface WardFilterControlProps {
  className?: string;
}

export function WardFilterControl({ className = '' }: WardFilterControlProps) {
  const { selectedWardId, setSelectedWardId, t } = usePinOor();

  const options: Array<{ id: WardFilterId; label: string; ariaLabel: string }> = [
    {
      id: 'all',
      label: t('All Wards (190 & 191)', 'அனைத்து வார்டுகள் (190 & 191)'),
      ariaLabel: t('Show both Ward 190 and Ward 191', 'வார்டு 190 மற்றும் 191 இரண்டையும் காட்டு')
    },
    {
      id: 'ward-190',
      label: t('Ward 190', 'வார்டு 190'),
      ariaLabel: t('Filter to Ward 190 Pallikaranai', 'வார்டு 190 பள்ளிக்கரணை மட்டும்')
    },
    {
      id: 'ward-191',
      label: t('Ward 191', 'வார்டு 191'),
      ariaLabel: t('Filter to Ward 191 Jalladianpet', 'வார்டு 191 ஜல்லடியன்பேட்டை மட்டும்')
    }
  ];

  return (
    <div
      role="group"
      aria-label={t('Ward filter', 'வார்டு வடிகட்டி')}
      className={`inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-soft)] p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = selectedWardId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            onClick={() => setSelectedWardId(opt.id)}
            className={`min-h-[44px] px-3.5 py-2 rounded-[8px] border text-[16px] font-bold leading-tight cursor-pointer transition-colors duration-150 whitespace-nowrap ${
              active
                ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                : 'bg-transparent border-transparent text-[var(--text)] hover:bg-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
