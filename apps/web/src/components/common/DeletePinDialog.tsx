import { Dialog } from '@base-ui/react/dialog';
import { Trash2, X } from 'lucide-react';
import { usePinOor } from '@/lib/PinOorContext';

interface DeletePinDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  pinId: string;
  busy?: boolean;
  isQueuedOnly?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function DeletePinDialog({
  open,
  onOpenChange,
  title,
  pinId,
  busy = false,
  isQueuedOnly = false,
  onConfirm
}: DeletePinDialogProps) {
  const { t } = usePinOor();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[var(--z-dialog)] bg-black/45" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[var(--z-dialog)] w-[min(92vw,440px)] cc-card p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="m-0 text-[22px] font-bold text-[var(--status-open-text)] flex items-center gap-2">
              <Trash2 size={22} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Delete Pin permanently?', 'புகாரை நிரந்தரமாக நீக்கவா?')}</span>
            </Dialog.Title>
            <Dialog.Close
              aria-label={t('Close', 'மூடு')}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-white text-[var(--text)] cursor-pointer hover:bg-[var(--surface-soft)]"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </Dialog.Close>
          </div>

          <Dialog.Description className="m-0 text-[17px] text-[var(--text)]">
            {isQueuedOnly
              ? t(
                  `This will remove "${title}" from your device queue before it is sent.`,
                  `இது "${title}" புகாரை அனுப்பும் முன் சாதன வரிசையிலிருந்து நீக்கும்.`
                )
              : t(
                  `Deleting "${title}" (${pinId}) is permanent and also removes its uploaded photo from PinOor.`,
                  `"${title}" (${pinId}) புகாரை நீக்குவது நிரந்தரமானது; பதிவேற்றிய புகைப்படமும் நீக்கப்படும்.`
                )}
          </Dialog.Description>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Dialog.Close className="cc-btn" disabled={busy}>
              {t('Cancel', 'ரத்து')}
            </Dialog.Close>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onConfirm()}
              className="cc-btn cc-btn-danger"
            >
              <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {busy
                  ? t('Deleting...', 'நீக்குகிறது...')
                  : t('Delete Pin', 'புகாரை நீக்கு')}
              </span>
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
