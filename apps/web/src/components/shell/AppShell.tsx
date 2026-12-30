import { ArrowLeft, HelpCircle, Home, Inbox, List, Map, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { usePinOor } from '@/lib/PinOorContext';

export function BackButton({ to = '/' }: { to?: string }) {
  const navigate = useNavigate();
  const { t } = usePinOor();
  return (
    <button
      type="button"
      className="cc-btn self-start"
      onClick={() => navigate(to)}
    >
      <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
      <span>{t('Back', 'பின்செல்க')}</span>
    </button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { locale, setLocale, t, selectedWardId, setSelectedWardId, outbox, toast, dismissToast } =
    usePinOor();
  const location = useLocation();
  const pendingCount = outbox.filter((o) => o.status !== 'confirmed').length;

  const desktopNav = [
    { to: '/', label: t('Home', 'முகப்பு'), icon: Home, end: true },
    { to: '/map', label: t('Map', 'வரைபடம்'), icon: Map },
    { to: '/list', label: t('List', 'பட்டியல்'), icon: List },
    { to: '/report', label: t('Report', 'புகார்'), icon: Plus },
    {
      to: '/my-reports',
      label: pendingCount > 0 ? `${t('My reports', 'என் புகார்கள்')} (${pendingCount})` : t('My reports', 'என் புகார்கள்'),
      icon: Inbox
    },
    { to: '/help', label: t('Help', 'உதவி'), icon: HelpCircle }
  ];

  const bottomNav = [
    { to: '/', label: t('Home', 'முகப்பு'), icon: Home, end: true },
    { to: '/map', label: t('Map', 'வரைபடம்'), icon: Map },
    { to: '/report', label: t('Report', 'புகார்'), icon: Plus },
    {
      to: '/my-reports',
      label: pendingCount > 0 ? `${t('My reports', 'என்வை')} (${pendingCount})` : t('My reports', 'என்வை'),
      icon: Inbox
    },
    { to: '/help', label: t('Help', 'உதவி'), icon: HelpCircle }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* WCAG 2.2 AA Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[2000] focus:inline-flex focus:items-center focus:min-h-[48px] focus:px-4 focus:rounded-[8px] focus:bg-[var(--primary)] focus:text-white focus:font-bold focus:outline-3 focus:outline-[#F2A93B] print:hidden"
      >
        {t('Skip to main content', 'முதன்மை உள்ளடக்கத்திற்குச் செல்லவும்')}
      </a>

      {/* Desktop & Mobile Header — Plain-text PinOor ONLY (no logo mark) */}
      <header className="sticky top-0 z-[1020] bg-[var(--surface)] border-b border-[var(--border)] print:hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[68px] py-2 flex items-center justify-between gap-2 lg:gap-4 flex-nowrap whitespace-nowrap">
          <div className="flex items-center gap-2.5 lg:gap-3 min-w-0 shrink-0">
            <Link
              to="/"
              className="text-[24px] font-bold tracking-tight text-[var(--text)] no-underline whitespace-nowrap py-1 shrink-0"
            >
              PinOor
            </Link>

            {/* Ward Selector (desktop) */}
            <div className="hidden lg:block w-[152px] xl:w-[196px] shrink-0">
              <Select
                value={selectedWardId}
                onValueChange={(val) => {
                  if (val) setSelectedWardId(String(val));
                }}
              >
                <SelectTrigger
                  aria-label={t('Select ward', 'வார்டு தேர்வு')}
                  className="min-h-[48px] w-full text-[15px] xl:text-[16px] font-semibold bg-white border border-[#D9D2C5] text-[#1A1F24] rounded-[8px] px-3"
                >
                  <SelectValue>
                    {selectedWardId === 'ward-191'
                      ? t('Ward 191', 'வார்டு 191')
                      : t('Ward 190', 'வார்டு 190')}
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

          {/* Desktop Primary Navigation — Locked to 1 row in both EN & தமிழ் */}
          <nav
            aria-label={t('Primary navigation', 'முதன்மை வழிசெலுத்தல்')}
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-nowrap min-w-0"
          >
            {desktopNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 min-h-[48px] px-2.5 xl:px-3.5 rounded-[8px] border text-[15px] xl:text-[16px] font-semibold no-underline whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]'
                        : 'bg-transparent border-transparent text-[var(--text)] hover:bg-[var(--surface-soft)]'
                    }`
                  }
                >
                  <Icon size={17} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Always-visible EN / தமிழ் Switch */}
          <div
            role="group"
            aria-label={t('Language switch', 'மொழி மாற்றம்')}
            className="inline-flex items-center border border-[#D9D2C5] rounded-[8px] bg-white p-[3px] gap-[2px] shrink-0"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`min-h-[40px] px-2.5 xl:px-3 rounded-[6px] text-[15px] font-bold cursor-pointer border-0 transition-colors duration-150 whitespace-nowrap ${
                locale === 'en'
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-transparent text-[var(--text)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('ta')}
              aria-pressed={locale === 'ta'}
              className={`min-h-[40px] px-2.5 xl:px-3 rounded-[6px] text-[15px] font-bold cursor-pointer border-0 transition-colors duration-150 whitespace-nowrap ${
                locale === 'ta'
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-transparent text-[var(--text)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with crisp < 200ms GPU-only route transition */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-12 outline-none"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0.01, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.01, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="flex flex-col gap-5"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Calm Plain-Text Footer (Desktop) */}
      <footer className="hidden lg:block border-t border-[var(--border)] bg-[var(--surface)] mt-auto print:hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-[16px] text-[var(--text-muted)]">
          <span>
            <strong className="text-[var(--text)]">PinOor</strong> —{' '}
            {t(
              'Independent community tracker for Pallikaranai (Wards 190 & 191)',
              'பள்ளிக்கரணை (வார்டு 190 & 191) சமூகப் புகார் தளம்'
            )}
          </span>
          <div className="flex flex-wrap items-center gap-5 font-semibold">
            <Link to="/pins-explained" className="text-[var(--primary)] hover:underline">
              {t('Pins explained', 'பின்கள் விளக்கம்')}
            </Link>
            <Link to="/contacts" className="text-[var(--primary)] hover:underline">
              {t('Contacts', 'தொடர்புகள்')}
            </Link>
            <Link to="/summary" className="text-[var(--primary)] hover:underline">
              {t('Ward summary', 'வார்டு சுருக்கம்')}
            </Link>
            <Link to="/about" className="text-[var(--primary)] hover:underline">
              {t('About & privacy', 'தகவல் & தனியுரிமை')}
            </Link>
            <Link to="/moderator" className="text-[var(--primary)] hover:underline">
              {t('Moderator', 'மதிப்பாய்வாளர்')}
            </Link>
          </div>
        </div>
      </footer>

      {/* Undo / Feedback Toast */}
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed left-4 right-4 bottom-[84px] lg:bottom-6 lg:left-auto lg:right-6 lg:max-w-[460px] z-[var(--z-toast)] bg-[var(--text)] text-white rounded-[var(--radius-md)] px-4 py-3 flex items-center justify-between gap-3 border border-[#30373F]"
          >
            <span className="text-[16px] leading-snug">{toast.message}</span>
            <div className="flex items-center gap-2 shrink-0">
              {toast.onUndo ? (
                <button
                  type="button"
                  onClick={() => {
                    toast.onUndo?.();
                    dismissToast();
                  }}
                  className="min-h-[44px] px-4 rounded-[8px] border border-[var(--amber)] bg-[var(--amber)] text-[var(--text)] text-[16px] font-bold cursor-pointer"
                >
                  {toast.undoLabel || t('Undo', 'செயல்தவிர்')}
                </button>
              ) : null}
              <button
                type="button"
                onClick={dismissToast}
                className="min-h-[44px] px-3 rounded-[8px] border border-[#52606D] bg-transparent text-white text-[15px] font-semibold cursor-pointer"
              >
                {t('Close', 'மூடு')}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Phone Bottom Bar (>= 48px targets, icon + visible label) */}
      <nav
        aria-label={t('Bottom navigation', 'கீழ் வழிசெலுத்தல்')}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[1020] bg-[var(--surface)] border-t border-[var(--border)] grid grid-cols-5 gap-0.5 px-1 py-1.5 print:hidden"
      >
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `min-h-[56px] rounded-[10px] flex flex-col items-center justify-center gap-0.5 px-1 py-1 text-[13px] font-bold leading-tight text-center no-underline transition-colors duration-150 ${
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--text-muted)]'
                }`
              }
            >
              <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
