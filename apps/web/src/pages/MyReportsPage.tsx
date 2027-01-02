import { useState } from 'react';
import { AlertTriangle, Check, Clock, Info, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackButton } from '@/components/shell/AppShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DeletePinDialog } from '@/components/common/DeletePinDialog';
import { usePinOor } from '@/lib/PinOorContext';
import { formatBytesKb } from '@/lib/photoCompress';

export default function MyReportsPage() {
  const {
    t,
    outbox,
    legacyCandidates,
    serverPins,
    flushOutbox,
    queueLegacyPin,
    queueAllLegacyPins,
    canDeletePin,
    deletePin,
    sendingCount,
    syncLabel
  } = usePinOor();

  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
    isQueuedOnly?: boolean;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    await deletePin(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
  };

  const mySentPins = serverPins.filter((p) => p.reportedByMe);
  const queuedLegacyIds = new Set(outbox.map((o) => o.legacyLocalId).filter(Boolean));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton to="/" />
        <span className="text-[16px] text-[var(--text-muted)]">{syncLabel}</span>
      </div>

      <h1 className="m-0 text-[28px] font-bold">{t('My reports', 'என் புகார்கள்')}</h1>

      {/* Waiting to Send Outbox (IndexedDB binary Blobs) */}
      <section className="cc-card-amber p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
            <Clock size={22} strokeWidth={1.75} aria-hidden="true" />
            <span className="tabular">
              {t(`Waiting to send (${outbox.length})`, `அனுப்ப காத்திருக்கிறது (${outbox.length})`)}
            </span>
          </h2>
          {outbox.length > 0 ? (
            <button
              type="button"
              className="cc-btn cc-btn-amber"
              disabled={sendingCount > 0}
              onClick={() => void flushOutbox()}
            >
              <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {sendingCount > 0
                  ? t('Sending...', 'அனுப்பப்படுகிறது...')
                  : t('Retry send', 'மீண்டும் அனுப்பு')}
              </span>
            </button>
          ) : null}
        </div>

        <p className="m-0 text-[17px]">
          {t(
            'Stored safely in IndexedDB on this phone. Reports are never deleted until the server returns a confirmed ID.',
            'இந்தத் தொலைபேசியில் பாதுகாப்பாக சேமிக்கப்பட்டுள்ளது. சேவையகம் உறுதிப்படுத்தும் வரை அழிக்கப்படாது.'
          )}
        </p>

        {outbox.length === 0 ? (
          <div className="cc-card p-4 text-[17px] text-[var(--text-muted)]">
            {t('All queued reports have been sent.', 'அனுப்ப காத்திருக்கும் புகார்கள் இல்லை.')}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {outbox.map((item) => (
              <div key={item.clientRequestId} className="cc-card p-4 flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-[19px]">{item.title}</strong>
                  <span className="cc-status-badge cc-status-in_progress">
                    <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      {item.status === 'sending'
                        ? t('Sending...', 'அனுப்புகிறது...')
                        : item.status === 'failed'
                          ? t('Waiting to retry', 'மீண்டும் முயற்சிக்கவும்')
                          : t('Waiting to send', 'அனுப்ப காத்திருக்கிறது')}
                    </span>
                  </span>
                </div>
                <span className="text-[16px] text-[var(--text-muted)]">
                  {item.photoBlob
                    ? t(
                        `1 photo attached (${formatBytesKb(item.photoBlob.size)})`,
                        `1 புகைப்படம் (${formatBytesKb(item.photoBlob.size)})`
                      )
                    : t('No photo attached', 'புகைப்படம் இல்லை')}
                  {item.attempts > 0
                    ? ` · ${t(`Attempts: ${item.attempts}`, `முயற்சிகள்: ${item.attempts}`)}`
                    : ''}
                </span>
                {item.lastError ? (
                  <p className="m-0 text-[16px] text-[var(--status-open-text)] font-semibold">
                    {item.lastError}
                  </p>
                ) : null}
                <div className="pt-1">
                  <button
                    type="button"
                    className="cc-btn cc-btn-danger text-[15px] min-h-[44px]"
                    onClick={() =>
                      setPendingDelete({
                        id: item.clientRequestId,
                        title: item.title,
                        isQueuedOnly: true
                      })
                    }
                  >
                    <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t('Delete Pin', 'நீக்கு')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Legacy localStorage Migration Flow */}
      <section className="cc-card-teal p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
            <Upload size={22} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {t('Upload my saved pins', 'சேமித்த பழைய பின்களை பதிவேற்று')}
            </span>
          </h2>
          {legacyCandidates.length > 0 ? (
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => void queueAllLegacyPins()}
            >
              <Upload size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Queue all for upload', 'அனைத்தையும் வரிசையில் சேர்')}</span>
            </button>
          ) : null}
        </div>

        <p className="m-0 text-[17px]">
          {t(
            'Older reports saved in browser storage are detected here so you can review and upload them safely. Nothing is dropped silently.',
            'பழைய உலாவி சேமிப்பில் உள்ள புகார்கள் இங்கு காட்டப்படும். சரிபார்த்து பாதுகாப்பாக பதிவேற்றலாம்.'
          )}
        </p>

        {legacyCandidates.length === 0 ? (
          <div className="cc-card p-4 text-[17px] text-[var(--text-muted)]">
            {t(
              'No older localStorage pins found on this device.',
              'இந்தச் சாதனத்தில் பழைய புகார்கள் எதுவும் கண்டறியப்படவில்லை.'
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {legacyCandidates.map((cand) => {
              const alreadyQueued = queuedLegacyIds.has(cand.complaint.id);
              return (
                <div key={cand.complaint.id} className="cc-card p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <strong className="text-[19px]">
                        {cand.complaint.id} · {cand.complaint.title}
                      </strong>
                      <div className="text-[16px] text-[var(--text-muted)] mt-0.5">
                        {cand.complaint.ward || t('Unknown ward', 'வார்டு தெரியவில்லை')} ·{' '}
                        {cand.hasPhoto
                          ? t('Photo attached', 'புகைப்படம் உள்ளது')
                          : t('No photo', 'புகைப்படம் இல்லை')}
                      </div>
                    </div>
                    <span
                      className={`cc-status-badge ${
                        cand.inWard190Or191 ? 'cc-status-confirmed' : 'cc-status-in_progress'
                      }`}
                    >
                      {cand.inWard190Or191 ? (
                        <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <AlertTriangle size={16} strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>
                        {cand.inWard190Or191
                          ? t('Ready', 'தயார்')
                          : t('Check boundary', 'எல்லையை சரிபார்')}
                      </span>
                    </span>
                  </div>
                  {cand.warning ? (
                    <p className="m-0 text-[16px] text-[var(--status-progress-text)]">
                      {cand.warning}
                    </p>
                  ) : null}
                  <div>
                    <button
                      type="button"
                      className="cc-btn"
                      disabled={alreadyQueued}
                      onClick={() => void queueLegacyPin(cand)}
                    >
                      <Upload size={18} strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {alreadyQueued
                          ? t('Queued in outbox', 'வரிசையில் உள்ளது')
                          : t('Queue this pin', 'இந்த பின்னை வரிசையில் சேர்')}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Confirmed Sent Reports */}
      <section className="cc-card p-5 flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
          <Check size={22} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Sent reports (confirmed)', 'அனுப்பப்பட்ட புகார்கள்')}</span>
        </h2>
        <p className="m-0 text-[17px] text-[var(--text-muted)]">
          {t(
            'Confirmed in the shared database and visible on all phones.',
            'பொது தரவுத்தளத்தில் உறுதிசெய்யப்பட்டு அனைத்து தொலைபேசிகளிலும் தெரியும்.'
          )}
        </p>

        {mySentPins.length === 0 ? (
          <div className="cc-card-soft p-4 text-[17px] text-[var(--text-muted)]">
            {t('No confirmed reports from this device yet.', 'இந்தச் சாதனத்திலிருந்து உறுதிசெய்யப்பட்ட புகார்கள் இல்லை.')}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {mySentPins.map((pin) => (
              <div key={pin.id} className="cc-card-soft p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <strong className="text-[19px] block">{pin.title}</strong>
                  <span className="tabular text-[16px] text-[var(--text-muted)]">
                    {pin.id} · {pin.ward} · {pin.date}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={pin.status} />
                  <Link to={`/pins/${encodeURIComponent(pin.id)}`} className="cc-btn">
                    <Info size={18} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t('Open', 'திற')}</span>
                  </Link>
                  {canDeletePin(pin.id) ? (
                    <button
                      type="button"
                      className="cc-btn cc-btn-danger text-[15px] min-h-[44px]"
                      onClick={() =>
                        setPendingDelete({
                          id: pin.id,
                          title: pin.title,
                          isQueuedOnly: false
                        })
                      }
                    >
                      <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>{t('Delete', 'நீக்கு')}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <DeletePinDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={pendingDelete?.title || ''}
        pinId={pendingDelete?.id || ''}
        isQueuedOnly={pendingDelete?.isQueuedOnly}
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
