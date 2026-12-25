import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Phone } from 'lucide-react';
import type { CategoryKey, Complaint, Locale } from '@/types/domain';
import { CATEGORIES, getStatusLabel } from '@/lib/pins';
import {
  CIVIC_HELPLINES,
  DAILY_UTILITIES,
  OFFICIAL_PORTALS,
  getPortalLinks
} from '@/data/officialPortals';
import { NightOpsDrawer } from '@/components/shell/NightOpsDrawer';
import { SegmentedToggle } from '@/components/shell/SegmentedToggle';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';

type HubTab = 'file' | 'utilities' | 'pulse';

interface OfficialPortalsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  closeLabel: string;
  complaints?: Complaint[];
  scopeLabel?: string;
}

export function OfficialPortalsDrawer({
  open,
  onOpenChange,
  locale,
  closeLabel,
  complaints = [],
  scopeLabel
}: OfficialPortalsDrawerProps) {
  const [tab, setTab] = useState<HubTab>('file');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const title = locale === 'ta' ? 'சமூக மையம்' : 'Community hub';
  const desc =
    locale === 'ta'
      ? 'சுயாதீன கண்காணிப்பு · அதிகாரப்பூர்வ தளங்கள் & வார்டு நிலை'
      : 'Independent civic tracker · Official portals, utilities & ward pulse';

  const pulse = useMemo(() => {
    const counts = new Map<CategoryKey, number>();
    for (const c of complaints) {
      counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
    }
    const topCategories = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxCount = topCategories[0]?.[1] ?? 1;

    const openItems = complaints.filter((c) =>
      ['open', 'in_progress', 'reopened', 'under_appeal'].includes(c.status)
    );
    const oldestOpen = [...openItems].sort((a, b) => b.ageDays - a.ageDays)[0] ?? null;
    const awaiting = complaints.filter((c) => c.status === 'awaiting_confirmation');
    const overdue = openItems.filter((c) => c.overdue);

    return { topCategories, maxCount, openItems, oldestOpen, awaiting, overdue };
  }, [complaints]);

  const handleCopySummary = async () => {
    const headerScope = scopeLabel ?? (locale === 'ta' ? 'தென் சென்னை' : 'South Chennai');
    const lines: string[] = [
      locale === 'ta'
        ? `PinOor வார்டு சுருக்கம் — ${headerScope}`
        : `PinOor Ward Summary — ${headerScope}`,
      locale === 'ta'
        ? `செயலில்: ${pulse.openItems.length} · தாமதம்: ${pulse.overdue.length} · உறுதிப்படுத்தல்: ${pulse.awaiting.length}`
        : `Active: ${pulse.openItems.length} · Overdue: ${pulse.overdue.length} · Awaiting confirmation: ${pulse.awaiting.length}`,
      ''
    ];
    for (const item of pulse.openItems.slice(0, 12)) {
      const titleText = locale === 'ta' && item.titleTa ? item.titleTa : item.title;
      const mapLink = `https://www.google.com/maps?q=${item.lat.toFixed(5)},${item.lng.toFixed(5)}`;
      lines.push(
        `• [${item.id}] ${titleText} — ${item.ward}, ${item.area} (${getStatusLabel(item.status, locale)}, ${item.votes} votes, ${item.ageDays}d) ${mapLink}`
      );
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Clipboard blocked on restricted origins
    }
  };

  return (
    <NightOpsDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={desc}
      closeLabel={closeLabel}
    >
      <div className="flex flex-col gap-4">
        <SegmentedToggle
          layoutId="community-hub-tabs"
          ariaLabel={title}
          value={tab}
          onChange={setTab}
          className="w-full justify-between"
          options={[
            {
              value: 'file',
              label: locale === 'ta' ? 'புகார் & நிலை' : 'File & Track'
            },
            {
              value: 'utilities',
              label: locale === 'ta' ? 'தினசரி சேவை' : 'Daily Utilities'
            },
            {
              value: 'pulse',
              label: locale === 'ta' ? 'வார்டு நிலை' : 'Ward Pulse'
            }
          ]}
        />

        {tab === 'file' ? (
          <ul className="list-none m-0 p-0 flex flex-col gap-3">
            {OFFICIAL_PORTALS.map((portal) => (
              <li
                key={portal.id}
                className="p-3.5 rounded-xl border border-border bg-secondary/45 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <strong className="text-[14px] leading-snug">{portal.name[locale]}</strong>
                  <a
                    href={`tel:${portal.helplineTel}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card text-[13px] font-bold tabular text-foreground no-underline min-h-[32px]"
                  >
                    <Phone size={12} strokeWidth={1.75} aria-hidden="true" />
                    <span className="optical-label">{portal.helpline}</span>
                  </a>
                </div>
                <p className="text-[13px] m-0 text-muted-foreground">{portal.agency[locale]}</p>
                {portal.helplineAlt ? (
                  <p className="text-[12px] m-0 tabular text-muted-foreground">
                    {portal.helplineAlt}
                  </p>
                ) : null}
                <Separator />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]">
                  {getPortalLinks(portal, locale).map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 min-h-[32px]"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      <span>{link.label[locale]}</span>
                      <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  ))}
                </div>
                <span className="text-[12px] text-muted-foreground">{portal.covers[locale]}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {tab === 'utilities' ? (
          <div className="flex flex-col gap-4">
            <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
              {DAILY_UTILITIES.map((util) => (
                <li
                  key={util.id}
                  className="p-3.5 rounded-xl border border-border bg-secondary/45 flex flex-col gap-1.5"
                >
                  <strong className="text-[14px] leading-snug">{util.title[locale]}</strong>
                  <p className="m-0 text-[13px] text-muted-foreground leading-snug">
                    {util.subtitle[locale]}
                  </p>
                  <a
                    href={util.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold underline underline-offset-2 self-start pt-0.5"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    <span>{util.urlLabel}</span>
                    <ExternalLink size={12} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <Separator />

            <section className="flex flex-col gap-2">
              <h3 className="m-0 text-[14px] font-bold">
                {locale === 'ta' ? 'உடனடி உதவி எண்கள்' : 'One-tap civic & emergency numbers'}
              </h3>
              <ul className="list-none m-0 p-0 flex flex-col divide-y divide-border rounded-xl border border-border bg-secondary/35 overflow-hidden">
                {CIVIC_HELPLINES.map((item) => (
                  <li
                    key={item.tel}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-foreground leading-snug">
                        {item.label[locale]}
                      </div>
                      <div className="text-[12px] text-muted-foreground truncate">
                        {item.note[locale]}
                      </div>
                    </div>
                    <a
                      href={`tel:${item.tel}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-[13px] font-bold tabular text-foreground no-underline shrink-0 hover:bg-secondary transition-colors"
                    >
                      <Phone size={12} strokeWidth={1.75} aria-hidden="true" />
                      <span className="optical-label">{item.number}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}

        {tab === 'pulse' ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h3 className="m-0 text-[15px] font-bold text-foreground">
                  {scopeLabel ?? (locale === 'ta' ? 'தென் சென்னை' : 'South Chennai')}
                </h3>
                <p className="m-0 text-[13px] text-muted-foreground tabular">
                  {locale === 'ta'
                    ? `செயலில் ${pulse.openItems.length} · தாமதம் ${pulse.overdue.length} · உறுதிப்படுத்தல் ${pulse.awaiting.length}`
                    : `${pulse.openItems.length} active · ${pulse.overdue.length} overdue · ${pulse.awaiting.length} awaiting confirmation`}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleCopySummary}
                className="min-h-[38px] px-3 text-[13px] font-semibold gap-1.5"
              >
                {copiedSummary ? (
                  <>
                    <Check size={14} strokeWidth={1.75} style={{ color: 'var(--status-green)' }} aria-hidden="true" />
                    <span className="optical-label" style={{ color: 'var(--status-green)' }}>
                      {locale === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'Copied'}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span className="optical-label">
                      {locale === 'ta' ? 'வார்டு சுருக்கத்தை நகலெடு' : 'Copy ward summary'}
                    </span>
                  </>
                )}
              </Button>
            </div>

            <section className="flex flex-col gap-2.5">
              <h4 className="m-0 text-[13px] font-semibold text-muted-foreground">
                {locale === 'ta' ? 'முக்கிய புகார் வகைகள்' : 'Top issue categories'}
              </h4>
              {pulse.topCategories.length === 0 ? (
                <p className="m-0 text-[13px] text-muted-foreground">
                  {locale === 'ta' ? 'இந்த வார்டில் புகார்கள் இல்லை.' : 'No issues in this view.'}
                </p>
              ) : (
                <ul className="list-none m-0 p-0 flex flex-col gap-2">
                  {pulse.topCategories.map(([catKey, count]) => {
                    const pct = Math.max(8, Math.round((count / pulse.maxCount) * 100));
                    return (
                      <li key={catKey} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-medium text-foreground">
                            {locale === 'ta' ? CATEGORIES[catKey].ta : CATEGORIES[catKey].en}
                          </span>
                          <span className="tabular font-semibold text-muted-foreground">{count}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: 'var(--accent)' }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {pulse.oldestOpen ? (
              <div className="p-3 rounded-xl border border-border bg-secondary/40 text-[13px] flex flex-col gap-0.5">
                <span className="text-muted-foreground font-medium">
                  {locale === 'ta' ? 'மிகப் பழைய நிலுவைப் புகார்' : 'Oldest open issue'}
                </span>
                <strong className="text-foreground">
                  {pulse.oldestOpen.id} ·{' '}
                  {locale === 'ta' && pulse.oldestOpen.titleTa
                    ? pulse.oldestOpen.titleTa
                    : pulse.oldestOpen.title}
                </strong>
                <span className="tabular text-muted-foreground">
                  {pulse.oldestOpen.ward} · {pulse.oldestOpen.ageDays}d · {pulse.oldestOpen.votes}{' '}
                  {locale === 'ta' ? 'ஆதரவுகள்' : 'upvotes'}
                </span>
              </div>
            ) : null}

            <Separator />

            <section className="flex flex-col gap-2 text-[13px]">
              <h4 className="m-0 text-[14px] font-bold text-foreground">
                {locale === 'ta'
                  ? 'சமூகக் கண்காணிப்பு எப்படி செயல்படுகிறது'
                  : 'How neighbourhood tracking works'}
              </h4>
              <ol className="m-0 pl-5 flex flex-col gap-1.5 text-muted-foreground leading-snug">
                <li>
                  {locale === 'ta'
                    ? 'இடத்தைக் குறிப்பிட்டு புகார் பதிவு செய்க — 50 மீட்டர் நகல் சரிபார்ப்பு தானாக இயங்கும்.'
                    : 'Pin the issue on the map — automatic 50 m duplicate check prevents repeat reports.'}
                </li>
                <li>
                  {locale === 'ta'
                    ? 'அண்டை வீட்டார் ஆதரவு வாக்களித்து அதிகாரப்பூர்வ தளத்தில் பதிவு செய்யப் பகிரலாம்.'
                    : 'Neighbours upvote to grow visibility and share to WhatsApp with the official portal link.'}
                </li>
                <li>
                  {locale === 'ta'
                    ? 'பணி முடிந்ததும் குடியிருப்போர் உறுதிப்படுத்தலாம் அல்லது முறையீடு செய்யலாம்.'
                    : 'Once marked fixed, residents confirm the fix or reopen with an appeal.'}
                </li>
              </ol>
            </section>
          </div>
        ) : null}
      </div>
    </NightOpsDrawer>
  );
}
