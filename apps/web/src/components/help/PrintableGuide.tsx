import { useState } from 'react';
import { Printer } from 'lucide-react';
import { usePinOor } from '@/lib/PinOorContext';
import { CATEGORIES, STATUS_META, createPinSvg } from '@/lib/pins';
import type { CategoryKey, Locale, StatusKey } from '@/types/domain';

const ALL_CATS = Object.keys(CATEGORIES) as CategoryKey[];
const ALL_STATUSES = Object.keys(STATUS_META) as StatusKey[];

export function PrintableGuide() {
  const { locale, t } = usePinOor();
  const [printLang, setPrintLang] = useState<Locale>(locale);
  const isTa = printLang === 'ta';

  const handlePrint = (lang: Locale) => {
    setPrintLang(lang);
    window.setTimeout(() => window.print(), 80);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h2 className="m-0 text-[22px] font-bold">
            {t('Printable A4 ward guide', 'அச்சிடும் A4 வார்டு வழிகாட்டி')}
          </h2>
          <p className="m-0 text-[16px] text-[var(--text-muted)]">
            {t(
              'Choose English or தமிழ் below to print or save as a clean A4 sheet for residents.',
              'குடியிருப்பாளர்களுக்கு வழங்க ஆங்கிலம் அல்லது தமிழ் A4 படிவத்தை அச்சிடவும்.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`cc-btn ${printLang === 'en' ? 'cc-btn-primary' : ''}`}
            onClick={() => handlePrint('en')}
          >
            <Printer size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Print EN guide</span>
          </button>
          <button
            type="button"
            className={`cc-btn ${printLang === 'ta' ? 'cc-btn-primary' : ''}`}
            onClick={() => handlePrint('ta')}
          >
            <Printer size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>தமிழ் வழிகாட்டியை அச்சிடு</span>
          </button>
        </div>
      </div>

      {/* Clean A4 Sheet */}
      <div className="print-sheet bg-white border border-[#1A1F24] rounded-[12px] p-5 md:p-7 flex flex-col gap-5 text-[#1A1F24]">
        <header className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b-2 border-[#1A1F24]">
          <div>
            <h3 className="m-0 text-[26px] font-bold leading-tight">
              PinOor — {isTa ? 'பள்ளிக்கரணை வார்டு வழிகாட்டி' : 'Pallikaranai Ward Guide'}
            </h3>
            <p className="m-0 text-[16px] text-[#4B5560]">
              {isTa
                ? 'வார்டு 190 & வார்டு 191 · உள்நுழைவு தேவையில்லை · அனைவருக்கும் இலவசம்'
                : 'Wards 190 & 191 · No login required · Free for everyone'}
            </p>
          </div>
          <span className="tabular text-[14px] font-bold border border-[#1A1F24] rounded-[6px] px-2.5 py-1">
            {isTa ? 'A4 வழிகாட்டி' : 'A4 Quick Guide'}
          </span>
        </header>

        {/* 1. 4 Steps */}
        <div className="print-avoid-break">
          <h4 className="m-0 text-[19px] font-bold mb-2">
            {isTa ? '1. 4 எளிய படிகளில் புகார் அளிப்பது எப்படி' : '1. How to report a street problem in 4 steps'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[16px]">
            {[
              {
                n: 1,
                en: 'Pick what is broken: Tap Pothole, Drainage, Streetlight, Garbage, Water, Power, Hazard, or Footpath.',
                ta: 'பிரச்சினையைத் தேர்ந்தெடுக்கவும்: சாலை குழி, வடிகால், தெருவிளக்கு, குப்பை, குடிநீர், மின்வெட்டு, ஆபத்து, நடைபாதை.'
              },
              {
                n: 2,
                en: 'Pin the spot: Tap "Use my location" or tap the map inside Ward 190 / 191. Check nearby duplicates first.',
                ta: 'இடத்தைக் குறிக்கவும்: "என் இடம்" அல்லது வரைபடத்தைத் தட்டவும். அருகில் உள்ள நகல்களை சரிபார்க்கவும்.'
              },
              {
                n: 3,
                en: 'Add a photo: Optional for Water & Power. Hidden GPS metadata is stripped automatically for privacy.',
                ta: 'புகைப்படம் சேர்க்கவும்: குடிநீர் & மின்வெட்டுக்கு கட்டாயமில்லை. GPS மெட்டாடேட்டா தானாக நீக்கப்படும்.'
              },
              {
                n: 4,
                en: 'Send & file officially: Saves offline automatically if needed. File formally via GCC 1913 or WhatsApp 94450 61913.',
                ta: 'அனுப்பி அதிகாரப்பூர்வ புகார் அளிக்கவும்: இணையம் இல்லாமலும் சேமிக்கப்படும். GCC 1913 / வாட்ஸ்அப் 94450 61913.'
              }
            ].map((item) => (
              <div key={item.n} className="border border-[#D9D2C5] rounded-[8px] p-3">
                <strong className="text-[#0F5257]">
                  {isTa ? `படி ${item.n}:` : `Step ${item.n}:`}
                </strong>{' '}
                {isTa ? item.ta : item.en}
              </div>
            ))}
          </div>
        </div>

        {/* 2. 8 Pin Types */}
        <div className="print-avoid-break">
          <h4 className="m-0 text-[19px] font-bold mb-2">
            {isTa ? '2. 8 புகார் வகைகள்' : '2. Key of all 8 pin types'}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[15px]">
            {ALL_CATS.map((key) => (
              <div
                key={key}
                className="border border-[#D9D2C5] rounded-[8px] p-2 flex items-center gap-2"
              >
                <div
                  className="shrink-0"
                  dangerouslySetInnerHTML={{
                    __html: createPinSvg(
                      { category: key, status: 'open', votes: 1 },
                      { size: 36, hideVoteBadge: true }
                    )
                  }}
                />
                <span className="font-bold leading-tight">
                  {isTa ? CATEGORIES[key].ta : CATEGORIES[key].en}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. 7 Statuses */}
        <div className="print-avoid-break">
          <h4 className="m-0 text-[19px] font-bold mb-2">
            {isTa ? '3. 7 நிலை வளையங்கள் (நிறம் மட்டும் அல்ல)' : '3. Key of all 7 status rings (never colour alone)'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[15px]">
            {ALL_STATUSES.map((key) => (
              <div
                key={key}
                className="border border-[#D9D2C5] rounded-[8px] p-2 flex items-center gap-2.5"
              >
                <div
                  className="shrink-0"
                  dangerouslySetInnerHTML={{
                    __html: createPinSvg(
                      { category: 'pothole', status: key, votes: 1 },
                      { size: 36, hideVoteBadge: true }
                    )
                  }}
                />
                <div>
                  <strong>{isTa ? STATUS_META[key].ta : STATUS_META[key].en}</strong>
                  <div className="text-[#4B5560] text-[14px]">
                    {isTa ? STATUS_META[key].shapeTa : STATUS_META[key].shapeEn}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Verified Numbers & Independent Notice */}
        <div className="print-avoid-break border-t-2 border-[#1A1F24] pt-3 flex flex-col gap-2 text-[15px]">
          <div>
            <strong>{isTa ? 'அதிகாரப்பூர்வ உதவி எண்கள்:' : 'Verified civic & emergency numbers:'}</strong>{' '}
            GCC Civic <strong>1913</strong> · GCC WhatsApp <strong>94450 61913</strong> ·{' '}
            {isTa ? 'குடிநீர்' : 'Water'} (CMWSSB) <strong>1916</strong> ·{' '}
            {isTa ? 'மின்சாரம்' : 'Power'} (TNPDCL) <strong>94987 94987</strong> ·{' '}
            {isTa ? 'முதல்வர் உதவி' : 'CM Helpline'} <strong>1100</strong> ·{' '}
            {isTa ? 'அவசரம்' : 'Emergency'} (ERSS) <strong>112</strong>
          </div>
          <p className="m-0 text-[#4B5560] font-semibold">
            {isTa
              ? 'குறிப்பு: PinOor என்பது சுயாதீன சமூகக் கண்காணிப்புத் தளம் — அதிகாரப்பூர்வ புகார்களை அரசுத் துறை இணையதளங்களில் நேரடியாகப் பதிவு செய்யவும்.'
              : 'Independent community tracker — submit official complaints directly via agency portals.'}
          </p>
        </div>
      </div>
    </section>
  );
}
