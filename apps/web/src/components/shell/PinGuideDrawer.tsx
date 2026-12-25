import type { CategoryKey, Complaint, Locale, StatusKey, ThemeMode } from '@/types/domain';
import {
  CATEGORIES,
  createClusterSvg,
  createLegendRingSvg,
  createPinSvg,
  getStatusLabel
} from '@/lib/pins';
import { NightOpsDrawer } from '@/components/shell/NightOpsDrawer';
import { Separator } from '@/components/ui/separator';

interface PinGuideDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: ThemeMode;
  locale: Locale;
  closeLabel: string;
}

const STATUS_EXPLAINERS: Record<StatusKey, { en: string; ta: string }> = {
  open: { en: 'Solid red ring — newly reported, awaiting action.', ta: 'முழு சிவப்பு வளையம் — புதிய புகார்.' },
  in_progress: { en: 'Half yellow ring — assigned & work underway.', ta: 'அரை மஞ்சள் வளையம் — பணி நடைபெறுகிறது.' },
  awaiting_confirmation: { en: 'Dashed green ring — fix uploaded, needs resident check.', ta: 'இடைவிட்ட பச்சை வளையம் — உறுதிப்படுத்தல் தேவை.' },
  confirmed: { en: 'Green ring with tick — confirmed resolved.', ta: 'டிக் குறியுடன் பச்சை வளையம் — சரிசெய்யப்பட்டது.' },
  under_appeal: { en: 'Red ring with ! — resident contested the fix.', ta: '! குறியுடன் சிவப்பு வளையம் — மேல்முறையீட்டில்.' },
  reopened: { en: 'Double red ring — reopened with a new deadline.', ta: 'இரட்டை சிவப்பு வளையம் — மீண்டும் திறக்கப்பட்டது.' },
  rejected: { en: 'Grey dashed ring — rejected/duplicate (hidden by default).', ta: 'சாம்பல் வளையம் — நிராகரிக்கப்பட்டது / நகல்.' }
};

const ALL_STATUSES: StatusKey[] = [
  'open',
  'in_progress',
  'awaiting_confirmation',
  'confirmed',
  'under_appeal',
  'reopened',
  'rejected'
];

const ALL_CATEGORIES: CategoryKey[] = [
  'pothole',
  'drainage',
  'streetlight',
  'garbage',
  'water',
  'power',
  'hazard',
  'footpath'
];

function makeSamplePin(overrides: Partial<Complaint>): Complaint {
  return {
    id: 'GUIDE',
    title: 'Guide pin',
    category: 'pothole',
    department: 'Roads',
    status: 'open',
    lat: 12.94,
    lng: 80.21,
    zone: '',
    ward: '',
    area: '',
    date: '',
    ageDays: 0,
    votes: 3,
    overdue: false,
    safetyHazard: false,
    locationUnverified: false,
    photoMode: 'none',
    captureMeta: '',
    description: '',
    events: [],
    ...overrides
  };
}

export function PinGuideDrawer({
  open,
  onOpenChange,
  theme,
  locale,
  closeLabel
}: PinGuideDrawerProps) {
  const isDark = theme === 'dark';

  return (
    <NightOpsDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={locale === 'ta' ? 'வரைபட பின் வழிகாட்டி' : 'Map pin guide'}
      description={
        locale === 'ta'
          ? 'வண்ணங்கள், வளையங்கள், அளவுகள் மற்றும் GRP குழு குறியீடுகள்'
          : 'Live SVG status rings, vote size steps & GRP cluster badges'
      }
      closeLabel={closeLabel}
    >
      <div className="flex flex-col gap-6 text-[15px]">
        {/* Cluster vs Vote badge contrast */}
        <section className="flex flex-col gap-3">
          <h3 className="text-base font-bold m-0">
            {locale === 'ta' ? 'குழு (GRP) vs ஆதரவு வாக்குகள்' : 'Cluster badge vs vote badge'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl border border-border bg-secondary/40 flex items-center gap-3.5">
              <span
                className="shrink-0"
                dangerouslySetInnerHTML={{ __html: createClusterSvg(4, { dark: isDark }) }}
              />
              <div className="min-w-0">
                <strong className="block text-[14px]">
                  {locale === 'ta' ? 'எண்கோண GRP குழு' : 'Octagonal GRP cluster'}
                </strong>
                <span className="text-[13px] text-muted-foreground leading-snug block mt-0.5">
                  {locale === 'ta'
                    ? '4 புகார்கள் இங்கு அருகருகே உள்ளன (வாக்குகள் அல்ல).'
                    : '4 issues grouped here — tap to zoom in (never votes).'}
                </span>
              </div>
            </div>
            <div className="p-4 rounded-xl border border-border bg-secondary/40 flex items-center gap-3.5">
              <span
                className="shrink-0"
                dangerouslySetInnerHTML={{
                  __html: createPinSvg(makeSamplePin({ votes: 24 }), { dark: isDark })
                }}
              />
              <div className="min-w-0">
                <strong className="block text-[14px]">
                  {locale === 'ta' ? 'வட்ட பின் + வாக்கு பேட்ஜ்' : 'Circular pin + vote badge'}
                </strong>
                <span className="text-[13px] text-muted-foreground leading-snug block mt-0.5">
                  {locale === 'ta'
                    ? '24 குடிமக்கள் ஆதரவு வாக்குகள்.'
                    : '24 citizen upvotes backing this single issue.'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        {/* Status rings */}
        <section className="flex flex-col gap-3">
          <h3 className="text-base font-bold m-0">
            {locale === 'ta' ? '7 நிலை வளையங்கள்' : '7 status rings'}
          </h3>
          <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
            {ALL_STATUSES.map((status) => (
              <li
                key={status}
                className="flex items-start gap-3 p-2.5 rounded-lg bg-secondary/30 text-[14px]"
              >
                <span
                  className="shrink-0 pt-0.5"
                  dangerouslySetInnerHTML={{ __html: createLegendRingSvg(status, isDark) }}
                />
                <div className="min-w-0">
                  <strong className="block text-foreground">{getStatusLabel(status, locale)}</strong>
                  <span className="text-[13px] text-muted-foreground leading-snug block">
                    {STATUS_EXPLAINERS[status][locale]}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Separator />

        {/* Pin size steps */}
        <section className="flex flex-col gap-3">
          <h3 className="text-base font-bold m-0">
            {locale === 'ta' ? 'ஆதரவு எண்ணிக்கை & பின் அளவு' : 'Pin size steps & 99+ cap'}
          </h3>
          <div className="grid grid-cols-3 gap-2.5 text-center text-[13px]">
            {[
              { votes: 3, label: locale === 'ta' ? 'சாதாரண (< 10)' : 'Standard (< 10)' },
              { votes: 14, label: locale === 'ta' ? 'நடுத்தரம் (10–24)' : 'Medium (10–24)' },
              { votes: 112, label: locale === 'ta' ? 'பெரியது (25+, 99+)' : 'Large (25+, 99+)' }
            ].map((step) => (
              <div
                key={step.votes}
                className="p-3 rounded-xl border border-border bg-secondary/40 flex flex-col items-center justify-center gap-1.5"
              >
                <span
                  className="inline-flex items-center justify-center h-[58px]"
                  dangerouslySetInnerHTML={{
                    __html: createPinSvg(makeSamplePin({ votes: step.votes }), { dark: isDark })
                  }}
                />
                <span className="font-semibold leading-tight">{step.label}</span>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Category icons */}
        <section className="flex flex-col gap-3">
          <h3 className="text-base font-bold m-0">
            {locale === 'ta' ? 'வகை குறியீடுகள்' : 'Category icons'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[13px]">
            {ALL_CATEGORIES.map((key) => (
              <div
                key={key}
                className="p-2.5 rounded-lg border border-border bg-secondary/30 flex items-center gap-2"
              >
                <span
                  className="shrink-0 scale-75 -m-1.5"
                  dangerouslySetInnerHTML={{
                    __html: createPinSvg(makeSamplePin({ category: key, votes: 0 }), { dark: isDark })
                  }}
                />
                <span className="font-medium truncate">
                  {locale === 'ta' ? CATEGORIES[key].ta : CATEGORIES[key].en}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </NightOpsDrawer>
  );
}
