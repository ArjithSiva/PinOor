import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CategoryKey, Complaint, Locale, OfficialRefRecord } from '@/types/domain';
import {
  ApiError,
  confirmServerFixed,
  deleteServerComplaint,
  fetchServerComplaints,
  flagServerComplaint,
  submitServerAppeal,
  toggleServerUpvote,
  updateServerOfficialRef
} from '@/lib/apiClient';
import {
  cacheServerPins,
  deleteOutboxReport,
  detectLegacyLocalComplaints,
  flushOutboxQueue,
  getCachedServerPins,
  getPinDeleteToken,
  listOutboxReports,
  listPinDeleteTokenIds,
  queueLegacyComplaintForMigration,
  queueReportForSync,
  removeCachedServerPin,
  removePinDeleteToken,
  type LegacyMigrationCandidate,
  type OutboxReport
} from '@/lib/syncStore';
import { getWardById } from '@/lib/wardLookup';
import { SOUTH_CHENNAI_WARDS, type WardPolygonFeature } from '@/data/southChennaiWards';

export type SyncStatusKind =
  | 'idle'
  | 'syncing'
  | 'updated'
  | 'offline'
  | 'api_unavailable';

export interface MyLocalDetails {
  name: string;
  street: string;
}

export interface ToastState {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

const LOCALE_KEY = 'pinoor.locale';
const WARD_KEY = 'pinoor.wardId';
const DEVICE_KEY = 'pinoor.deviceId.v1';
const DETAILS_KEY = 'pinoor.myDetails.v1';
const OFFICIAL_REFS_KEY = 'pinoor.officialRefs.v1';

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `dev-${crypto.randomUUID()}`
        : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_KEY, generated);
    return generated;
  } catch {
    return `dev-session-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function loadLocalOfficialRefs(): Record<string, OfficialRefRecord | string> {
  try {
    const raw = localStorage.getItem(OFFICIAL_REFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, OfficialRefRecord | string>) : {};
  } catch {
    return {};
  }
}

function loadMyLocalDetails(): MyLocalDetails {
  try {
    const raw = localStorage.getItem(DETAILS_KEY);
    if (!raw) return { name: '', street: '' };
    const parsed = JSON.parse(raw) as Partial<MyLocalDetails>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      street: typeof parsed.street === 'string' ? parsed.street : ''
    };
  } catch {
    return { name: '', street: '' };
  }
}

export interface SubmitReportInput {
  title: string;
  category: CategoryKey;
  description: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  locationUnverified: boolean;
  safetyHazard?: boolean;
  photoBlob?: Blob;
  captureMeta?: string;
}

export type WardFilterId = 'all' | 'ward-190' | 'ward-191';

interface PinOorContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (en: string, ta: string) => string;
  selectedWardId: WardFilterId;
  setSelectedWardId: (id: WardFilterId) => void;
  selectedWard: WardPolygonFeature;
  deviceId: string;
  myDetails: MyLocalDetails;
  saveMyDetails: (details: MyLocalDetails) => void;

  // Data
  serverPins: Complaint[];
  archivedPins: Complaint[];
  archiveLoaded: boolean;
  archiveLoading: boolean;
  outbox: OutboxReport[];
  legacyCandidates: LegacyMigrationCandidate[];
  officialRefs: Record<string, OfficialRefRecord | string>;
  ownedTokenIds: Set<string>;

  // Sync status
  syncState: SyncStatusKind;
  syncLabel: string;
  lastSyncedAt: string | null;
  sendingCount: number;
  isOnline: boolean;

  // Actions
  refreshNow: () => Promise<void>;
  loadArchive: () => Promise<void>;
  flushOutbox: () => Promise<void>;
  submitReport: (input: SubmitReportInput) => Promise<OutboxReport>;
  queueLegacyPin: (candidate: LegacyMigrationCandidate) => Promise<OutboxReport>;
  queueAllLegacyPins: () => Promise<number>;
  supportPin: (id: string) => Promise<{ ok: boolean; error?: string }>;
  confirmFixed: (id: string) => Promise<{ ok: boolean; error?: string }>;
  appealPin: (id: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
  flagPin: (id: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
  canDeletePin: (id: string) => boolean;
  deletePin: (id: string, opts?: { isModerator?: boolean }) => Promise<{ ok: boolean; error?: string }>;
  saveOfficialRef: (
    id: string,
    ref: OfficialRefRecord,
    opts?: { isModerator?: boolean }
  ) => Promise<{ ok: boolean; error?: string }>;
  getPinById: (id: string) => Complaint | undefined;

  // Toast / undo
  toast: ToastState | null;
  showToast: (message: string, opts?: { undoLabel?: string; onUndo?: () => void }) => void;
  dismissToast: () => void;
}

const PinOorContext = createContext<PinOorContextValue | null>(null);

export function PinOorProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      return localStorage.getItem(LOCALE_KEY) === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  const [selectedWardId, setSelectedWardIdState] = useState<WardFilterId>(() => {
    try {
      const saved = localStorage.getItem(WARD_KEY);
      if (saved === 'ward-190' || saved === 'ward-191' || saved === 'all') return saved;
      return 'all';
    } catch {
      return 'all';
    }
  });

  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const [myDetails, setMyDetails] = useState<MyLocalDetails>(() => loadMyLocalDetails());
  const [officialRefs, setOfficialRefs] = useState<Record<string, OfficialRefRecord | string>>(() =>
    loadLocalOfficialRefs()
  );
  const [ownedTokenIds, setOwnedTokenIds] = useState<Set<string>>(() => new Set());

  const [serverPins, setServerPins] = useState<Complaint[]>([]);
  const [archivedPins, setArchivedPins] = useState<Complaint[]>([]);
  const [archiveLoaded, setArchiveLoaded] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [outbox, setOutbox] = useState<OutboxReport[]>([]);
  const [legacyCandidates, setLegacyCandidates] = useState<LegacyMigrationCandidate[]>([]);

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncState, setSyncState] = useState<SyncStatusKind>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [sendingCount, setSendingCount] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const flushTimerRef = useRef<number | null>(null);
  const flushingRef = useRef<boolean>(false);
  const cancelledIdsRef = useRef<Set<string>>(new Set());

  const t = useCallback((en: string, ta: string) => (locale === 'ta' ? ta : en), [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(LOCALE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setSelectedWardId = useCallback((id: WardFilterId) => {
    const valid: WardFilterId =
      id === 'ward-190' || id === 'ward-191' ? id : 'all';
    setSelectedWardIdState(valid);
    try {
      localStorage.setItem(WARD_KEY, valid);
    } catch {
      // ignore
    }
  }, []);

  const selectedWard = useMemo(
    () =>
      selectedWardId === 'all'
        ? SOUTH_CHENNAI_WARDS[0]
        : getWardById(selectedWardId) || SOUTH_CHENNAI_WARDS[0],
    [selectedWardId]
  );

  const saveMyDetails = useCallback((details: MyLocalDetails) => {
    setMyDetails(details);
    try {
      localStorage.setItem(DETAILS_KEY, JSON.stringify(details));
    } catch {
      // ignore
    }
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, opts?: { undoLabel?: string; onUndo?: () => void }) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        message,
        undoLabel: opts?.undoLabel,
        onUndo: opts?.onUndo
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 5000);
    },
    []
  );

  const refreshTokenIds = useCallback(async () => {
    const ids = await listPinDeleteTokenIds();
    setOwnedTokenIds(new Set(ids));
  }, []);

  const refreshOutboxState = useCallback(async () => {
    const items = await listOutboxReports();
    setOutbox(items);
    return items;
  }, []);

  const mergeOfficialRefs = useCallback(
    (items: Complaint[]) =>
      items.map((item) => {
        const localRef = officialRefs[item.id];
        return localRef && !item.officialRef ? { ...item, officialRef: localRef } : item;
      }),
    [officialRefs]
  );

  const refreshNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      setSyncState('offline');
      return;
    }
    setIsOnline(true);
    setSyncState('syncing');
    try {
      const res = await fetchServerComplaints({ deviceId });
      if (res.ok && Array.isArray(res.items)) {
        await cacheServerPins(res.items);
        setServerPins(res.items);
        setLastSyncedAt(new Date().toISOString());
        setSyncState('updated');
      } else {
        setSyncState('api_unavailable');
      }
    } catch {
      setSyncState(navigator.onLine ? 'api_unavailable' : 'offline');
    }
  }, [deviceId]);

  const flushOutbox = useCallback(async () => {
    if (flushingRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      setSyncState('offline');
      return;
    }
    const current = await listOutboxReports();
    const pending = current.filter((i) => !cancelledIdsRef.current.has(i.clientRequestId));
    if (pending.length === 0) return;

    flushingRef.current = true;
    setSendingCount(pending.length);
    try {
      const { confirmed, remaining } = await flushOutboxQueue();
      setOutbox(remaining);
      if (confirmed.length > 0) {
        await refreshTokenIds();
        setServerPins((prev) => {
          const map = new Map(prev.map((p) => [p.id, p]));
          for (const item of confirmed) map.set(item.id, item);
          const merged = Array.from(map.values());
          void cacheServerPins(merged);
          return merged;
        });
        setLastSyncedAt(new Date().toISOString());
        setSyncState('updated');
        showToast(
          t(
            `${confirmed.length} report${confirmed.length > 1 ? 's' : ''} sent and confirmed.`,
            `${confirmed.length} புகார் அனுப்பப்பட்டு உறுதிசெய்யப்பட்டது.`
          )
        );
      } else if (remaining.some((r) => r.status === 'failed')) {
        setSyncState(navigator.onLine ? 'api_unavailable' : 'offline');
      }
    } catch {
      setSyncState(navigator.onLine ? 'api_unavailable' : 'offline');
    } finally {
      flushingRef.current = false;
      setSendingCount(0);
    }
  }, [refreshTokenIds, showToast, t]);

  // Initial load from IndexedDB cache + legacy detection + server refresh
  useEffect(() => {
    let active = true;
    void (async () => {
      const [cached, queued, tokenIds] = await Promise.all([
        getCachedServerPins(),
        listOutboxReports(),
        listPinDeleteTokenIds()
      ]);
      if (!active) return;
      if (cached.length > 0) setServerPins(cached);
      setOutbox(queued);
      setOwnedTokenIds(new Set(tokenIds));
      setLegacyCandidates(detectLegacyLocalComplaints());
      await refreshNow();
      if (queued.length > 0) {
        await flushOutbox();
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshNow, flushOutbox]);

  // Online / offline, tab focus, and 60s visibility-aware polling
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      void refreshNow();
      void flushOutbox();
    };
    const onOffline = () => {
      setIsOnline(false);
      setSyncState('offline');
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshNow();
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibility);

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshNow();
      }
    }, 60_000);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, [refreshNow, flushOutbox]);

  const loadArchive = useCallback(async () => {
    setArchiveLoading(true);
    try {
      const res = await fetchServerComplaints({ archiveOnly: true, deviceId });
      if (res.ok && Array.isArray(res.items)) {
        setArchivedPins(res.items);
        setArchiveLoaded(true);
      }
    } catch {
      // Keep existing archive state if offline / API unavailable
    } finally {
      setArchiveLoading(false);
    }
  }, [deviceId]);

  const submitReport = useCallback(
    async (input: SubmitReportInput): Promise<OutboxReport> => {
      const entry = await queueReportForSync({
        ...input,
        deviceId
      });
      await refreshOutboxState();

      // Brief 4-second Undo window before attempting API flush; safely persisted in IndexedDB.
      if (flushTimerRef.current) window.clearTimeout(flushTimerRef.current);
      showToast(
        t('Report saved on this device — sending shortly.', 'புகார் சேமிக்கப்பட்டது — விரைவில் அனுப்பப்படும்.'),
        {
          undoLabel: t('Undo', 'செயல்தவிர்'),
          onUndo: () => {
            cancelledIdsRef.current.add(entry.clientRequestId);
            if (flushTimerRef.current) {
              window.clearTimeout(flushTimerRef.current);
              flushTimerRef.current = null;
            }
            void (async () => {
              await deleteOutboxReport(entry.clientRequestId);
              await refreshOutboxState();
            })();
            showToast(t('Report cancelled before sending.', 'புகார் அனுப்பும் முன் ரத்து செய்யப்பட்டது.'));
          }
        }
      );

      flushTimerRef.current = window.setTimeout(() => {
        flushTimerRef.current = null;
        void flushOutbox();
      }, 3800);

      return entry;
    },
    [deviceId, flushOutbox, refreshOutboxState, showToast, t]
  );

  const queueLegacyPin = useCallback(
    async (candidate: LegacyMigrationCandidate): Promise<OutboxReport> => {
      const entry = await queueLegacyComplaintForMigration(candidate.complaint, deviceId);
      await refreshOutboxState();
      return entry;
    },
    [deviceId, refreshOutboxState]
  );

  const queueAllLegacyPins = useCallback(async (): Promise<number> => {
    let count = 0;
    const existingLegacyIds = new Set(outbox.map((o) => o.legacyLocalId).filter(Boolean));
    for (const candidate of legacyCandidates) {
      if (existingLegacyIds.has(candidate.complaint.id)) continue;
      await queueLegacyComplaintForMigration(candidate.complaint, deviceId);
      count++;
    }
    await refreshOutboxState();
    if (count > 0) {
      showToast(
        t(
          `Queued ${count} saved pin${count > 1 ? 's' : ''} for upload.`,
          `${count} பழைய பின்கள் பதிவேற்ற வரிசையில் சேர்க்கப்பட்டன.`
        )
      );
      void flushOutbox();
    }
    return count;
  }, [deviceId, flushOutbox, legacyCandidates, outbox, refreshOutboxState, showToast, t]);

  const supportPin = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      const target = serverPins.find((p) => p.id === id);
      if (target?.reportedByMe) {
        return {
          ok: false,
          error: t('You cannot support your own report.', 'உங்கள் சொந்த புகாருக்கு ஆதரவு அளிக்க முடியாது.')
        };
      }
      try {
        const res = await toggleServerUpvote(id, deviceId);
        if (res.ok && res.item) {
          setServerPins((prev) => prev.map((p) => (p.id === id ? res.item : p)));
          return { ok: true };
        }
        return { ok: false, error: t('Could not update support.', 'ஆதரவைப் புதுப்பிக்க முடியவில்லை.') };
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : t('API unavailable right now.', 'சேவையகம் தற்போது கிடைக்கவில்லை.');
        return { ok: false, error: msg };
      }
    },
    [deviceId, serverPins, t]
  );

  const confirmFixed = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await confirmServerFixed(id, deviceId);
        if (res.ok && res.item) {
          setServerPins((prev) => prev.map((p) => (p.id === id ? res.item : p)));
          showToast(t('Marked as confirmed fixed.', 'சரிசெய்யப்பட்டது என உறுதிசெய்யப்பட்டது.'));
          return { ok: true };
        }
        return { ok: false, error: t('Could not confirm fix.', 'உறுதிசெய்ய முடியவில்லை.') };
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : t('API unavailable right now.', 'சேவையகம் தற்போது கிடைக்கவில்லை.');
        return { ok: false, error: msg };
      }
    },
    [deviceId, showToast, t]
  );

  const appealPin = useCallback(
    async (id: string, reason: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await submitServerAppeal(id, deviceId, reason);
        if (res.ok && res.item) {
          setServerPins((prev) => prev.map((p) => (p.id === id ? res.item : p)));
          showToast(t('Marked as still not fixed.', 'இன்னும் சரிசெய்யப்படவில்லை என பதிவு செய்யப்பட்டது.'));
          return { ok: true };
        }
        return { ok: false, error: t('Could not submit appeal.', 'மேல்முறையீடு செய்ய முடியவில்லை.') };
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : t('API unavailable right now.', 'சேவையகம் தற்போது கிடைக்கவில்லை.');
        return { ok: false, error: msg };
      }
    },
    [deviceId, showToast, t]
  );

  const flagPin = useCallback(
    async (id: string, reason: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await flagServerComplaint(id, deviceId, reason);
        if (res.ok) {
          showToast(t('Flagged for moderator review.', 'மதிப்பாய்விற்கு அனுப்பப்பட்டது.'));
          return { ok: true };
        }
        return { ok: false, error: t('Could not flag report.', 'புகாரை அறிவிக்க முடியவில்லை.') };
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : t('API unavailable right now.', 'சேவையகம் தற்போது கிடைக்கவில்லை.');
        return { ok: false, error: msg };
      }
    },
    [deviceId, showToast, t]
  );

  const canDeletePin = useCallback(
    (id: string) =>
      ownedTokenIds.has(id) || outbox.some((o) => o.clientRequestId === id),
    [outbox, ownedTokenIds]
  );

  const deletePin = useCallback(
    async (
      id: string,
      opts?: { isModerator?: boolean }
    ): Promise<{ ok: boolean; error?: string }> => {
      // Pending local outbox item — remove safely from IndexedDB
      const outboxMatch = outbox.find((o) => o.clientRequestId === id);
      if (outboxMatch) {
        await deleteOutboxReport(id);
        await refreshOutboxState();
        showToast(t('Queued report removed from this device.', 'வரிசையில் இருந்த புகார் நீக்கப்பட்டது.'));
        return { ok: true };
      }

      const prevPins = serverPins;
      const prevArchived = archivedPins;
      const token = await getPinDeleteToken(id);

      // Optimistically remove from view
      setServerPins((prev) => prev.filter((p) => p.id !== id));
      setArchivedPins((prev) => prev.filter((p) => p.id !== id));

      try {
        await deleteServerComplaint(id, opts?.isModerator ? undefined : token);
        await Promise.all([removeCachedServerPin(id), removePinDeleteToken(id)]);
        setOwnedTokenIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        showToast(t('Pin permanently deleted.', 'புகார் நிரந்தரமாக நீக்கப்பட்டது.'));
        return { ok: true };
      } catch (err) {
        // Rollback UI state on failure
        setServerPins(prevPins);
        setArchivedPins(prevArchived);
        const msg =
          err instanceof ApiError
            ? err.message
            : t('Could not delete pin right now.', 'தற்போது புகாரை நீக்க முடியவில்லை.');
        showToast(msg);
        return { ok: false, error: msg };
      }
    },
    [archivedPins, outbox, refreshOutboxState, serverPins, showToast, t]
  );

  const saveOfficialRef = useCallback(
    async (
      id: string,
      ref: OfficialRefRecord,
      opts?: { isModerator?: boolean }
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanedRef: OfficialRefRecord = {
        portal: ref.portal,
        referenceId: ref.referenceId.trim(),
        filedAt: ref.filedAt || new Date().toISOString()
      };
      if (!cleanedRef.referenceId) {
        return { ok: false, error: t('Enter a valid ticket number.', 'சரியான புகார் எண்ணை உள்ளிடவும்.') };
      }

      // Persist locally immediately so it is never lost
      setOfficialRefs((prev) => {
        const next = { ...prev, [id]: cleanedRef };
        try {
          localStorage.setItem(OFFICIAL_REFS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      const token = await getPinDeleteToken(id);
      if (token || opts?.isModerator) {
        try {
          const res = await updateServerOfficialRef(
            id,
            cleanedRef,
            opts?.isModerator ? undefined : token
          );
          if (res.ok && res.item) {
            setServerPins((prev) => prev.map((p) => (p.id === id ? res.item : p)));
            showToast(t('Official ticket saved.', 'அரசு புகார் எண் சேமிக்கப்பட்டது.'));
            return { ok: true };
          }
        } catch (err) {
          const msg =
            err instanceof ApiError
              ? err.message
              : t('Saved on this device only (API unavailable).', 'இந்தச் சாதனத்தில் மட்டும் சேமிக்கப்பட்டது.');
          showToast(msg);
          return { ok: false, error: msg };
        }
      }

      showToast(t('Official ticket saved on this device.', 'அரசு புகார் எண் இந்தச் சாதனத்தில் சேமிக்கப்பட்டது.'));
      return { ok: true };
    },
    [showToast, t]
  );

  const enrichedServerPins = useMemo(
    () => mergeOfficialRefs(serverPins),
    [mergeOfficialRefs, serverPins]
  );
  const enrichedArchivedPins = useMemo(
    () => mergeOfficialRefs(archivedPins),
    [mergeOfficialRefs, archivedPins]
  );

  const getPinById = useCallback(
    (id: string) =>
      enrichedServerPins.find((p) => p.id === id) ||
      enrichedArchivedPins.find((p) => p.id === id),
    [enrichedArchivedPins, enrichedServerPins]
  );

  const syncLabel = useMemo(() => {
    if (sendingCount > 0) {
      return t(
        `Sending ${sendingCount} report${sendingCount > 1 ? 's' : ''}...`,
        `${sendingCount} புகார் அனுப்பப்படுகிறது...`
      );
    }
    if (!isOnline || syncState === 'offline') {
      return t('Offline — showing saved pins', 'இணையம் இல்லை — சேமித்த பின்கள்');
    }
    if (syncState === 'api_unavailable') {
      return t('API unavailable — saved on this device', 'சேவையகம் கிடைக்கவில்லை — சாதனத்தில் சேமிப்பு');
    }
    if (syncState === 'syncing') {
      return t('Checking for updates...', 'புதுப்பிப்புகள் சரிபார்க்கப்படுகிறது...');
    }
    if (lastSyncedAt) {
      return t('Updated just now', 'இப்போது புதுப்பிக்கப்பட்டது');
    }
    return t('Ready', 'தயார்');
  }, [isOnline, lastSyncedAt, sendingCount, syncState, t]);

  const value: PinOorContextValue = {
    locale,
    setLocale,
    t,
    selectedWardId,
    setSelectedWardId,
    selectedWard,
    deviceId,
    myDetails,
    saveMyDetails,
    serverPins: enrichedServerPins,
    archivedPins: enrichedArchivedPins,
    archiveLoaded,
    archiveLoading,
    outbox,
    legacyCandidates,
    officialRefs,
    ownedTokenIds,
    syncState,
    syncLabel,
    lastSyncedAt,
    sendingCount,
    isOnline,
    refreshNow,
    loadArchive,
    flushOutbox,
    submitReport,
    queueLegacyPin,
    queueAllLegacyPins,
    supportPin,
    confirmFixed,
    appealPin,
    flagPin,
    canDeletePin,
    deletePin,
    saveOfficialRef,
    getPinById,
    toast,
    showToast,
    dismissToast
  };

  return <PinOorContext.Provider value={value}>{children}</PinOorContext.Provider>;
}

export function usePinOor() {
  const ctx = useContext(PinOorContext);
  if (!ctx) throw new Error('usePinOor must be used inside PinOorProvider');
  return ctx;
}
