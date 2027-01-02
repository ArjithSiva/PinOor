import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import {
  AlertTriangle,
  Check,
  Flag,
  Info,
  Lock,
  LogOut,
  RefreshCw,
  Shield,
  Trash2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackButton } from '@/components/shell/AppShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DeletePinDialog } from '@/components/common/DeletePinDialog';
import {
  ApiError,
  fetchModerationQueue,
  getModeratorSession,
  loginModerator,
  logoutModerator,
  moderateComplaint,
  type ModerationQueueItem,
  type ModeratorIdentity
} from '@/lib/apiClient';
import { usePinOor } from '@/lib/PinOorContext';
import { CATEGORIES, createPinSvg } from '@/lib/pins';
import type { StatusKey } from '@/types/domain';

type QueueFilter = 'all' | 'flagged' | 'appeal';

export default function ModeratorPage() {
  const { t, locale, refreshNow, deletePin, showToast } = usePinOor();
  const [queueRef] = useAutoAnimate<HTMLDivElement>();

  const [sessionState, setSessionState] = useState<'checking' | 'signed_out' | 'signed_in' | 'api_unavailable'>('checking');
  const [moderator, setModerator] = useState<ModeratorIdentity | null>(null);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Queue state
  const [queue, setQueue] = useState<ModerationQueueItem[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);

  const loadQueue = useCallback(async () => {
    setQueueLoading(true);
    setQueueError(null);
    try {
      const res = await fetchModerationQueue();
      if (res.ok && Array.isArray(res.items)) {
        setQueue(res.items);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setSessionState('signed_out');
        setModerator(null);
      } else {
        setQueueError(
          err instanceof Error
            ? err.message
            : t('Could not load moderation queue.', 'மதிப்பாய்வு பட்டியலை ஏற்ற முடியவில்லை.')
        );
      }
    } finally {
      setQueueLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await getModeratorSession();
        if (!active) return;
        if (res.ok && res.moderator) {
          setModerator(res.moderator);
          setSessionState('signed_in');
          await loadQueue();
        } else {
          setSessionState('signed_out');
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          setSessionState('signed_out');
        } else {
          setSessionState('api_unavailable');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [loadQueue]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setAuthError(t('Please enter both email and password.', 'மின்னஞ்சல் மற்றும் கடவுச்சொல் இரண்டையும் உள்ளிடவும்.'));
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await loginModerator(email.trim(), password);
      if (res.ok && res.moderator) {
        setModerator(res.moderator);
        setPassword('');
        setSessionState('signed_in');
        await loadQueue();
      }
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 400 || err.status === 429)) {
        setAuthError(err.message);
      } else {
        setSessionState('api_unavailable');
        setAuthError(
          t(
            'Backend API is unreachable. No local sign-in bypass is enabled.',
            'சேவையகம் கிடைக்கவில்லை. உள்ளூர் உள்நுழைவு அனுமதிக்கப்படாது.'
          )
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutModerator();
    } catch {
      // clear client state regardless
    }
    setModerator(null);
    setQueue([]);
    setSessionState('signed_out');
    showToast(t('Signed out.', 'வெளியேறினீர்கள்.'));
  };

  const handleAction = async (id: string, status: StatusKey, hidden?: boolean) => {
    setBusyId(id);
    setQueueError(null);
    try {
      const note = notesById[id]?.trim() || undefined;
      const res = await moderateComplaint(id, { status, hidden, note });
      if (res.ok) {
        setConfirmRejectId(null);
        showToast(t(`Updated ${id} to ${status.replace('_', ' ')}.`, `${id} நிலை புதுப்பிக்கப்பட்டது.`));
        await Promise.all([loadQueue(), refreshNow()]);
      }
    } catch (err) {
      setQueueError(
        err instanceof Error
          ? err.message
          : t('Could not update complaint.', 'புகாரைப் புதுப்பிக்க முடியவில்லை.')
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleModDelete = async () => {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    const res = await deletePin(pendingDelete.id, { isModerator: true });
    setBusyId(null);
    setPendingDelete(null);
    if (res.ok) {
      await Promise.all([loadQueue(), refreshNow()]);
    }
  };

  const flaggedItems = useMemo(
    () => queue.filter((i) => (i.flaggedCount ?? i.flags?.length ?? 0) > 0),
    [queue]
  );
  const appealItems = useMemo(
    () => queue.filter((i) => i.status === 'under_appeal'),
    [queue]
  );
  const visibleItems = useMemo(() => {
    if (filter === 'flagged') return flaggedItems;
    if (filter === 'appeal') return appealItems;
    return queue;
  }, [appealItems, filter, flaggedItems, queue]);

  return (
    <>
      <BackButton to="/" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-[28px] md:text-[32px] font-bold">
          {t('Moderator review', 'மதிப்பாய்வாளர் பகுதி')}
        </h1>
        {sessionState === 'signed_in' && moderator ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[16px] text-[var(--text-muted)]">{moderator.email}</span>
            <button type="button" className="cc-btn" onClick={() => void handleLogout()}>
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Sign out', 'வெளியேறு')}</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* API Unreachable Banner */}
      {sessionState === 'api_unavailable' ? (
        <section className="cc-card-amber p-5 flex flex-col gap-3 max-w-[700px]">
          <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
            <AlertTriangle size={22} strokeWidth={1.75} aria-hidden="true" />
            <span>{t('Live backend required', 'நேரடி சேவையகம் தேவை')}</span>
          </h2>
          <p className="m-0 text-[18px]">
            {t(
              'Moderation requires the live backend server (apps/api). No local bypass is enabled.',
              'மதிப்பாய்விற்கு நேரடி சேவையகம் (apps/api) தேவை. உள்ளூர் உள்நுழைவு அனுமதி இல்லை.'
            )}
          </p>
          <div>
            <button
              type="button"
              className="cc-btn"
              onClick={() => window.location.reload()}
            >
              <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Retry connection', 'மீண்டும் முயற்சி')}</span>
            </button>
          </div>
        </section>
      ) : null}

      {sessionState === 'checking' ? (
        <section className="cc-card p-6 text-[18px] text-[var(--text-muted)]">
          {t('Checking moderator session...', 'மதிப்பாய்வாளர் அமர்வு சரிபார்க்கப்படுகிறது...')}
        </section>
      ) : null}

      {/* Sign-in Form */}
      {sessionState === 'signed_out' ? (
        <section className="cc-card p-6 flex flex-col gap-4 max-w-[520px]">
          <div className="flex items-center gap-2 text-[var(--primary)]">
            <Lock size={22} strokeWidth={1.75} aria-hidden="true" />
            <h2 className="m-0 text-[22px] font-bold">
              {t('Moderator sign in', 'மதிப்பாய்வாளர் உள்நுழைவு')}
            </h2>
          </div>
          <p className="m-0 text-[17px] text-[var(--text-muted)]">
            {t(
              'Sign in with your configured administrator email and password. Citizens never need an account.',
              'நிர்வாக மின்னஞ்சல் மற்றும் கடவுச்சொல் மூலம் உள்நுழையவும்.'
            )}
          </p>

          <form onSubmit={(e) => void handleLogin(e)} className="flex flex-col gap-4">
            <div>
              <label htmlFor="mod-email" className="block text-[17px] font-bold mb-1.5">
                {t('Email', 'மின்னஞ்சல்')}
              </label>
              <input
                id="mod-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="cc-input"
                placeholder="moderator@example.org"
                required
              />
            </div>

            <div>
              <label htmlFor="mod-password" className="block text-[17px] font-bold mb-1.5">
                {t('Password', 'கடவுச்சொல்')}
              </label>
              <input
                id="mod-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="cc-input"
                required
              />
            </div>

            {authError ? (
              <p role="alert" className="m-0 text-[16px] font-semibold text-[var(--status-open-text)]">
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={authBusy}
              className="cc-btn cc-btn-primary w-full"
            >
              <Shield size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{authBusy ? t('Signing in...', 'உள்நுழைகிறது...') : t('Sign in', 'உள்நுழை')}</span>
            </button>
          </form>
        </section>
      ) : null}

      {/* Authenticated Moderation Queue */}
      {sessionState === 'signed_in' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="cc-card p-4">
              <span className="text-[16px] text-[var(--text-muted)]">{t('Flagged', 'அறிவிக்கப்பட்டவை')}</span>
              <strong className="block tabular text-[30px] text-[var(--status-open-text)]">
                {flaggedItems.length}
              </strong>
            </div>
            <div className="cc-card p-4">
              <span className="text-[16px] text-[var(--text-muted)]">{t('Under appeal', 'மேல்முறையீட்டில்')}</span>
              <strong className="block tabular text-[30px] text-[var(--status-progress-text)]">
                {appealItems.length}
              </strong>
            </div>
            <div className="cc-card p-4">
              <span className="text-[16px] text-[var(--text-muted)]">{t('All in queue', 'மொத்தம்')}</span>
              <strong className="block tabular text-[30px] text-[var(--primary)]">
                {queue.length}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Queue filters', 'வடிகட்டிகள்')}>
              {(
                [
                  { id: 'all', label: t(`All (${queue.length})`, `அனைத்தும் (${queue.length})`) },
                  { id: 'flagged', label: t(`Flagged (${flaggedItems.length})`, `அறிவிப்பு (${flaggedItems.length})`) },
                  { id: 'appeal', label: t(`Appeals (${appealItems.length})`, `மேல்முறையீடு (${appealItems.length})`) }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`cc-btn text-[16px] ${filter === tab.id ? 'cc-btn-primary' : ''}`}
                >
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="cc-btn text-[16px]"
              disabled={queueLoading}
              onClick={() => void loadQueue()}
            >
              <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t('Refresh queue', 'புதுப்பி')}</span>
            </button>
          </div>

          {queueError ? (
            <div role="alert" className="cc-card-danger p-4 text-[17px] font-semibold">
              {queueError}
            </div>
          ) : null}

          <div ref={queueRef} className="flex flex-col gap-4">
            {queueLoading && queue.length === 0 ? (
              <div className="cc-card p-6 text-[18px] text-[var(--text-muted)]">
                {t('Loading moderation queue...', 'மதிப்பாய்வு பட்டியல் ஏற்றப்படுகிறது...')}
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="cc-card p-6 text-[18px] text-[var(--text-muted)]">
                {t('No items waiting for review.', 'மதிப்பாய்விற்கு புகார்கள் எதுவும் இல்லை.')}
              </div>
            ) : (
              visibleItems.map((item) => {
                const flagCount = item.flaggedCount ?? item.flags?.length ?? 0;
                const photoUrl = item.evidence?.[0]?.url;
                const isBusy = busyId === item.id;
                const confirmingReject = confirmRejectId === item.id;

                return (
                  <article key={item.id} className="cc-card p-5 flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div
                          className="shrink-0"
                          dangerouslySetInnerHTML={{
                            __html: createPinSvg(item, { size: 46, hideVoteBadge: true })
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <h2 className="m-0 text-[20px] font-bold leading-snug">{item.title}</h2>
                          <p className="m-0 text-[16px] text-[var(--text-muted)]">
                            {item.id} · {locale === 'ta' ? CATEGORIES[item.category].ta : CATEGORIES[item.category].en} ·{' '}
                            {item.ward} · {item.date}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} />
                        {flagCount > 0 ? (
                          <span className="cc-status-badge cc-status-open">
                            <Flag size={15} strokeWidth={1.75} aria-hidden="true" />
                            <span>{t(`${flagCount} flags`, `${flagCount} அறிவிப்பு`)}</span>
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {photoUrl ? (
                      <div className="rounded-[8px] border border-[var(--border)] overflow-hidden bg-[var(--surface-soft)] max-w-[360px]">
                        <img
                          src={photoUrl}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full max-h-[220px] aspect-[16/10] object-cover block"
                        />
                      </div>
                    ) : null}

                    {item.flags && item.flags.length > 0 ? (
                      <div className="cc-card-soft p-3.5 flex flex-col gap-1.5 text-[16px]">
                        <strong>{t('Abuse reports:', 'தவறான புகார் காரணங்கள்:')}</strong>
                        <ul className="m-0 pl-5 flex flex-col gap-1">
                          {item.flags.map((f) => (
                            <li key={f.id}>
                              {f.reason}{' '}
                              <span className="text-[14px] text-[var(--text-muted)]">
                                ({f.createdAt.slice(0, 10)})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div>
                      <label htmlFor={`note-${item.id}`} className="block text-[16px] font-bold mb-1">
                        {t('Moderator note (optional)', 'மதிப்பாய்வாளர் குறிப்பு (விருப்பம்)')}
                      </label>
                      <input
                        id={`note-${item.id}`}
                        type="text"
                        value={notesById[item.id] || ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        className="cc-input"
                        placeholder={t('Reason for status change...', 'மாற்றத்திற்கான காரணம்...')}
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="cc-btn text-[16px]"
                        disabled={isBusy}
                        onClick={() => void handleAction(item.id, 'open', false)}
                      >
                        <span>{t('Keep open', 'திறந்து வை')}</span>
                      </button>
                      <button
                        type="button"
                        className="cc-btn text-[16px]"
                        disabled={isBusy}
                        onClick={() => void handleAction(item.id, 'in_progress', false)}
                      >
                        <span>{t('Mark in progress', 'நடைபெறுகிறது')}</span>
                      </button>
                      <button
                        type="button"
                        className="cc-btn text-[16px]"
                        disabled={isBusy}
                        onClick={() => void handleAction(item.id, 'confirmed', false)}
                      >
                        <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>{t('Confirm fixed', 'சரிசெய்யப்பட்டது')}</span>
                      </button>
                      <button
                        type="button"
                        className="cc-btn text-[16px]"
                        disabled={isBusy}
                        onClick={() => void handleAction(item.id, 'reopened', false)}
                      >
                        <span>{t('Reopen', 'மீண்டும் திற')}</span>
                      </button>
                      {!confirmingReject ? (
                        <button
                          type="button"
                          className="cc-btn cc-btn-danger text-[16px]"
                          disabled={isBusy}
                          onClick={() => setConfirmRejectId(item.id)}
                        >
                          <Flag size={16} strokeWidth={1.75} aria-hidden="true" />
                          <span>{t('Reject / Duplicate', 'நிராகரி / நகல்')}</span>
                        </button>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="cc-btn cc-btn-danger text-[16px]"
                            disabled={isBusy}
                            onClick={() => void handleAction(item.id, 'rejected', true)}
                          >
                            <span>{t('Confirm reject & hide', 'நிராகரிக்க உறுதிப்படுத்து')}</span>
                          </button>
                          <button
                            type="button"
                            className="cc-btn text-[16px]"
                            onClick={() => setConfirmRejectId(null)}
                          >
                            <span>{t('Cancel', 'ரத்து')}</span>
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        className="cc-btn cc-btn-danger text-[16px]"
                        disabled={isBusy}
                        onClick={() => setPendingDelete({ id: item.id, title: item.title })}
                      >
                        <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>{t('Delete Pin', 'நீக்கு')}</span>
                      </button>
                      <Link
                        to={`/pins/${encodeURIComponent(item.id)}`}
                        className="cc-btn text-[16px] ml-auto"
                      >
                        <Info size={16} strokeWidth={1.75} aria-hidden="true" />
                        <span>{t('Open pin', 'பின்னைப் பார்')}</span>
                      </Link>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </>
      ) : null}

      <DeletePinDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={pendingDelete?.title || ''}
        pinId={pendingDelete?.id || ''}
        busy={Boolean(pendingDelete && busyId === pendingDelete.id)}
        onConfirm={handleModDelete}
      />
    </>
  );
}
