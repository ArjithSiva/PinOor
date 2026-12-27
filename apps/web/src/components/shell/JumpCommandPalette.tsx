import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, FileText, MapPin, Plus, Search } from 'lucide-react';
import type { Complaint, Locale } from '@/types/domain';
import type { Messages } from '@/i18n/messages';
import { getStatusLabel } from '@/lib/pins';
import { searchSouthChennaiWards } from '@/lib/wardLookup';
import { SOUTH_CHENNAI_WARDS } from '@/data/southChennaiWards';
import { searchDirectCivicServices } from '@/data/officialPortals';
import {
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from '@/components/ui/command';

interface JumpOption {
  id: string;
  value: string;
  label: string;
  subtitle?: string;
  kind: 'complaint' | 'ward' | 'action' | 'service';
  actionKey?: 'report' | 'drafts' | 'portals';
  url?: string;
}

interface JumpGroup {
  value: string;
  items: JumpOption[];
}

interface JumpCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  complaints: Complaint[];
  draftCount: number;
  locale: Locale;
  t: Messages;
  onSelectComplaint: (id: string) => void;
  onSelectWard: (wardName: string) => void;
  onOpenReport: () => void;
  onOpenDrafts: () => void;
  onOpenPortals: () => void;
}

export function JumpCommandPalette({
  open,
  onOpenChange,
  complaints,
  draftCount,
  locale,
  t,
  onSelectComplaint,
  onSelectWard,
  onOpenReport,
  onOpenDrafts,
  onOpenPortals
}: JumpCommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const groups = useMemo<JumpGroup[]>(() => {
    const q = query.trim().toLowerCase();

    const actionItems: JumpOption[] = [
      {
        id: 'action-report',
        value: `${t.reportIssue} new report`,
        label: t.reportIssue,
        subtitle: t.reportSubtitle,
        kind: 'action' as const,
        actionKey: 'report' as const
      },
      ...(draftCount > 0
        ? [
            {
              id: 'action-drafts',
              value: `${t.savedDraftsBtn} offline drafts ${draftCount}`,
              label: `${t.savedDraftsBtn} (${draftCount})`,
              subtitle: t.draftSavedLabel,
              kind: 'action' as const,
              actionKey: 'drafts' as const
            }
          ]
        : []),
      {
        id: 'action-portals',
        value: 'official portals gcc cmwssb tnpdcl emergency 112 1913 1916 helpline',
        label: locale === 'ta' ? 'அதிகாரப்பூர்வ புகார் தளங்கள்' : 'Official civic portals',
        subtitle: locale === 'ta' ? 'GCC · CMWSSB · TNPDCL · 112' : 'GCC · CMWSSB · TNPDCL · 112',
        kind: 'action' as const,
        actionKey: 'portals' as const
      }
    ].filter((it) => !q || it.value.toLowerCase().includes(q));

    const complaintItems: JumpOption[] = complaints
      .map((c) => {
        const title = locale === 'ta' && c.titleTa ? c.titleTa : c.title;
        return {
          id: c.id,
          value: `${c.id} ${title} ${c.ward} ${c.area} ${c.zone}`,
          label: `${c.id} · ${title}`,
          subtitle: `${c.ward} · ${c.area} · ${getStatusLabel(c.status, locale)}`,
          kind: 'complaint' as const
        };
      })
      .filter((it) => !q || it.value.toLowerCase().includes(q))
      .slice(0, 8);

    const matchedWards = q ? searchSouthChennaiWards(query) : SOUTH_CHENNAI_WARDS;
    const wardItems: JumpOption[] = matchedWards.map((w) => ({
      id: `ward-${w.id}`,
      value: `${w.area} ${w.areaTa} ${w.ward} ${w.zone} ${w.aliases.join(' ')}`,
      label: `${locale === 'ta' ? w.areaTa : w.area} · ${w.ward}`,
      subtitle: w.localBody === 'STM_PU' ? w.localBodyLabel : w.zone,
      kind: 'ward'
    }));

    const serviceItems: JumpOption[] = searchDirectCivicServices(query)
      .slice(0, q ? 8 : 5)
      .map((svc) => ({
        id: `svc-${svc.id}`,
        value: `${svc.title.en} ${svc.title.ta} ${svc.agency} ${svc.keywords.join(' ')}`,
        label: svc.title[locale],
        subtitle: `${svc.agency} · ${svc.subtitle[locale]}`,
        kind: 'service' as const,
        url: svc.url
      }));

    const result: JumpGroup[] = [];
    if (serviceItems.length) {
      result.push({
        value: locale === 'ta' ? 'நேரடி அரசு சேவைகள்' : 'Direct Official Services',
        items: serviceItems
      });
    }
    if (actionItems.length) result.push({ value: 'Actions', items: actionItems });
    if (complaintItems.length) result.push({ value: 'Complaints', items: complaintItems });
    if (wardItems.length) result.push({ value: 'Wards', items: wardItems });
    return result;
  }, [complaints, draftCount, locale, query, t]);

  const handleSelect = (item: JumpOption) => {
    onOpenChange(false);
    if (item.kind === 'service' && item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } else if (item.kind === 'complaint') {
      onSelectComplaint(item.id);
    } else if (item.kind === 'ward') {
      const wardOnly = item.label.split('·')[0].trim();
      onSelectWard(wardOnly);
    } else if (item.actionKey === 'report') {
      onOpenReport();
    } else if (item.actionKey === 'drafts') {
      onOpenDrafts();
    } else if (item.actionKey === 'portals') {
      onOpenPortals();
    }
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandDialogPopup>
        <Command items={groups}>
          <CommandInput
            placeholder={locale === 'ta' ? 'புகார் எண் அல்லது வார்டு தேடு…' : 'Jump to complaint ID, ward, or action…'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <CommandList>
            <CommandEmpty>{locale === 'ta' ? 'முடிவுகள் இல்லை.' : 'No matching issues or wards.'}</CommandEmpty>
            <CommandCollection>
              {(group: JumpGroup, idx: number) => (
                <div key={group.value}>
                  {idx > 0 ? <CommandSeparator /> : null}
                  <CommandGroup items={group.items}>
                    <CommandGroupLabel>{group.value}</CommandGroupLabel>
                    <CommandCollection>
                      {(item: JumpOption) => (
                        <CommandItem
                          key={item.id}
                          value={item.value}
                          onClick={() => handleSelect(item)}
                          className="min-h-[44px] cursor-pointer gap-2.5"
                        >
                          {item.kind === 'complaint' ? (
                            <Search size={16} strokeWidth={1.75} className="shrink-0 opacity-75" />
                          ) : item.kind === 'ward' ? (
                            <MapPin size={16} strokeWidth={1.75} className="shrink-0 opacity-75" />
                          ) : item.actionKey === 'drafts' ? (
                            <FileText size={16} strokeWidth={1.75} className="shrink-0 opacity-75" />
                          ) : item.kind === 'service' || item.actionKey === 'portals' ? (
                            <ExternalLink size={16} strokeWidth={1.75} className="shrink-0 opacity-75" />
                          ) : (
                            <Plus size={16} strokeWidth={1.75} className="shrink-0 opacity-75" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold text-sm">{item.label}</div>
                            {item.subtitle ? (
                              <div className="truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </div>
                            ) : null}
                          </div>
                          {item.kind === 'complaint' ? (
                            <CommandShortcut>{item.id}</CommandShortcut>
                          ) : null}
                        </CommandItem>
                      )}
                    </CommandCollection>
                  </CommandGroup>
                </div>
              )}
            </CommandCollection>
          </CommandList>
          <CommandFooter>
            <span>{locale === 'ta' ? 'Esc மூடவும்' : 'Press Esc to close'}</span>
            <span>⌘K / Ctrl+K</span>
          </CommandFooter>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  );
}
