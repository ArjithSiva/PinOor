import { useState } from 'react';
import { HelpCircle, Phone, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackButton } from '@/components/shell/AppShell';
import { WalkthroughModal } from '@/components/help/WalkthroughModal';
import { PrintableGuide } from '@/components/help/PrintableGuide';
import { PwaInstallButton } from '@/components/common/PwaInstallBanner';
import { GetAppSection } from '@/components/common/GetAppSection';
import { usePinOor } from '@/lib/PinOorContext';

export default function HelpPage() {
  const { t } = usePinOor();
  const [walkOpen, setWalkOpen] = useState(false);

  return (
    <>
      <div className="print:hidden">
        <BackButton to="/" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="m-0 text-[28px] md:text-[32px] font-bold">
          {t('Help and guide', 'உதவி & வழிகாட்டி')}
        </h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="cc-btn cc-btn-amber"
            onClick={() => setWalkOpen(true)}
          >
            <HelpCircle size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Replay walkthrough', 'வழிகாட்டியை மீண்டும் பார்')}</span>
          </button>
          <PwaInstallButton />
        </div>
      </div>

      <section className="cc-card-teal p-5 flex flex-col gap-3 print:hidden">
        <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
          <HelpCircle size={22} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Quick start', 'விரைவு தொடக்கம்')}</span>
        </h2>
        <p className="m-0 text-[18px]">
          {t(
            'New to PinOor? Open the 4-step picture walkthrough or print the A4 sheet below to share with neighbours.',
            'முதல் முறையா? 4-படி பட வழிகாட்டியைத் திறக்கவும் அல்லது கீழே உள்ள A4 வழிகாட்டியை அச்சிடவும்.'
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="cc-btn cc-btn-primary"
            onClick={() => setWalkOpen(true)}
          >
            <HelpCircle size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Open walkthrough', 'வழிகாட்டியைத் திற')}</span>
          </button>
          <Link to="/report" className="cc-btn">
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Report a problem', 'புகார் அளிக்கவும்')}</span>
          </Link>
          <Link to="/pins-explained" className="cc-btn">
            <span>{t('What do pins mean?', 'பின்கள் விளக்கம்')}</span>
          </Link>
          <Link to="/contacts" className="cc-btn">
            <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Official contacts', 'தொடர்புகள்')}</span>
          </Link>
        </div>
      </section>

      <GetAppSection />

      <PrintableGuide />

      <WalkthroughModal open={walkOpen} onOpenChange={setWalkOpen} />
    </>
  );
}
