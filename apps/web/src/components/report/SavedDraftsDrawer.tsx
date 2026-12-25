import { useAutoAnimate } from '@formkit/auto-animate/react';
import { FileText, Image as ImageIcon, Send, Trash2 } from 'lucide-react';
import type { Locale, OfflineDraft } from '@/types/domain';
import type { Messages } from '@/i18n/messages';
import { CATEGORIES } from '@/lib/pins';
import { NightOpsDrawer } from '@/components/shell/NightOpsDrawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface SavedDraftsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  drafts: OfflineDraft[];
  isOffline: boolean;
  locale: Locale;
  t: Messages;
  onResumeDraft: (draft: OfflineDraft) => void;
  onSubmitDraft: (draft: OfflineDraft) => void;
  onDeleteDraft: (id: string) => void;
}

export function SavedDraftsDrawer({
  open,
  onOpenChange,
  drafts,
  isOffline,
  locale,
  t,
  onResumeDraft,
  onSubmitDraft,
  onDeleteDraft
}: SavedDraftsDrawerProps) {
  const [listRef] = useAutoAnimate<HTMLUListElement>({ duration: 150 });

  return (
    <NightOpsDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={t.savedDraftsTitle}
      description={t.draftSavedLabel}
      closeLabel={t.close}
    >
      {drafts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-sm text-center text-muted-foreground">
          <FileText size={24} strokeWidth={1.75} aria-hidden="true" />
          <p className="m-0">{t.savedDraftsEmpty}</p>
        </div>
      ) : (
        <ul ref={listRef} className="list-none m-0 p-0 flex flex-col gap-3">
          {drafts.map((draft) => {
            const cat = CATEGORIES[draft.category];
            const catLabel = locale === 'ta' ? cat.ta : cat.en;
            return (
              <li
                key={draft.id}
                className="p-3.5 rounded-lg border border-border bg-secondary/50 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <strong className="text-sm leading-snug">
                    {draft.title.trim() || `${catLabel} draft`}
                  </strong>
                  <Badge
                    className="text-xs font-semibold"
                    style={{
                      background: '#FEF3C7',
                      color: '#451A03'
                    }}
                  >
                    {t.draftSavedLabel}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{catLabel}</span>
                  {draft.ward ? <span>{draft.ward}</span> : null}
                  <span className="inline-flex items-center gap-1">
                    <ImageIcon size={13} strokeWidth={1.75} aria-hidden="true" />
                    {draft.photoBlob ? t.draftPhotoAttached : t.draftNoPhoto}
                  </span>
                  <span className="tabular">{draft.createdAt.slice(0, 10)}</span>
                </div>

                {draft.description ? (
                  <p className="text-xs m-0 line-clamp-2 text-muted-foreground">
                    {draft.description}
                  </p>
                ) : null}

                <Separator />

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onResumeDraft(draft)}
                    className="min-h-[44px] px-3 text-xs font-semibold active:scale-[0.98]"
                  >
                    {t.draftResumeBtn}
                  </Button>

                  <Button
                    type="button"
                    disabled={isOffline}
                    onClick={() => onSubmitDraft(draft)}
                    className="min-h-[44px] px-3 text-xs font-semibold active:scale-[0.98]"
                  >
                    <Send size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t.draftSubmitBtn}</span>
                  </Button>

                  <button
                    type="button"
                    onClick={() => onDeleteDraft(draft.id)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-red-500/40 text-[13px] font-semibold ml-auto cursor-pointer bg-transparent text-red-600 dark:text-red-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/15 dark:hover:text-red-300 transition-colors active:scale-[0.98]"
                  >
                    <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t.draftDeleteBtn}</span>
                  </button>
                </div>

                {isOffline ? (
                  <span className="text-xs text-muted-foreground">{t.draftOfflineNote}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </NightOpsDrawer>
  );
}
