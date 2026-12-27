import { useEffect, useMemo, useState } from 'react';
import { Switch } from '@base-ui/react/switch';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Crosshair,
  ExternalLink,
  FileText,
  Filter,
  Globe,
  HelpCircle,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
  Vote,
  WifiOff
} from 'lucide-react';
import type {
  CategoryKey,
  Complaint,
  Locale,
  OfflineDraft,
  ThemeMode,
  ViewState
} from '@/types/domain';
import { MESSAGES } from '@/i18n/messages';
import {
  applyConfirmFixed,
  applyCreateComplaint,
  applySaveSharedComplaint,
  applySubmitAppeal,
  applyToggleUpvote,
  applyUpdateOfficialRef,
  isOwnComplaint,
  loadInitialComplaints,
  loadLocalUpvotedIds
} from '@/lib/complaintService';
import { clearShareParamsFromUrl, parseSharedIssueFromUrl } from '@/lib/shareLink';
import { CATEGORIES, createLegendRingSvg, getStatusLabel } from '@/lib/pins';
import {
  deleteOfflineDraft,
  listOfflineDrafts,
  saveOfflineDraft
} from '@/lib/offlineDrafts';
import {
  getWardById,
  lookupWardFromCoordinates,
  searchSouthChennaiWards
} from '@/lib/wardLookup';
import { DIRECT_CIVIC_SERVICES, searchDirectCivicServices } from '@/data/officialPortals';
import { ChennaiMap, type UserLocationFix } from '@/components/map/ChennaiMap';
import { NightOpsDrawer } from '@/components/shell/NightOpsDrawer';
import { JumpCommandPalette } from '@/components/shell/JumpCommandPalette';
import { OfficialPortalsDrawer } from '@/components/shell/OfficialPortalsDrawer';
import { PinGuideDrawer } from '@/components/shell/PinGuideDrawer';
import { WardOnboardingDialog } from '@/components/shell/WardOnboardingDialog';
import { SegmentedToggle } from '@/components/shell/SegmentedToggle';
import { ComplaintDetail } from '@/components/detail/ComplaintDetail';
import { VoteCount } from '@/components/detail/VoteCount';
import {
  ReportPanel,
  type ReportFormValues,
  type ReportPinState
} from '@/components/report/ReportPanel';
import { SavedDraftsDrawer } from '@/components/report/SavedDraftsDrawer';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const STORAGE_WARD_KEY = 'pinoor.myWardId';
const STORAGE_MODE_KEY = 'pinoor.viewMode';
const STORAGE_THEME_KEY = 'pinoor.theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

const DEFAULT_REPORT_PIN: ReportPinState = {
  lat: 12.9231,
  lng: 80.2087,
  capturedAt: new Date().toISOString(),
  locationUnverified: false
};

const ALL_CATEGORIES: CategoryKey[] = [
  'pothole',
  'drainage',
  'streetlight',
  'garbage',
  'water',
  'power',
  'hazard',
  'footpath'
];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Could not read draft photo'));
    reader.readAsDataURL(blob);
  });
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [hasManualTheme, setHasManualTheme] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' || saved === 'light';
    } catch {
      return false;
    }
  });
  const [locale, setLocale] = useState<Locale>('en');
  const [viewState, setViewState] = useState<ViewState>('normal');
  const [complaints, setComplaints] = useState<Complaint[]>(() => loadInitialComplaints());
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(() =>
    loadLocalUpvotedIds(loadInitialComplaints())
  );

  const [initialShared] = useState(() =>
    typeof window !== 'undefined' ? parseSharedIssueFromUrl(window.location.search) : null
  );
  const [sharedIssue, setSharedIssue] = useState<Complaint | null>(
    () => initialShared?.complaint ?? null
  );

  interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  }
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const standaloneMq = window.matchMedia?.('(display-mode: standalone)').matches;
    const iosStandalone = Boolean((navigator as { standalone?: boolean }).standalone);
    return Boolean(standaloneMq || iosStandalone);
  });
  const isIosSafari = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    return /iP(hone|ad|od)/i.test(ua) && /WebKit/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  }, []);

  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [myWardId, setMyWardId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_WARD_KEY);
    } catch {
      return null;
    }
  });
  const [viewMode, setViewMode] = useState<'ward' | 'city'>(() => {
    if (initialShared) return initialShared.wardId ? 'ward' : 'city';
    try {
      return localStorage.getItem(STORAGE_MODE_KEY) === 'ward' ? 'ward' : 'city';
    } catch {
      return 'city';
    }
  });
  const [activeWardId, setActiveWardId] = useState<string | null>(() => {
    if (initialShared) return initialShared.wardId;
    try {
      const savedMode = localStorage.getItem(STORAGE_MODE_KEY);
      const savedWard = localStorage.getItem(STORAGE_WARD_KEY);
      return savedMode === 'ward' && savedWard ? savedWard : null;
    } catch {
      return null;
    }
  });
  const [wardDialogOpen, setWardDialogOpen] = useState<boolean>(() => {
    if (initialShared) return false;
    try {
      return !localStorage.getItem(STORAGE_WARD_KEY) && !localStorage.getItem(STORAGE_MODE_KEY);
    } catch {
      return false;
    }
  });
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const [userLocation, setUserLocation] = useState<UserLocationFix | null>(null);
  const [focusUserSignal, setFocusUserSignal] = useState(0);
  const [locatingGps, setLocatingGps] = useState(false);

  const [statusFilter, setStatusFilter] = useState<
    'all' | 'open' | 'in_progress' | 'awaiting_confirmation' | 'appeals'
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryKey>('all');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [hazardsOnly, setHazardsOnly] = useState(false);
  const [showRejected, setShowRejected] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(
    () => initialShared?.complaint.id ?? null
  );
  const [mobileView, setMobileView] = useState<'map' | 'feed'>('map');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState<boolean>(
    () => Boolean(initialShared) && typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [commandOpen, setCommandOpen] = useState(false);
  const [drafts, setDrafts] = useState<OfflineDraft[]>([]);
  const [draftsDrawerOpen, setDraftsDrawerOpen] = useState(false);
  const [portalsDrawerOpen, setPortalsDrawerOpen] = useState(false);
  const [pinGuideOpen, setPinGuideOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportDrawerOpen, setReportDrawerOpen] = useState(false);
  const [reportPin, setReportPin] = useState<ReportPinState>(DEFAULT_REPORT_PIN);
  const [pickingPin, setPickingPin] = useState(false);
  const [resumeFormValues, setResumeFormValues] = useState<ReportFormValues | null>(null);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 1024
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = MESSAGES[locale];
  const isDark = theme === 'dark';
  const isOffline =
    viewState === 'offline' || (typeof navigator !== 'undefined' && !navigator.onLine);
  const draftCount = drafts.length;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const refreshDrafts = async () => {
    const list = await listOfflineDrafts();
    setDrafts(list);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070D16' : '#F8FAFC');
  }, [theme]);

  useEffect(() => {
    if (hasManualTheme || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [hasManualTheme]);

  const handleSetTheme = (next: ThemeMode) => {
    setHasManualTheme(true);
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale);
  }, [locale]);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    refreshDrafts().catch(() => setDrafts([]));
  }, [viewState]);

  useEffect(() => {
    const onOffline = () => setViewState('offline');
    const onOnline = () => setViewState((prev) => (prev === 'offline' ? 'normal' : prev));
    const onBeforeInstall = (ev: Event) => {
      ev.preventDefault();
      setInstallPrompt(ev as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstalledPwa(true);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setIsInstalledPwa(true);
    }
    setInstallPrompt(null);
  };

  const activeWard = useMemo(
    () => (activeWardId ? (getWardById(activeWardId) ?? null) : null),
    [activeWardId]
  );

  const savedWard = useMemo(
    () => (myWardId ? (getWardById(myWardId) ?? null) : null),
    [myWardId]
  );

  const wardSuggestions = useMemo(() => searchSouthChennaiWards(search), [search]);
  const serviceSuggestions = useMemo(
    () => (search.trim().length >= 2 ? searchDirectCivicServices(search).slice(0, 5) : []),
    [search]
  );
  const popularServices = useMemo(
    () => DIRECT_CIVIC_SERVICES.filter((s) => s.popular).slice(0, 4),
    []
  );

  const scopedComplaints = useMemo(() => {
    if (viewState === 'empty') return [];
    return complaints.filter((item) => {
      if (!showRejected && item.status === 'rejected') return false;
      if (viewMode === 'ward' && activeWard) {
        if (
          item.ward !== activeWard.ward &&
          item.area.toLowerCase() !== activeWard.area.toLowerCase()
        ) {
          return false;
        }
      }
      return true;
    });
  }, [complaints, showRejected, viewMode, activeWard, viewState]);

  const kpis = useMemo(() => {
    return {
      total: scopedComplaints.length,
      active: scopedComplaints.filter((i) =>
        ['open', 'in_progress', 'reopened', 'under_appeal'].includes(i.status)
      ).length,
      overdue: scopedComplaints.filter((i) => i.overdue).length,
      hazards: scopedComplaints.filter((i) => i.safetyHazard).length
    };
  }, [scopedComplaints]);

  const tabCounts = useMemo(
    () => ({
      all: scopedComplaints.length,
      open: scopedComplaints.filter((i) => ['open', 'reopened'].includes(i.status)).length,
      in_progress: scopedComplaints.filter((i) => i.status === 'in_progress').length,
      awaiting_confirmation: scopedComplaints.filter((i) => i.status === 'awaiting_confirmation')
        .length,
      appeals: scopedComplaints.filter((i) => ['under_appeal', 'reopened'].includes(i.status))
        .length
    }),
    [scopedComplaints]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedComplaints
      .filter((item) => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (statusFilter === 'open' && !['open', 'reopened'].includes(item.status)) return false;
        if (statusFilter === 'in_progress' && item.status !== 'in_progress') return false;
        if (statusFilter === 'awaiting_confirmation' && item.status !== 'awaiting_confirmation')
          return false;
        if (statusFilter === 'appeals' && !['under_appeal', 'reopened'].includes(item.status))
          return false;
        if (overdueOnly && !item.overdue) return false;
        if (hazardsOnly && !item.safetyHazard) return false;
        if (q && !(viewMode === 'ward' && activeWard)) {
          const matchingAreaIds = new Set(wardSuggestions.map((w) => w.area.toLowerCase()));
          const hay = `${item.id} ${item.title} ${item.titleTa ?? ''} ${item.area} ${item.ward} ${item.zone} ${item.department}`.toLowerCase();
          if (!hay.includes(q) && !matchingAreaIds.has(item.area.toLowerCase())) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Number(b.safetyHazard) - Number(a.safetyHazard) ||
          Number(b.overdue) - Number(a.overdue) ||
          a.ageDays - b.ageDays
      );
  }, [
    scopedComplaints,
    categoryFilter,
    search,
    viewMode,
    activeWard,
    wardSuggestions,
    statusFilter,
    overdueOnly,
    hazardsOnly
  ]);

  const selected = useMemo(() => {
    if (sharedIssue && selectedId === sharedIssue.id) return sharedIssue;
    return complaints.find((c) => c.id === selectedId) ?? null;
  }, [complaints, selectedId, sharedIssue]);

  const mapComplaints = useMemo(() => {
    if (!sharedIssue) return filtered;
    if (filtered.some((c) => c.id === sharedIssue.id)) return filtered;
    return [sharedIssue, ...filtered];
  }, [filtered, sharedIssue]);

  const handleDismissSelected = () => {
    if (sharedIssue && selectedId === sharedIssue.id) {
      setSharedIssue(null);
      clearShareParamsFromUrl();
    }
    setSelectedId(null);
  };

  const handleSaveSharedIssue = () => {
    if (!sharedIssue) return;
    const { complaints: next, saved } = applySaveSharedComplaint(complaints, sharedIssue);
    setComplaints(next);
    setSharedIssue(null);
    clearShareParamsFromUrl();
    setSelectedId(saved.id);
    if (!isDesktop) setDetailDrawerOpen(true);
    showToast(
      locale === 'ta'
        ? `உங்கள் சாதனத்தில் சேமிக்கப்பட்டது: ${saved.id}`
        : `Saved to your device: ${saved.id}`
    );
  };

  const handleUpdateOfficialRef = (id: string, officialRef: string) => {
    setComplaints((prev) => applyUpdateOfficialRef(prev, id, officialRef));
    showToast(
      officialRef.trim()
        ? locale === 'ta'
          ? `குறிப்பு எண் சேமிக்கப்பட்டது: ${officialRef.trim()}`
          : `Saved reference: ${officialRef.trim()}`
        : locale === 'ta'
          ? 'குறிப்பு எண் நீக்கப்பட்டது'
          : 'Reference cleared'
    );
  };

  const handleSelectIssue = (id: string) => {
    setReportOpen(false);
    setReportDrawerOpen(false);
    setPickingPin(false);
    setSelectedId(id);
    if (!isDesktop) setDetailDrawerOpen(true);
  };

  const openReportFlow = () => {
    setSelectedId(null);
    setDetailDrawerOpen(false);
    setResumeFormValues(null);
    setReportPin((prev) => ({
      ...prev,
      capturedAt: new Date().toISOString()
    }));
    setReportOpen(true);
    setPickingPin(false);
    if (!isDesktop) setReportDrawerOpen(true);
  };

  const closeReportFlow = () => {
    setReportOpen(false);
    setReportDrawerOpen(false);
    setPickingPin(false);
    setResumeFormValues(null);
  };

  const handleTogglePickingPin = (picking: boolean) => {
    setPickingPin(picking);
    if (!isDesktop && picking) {
      setReportDrawerOpen(false);
      setMobileView('map');
    }
  };

  const handleMapPickPin = (lat: number, lng: number) => {
    setReportPin((prev) => ({
      ...prev,
      lat,
      lng,
      accuracyMeters: undefined,
      capturedAt: new Date().toISOString()
    }));
  };

  const handleToggleUpvote = (id: string) => {
    const res = applyToggleUpvote(complaints, upvotedIds, id);
    setComplaints(res.complaints);
    setUpvotedIds(res.upvotedIds);
  };

  const handleUpvoteInstead = (id: string) => {
    handleToggleUpvote(id);
    closeReportFlow();
    setSelectedId(id);
    if (!isDesktop) setDetailDrawerOpen(true);
  };

  const handleSaveReportDraft = async (values: ReportFormValues) => {
    const now = new Date().toISOString();
    const wardInfo = lookupWardFromCoordinates(values.pin.lat, values.pin.lng);
    const id = values.draftId ?? `draft-${Date.now()}`;
    const draft: OfflineDraft = {
      id,
      title: values.title.trim(),
      category: values.category,
      description: values.description.trim(),
      lat: values.pin.lat,
      lng: values.pin.lng,
      accuracyMeters: values.pin.accuracyMeters,
      capturedAt: values.pin.capturedAt,
      locationUnverified: values.pin.locationUnverified,
      ward: wardInfo.ward,
      zone: wardInfo.zone,
      area: wardInfo.area,
      safetyHazard: values.safetyHazard,
      photoBlob: values.photo?.blob,
      photoMimeType: values.photo?.mimeType,
      photoWidth: values.photo?.width,
      photoHeight: values.photo?.height,
      isSamplePhoto: values.photo?.isSamplePhoto,
      createdAt: now,
      updatedAt: now,
      status: 'saved_on_device'
    };
    await saveOfflineDraft(draft);
    await refreshDrafts();
    closeReportFlow();
    showToast(t.reportDraftSavedToast);
  };

  const handleSubmitReportOnline = async (values: ReportFormValues) => {
    const { complaints: next, created, duplicateOf } = applyCreateComplaint(complaints, {
      title: values.title,
      category: values.category,
      description: values.description,
      lat: values.pin.lat,
      lng: values.pin.lng,
      accuracyMeters: values.pin.accuracyMeters,
      capturedAt: values.pin.capturedAt,
      locationUnverified: values.pin.locationUnverified,
      safetyHazard: values.safetyHazard,
      photoDataUrl: values.photo?.dataUrl,
      isSamplePhoto: values.photo?.isSamplePhoto
    });
    if (duplicateOf) {
      closeReportFlow();
      setSelectedId(duplicateOf.id);
      if (!isDesktop) setDetailDrawerOpen(true);
      showToast(
        locale === 'ta'
          ? `நகல் தடுக்கப்பட்டது — ${duplicateOf.id} ஏற்கனவே உள்ளது`
          : `Duplicate blocked — ${duplicateOf.id} already exists here`
      );
      return;
    }
    if (values.draftId) {
      await deleteOfflineDraft(values.draftId);
      await refreshDrafts();
    }
    setComplaints(next);
    closeReportFlow();
    setSelectedId(created.id);
    if (!isDesktop) setDetailDrawerOpen(true);
    showToast(`${t.reportCreatedToast}: ${created.id}`);
  };

  const handleResumeDraft = async (draft: OfflineDraft) => {
    let photo: ReportFormValues['photo'] = null;
    if (draft.photoBlob) {
      try {
        const dataUrl = await blobToDataUrl(draft.photoBlob);
        photo = {
          blob: draft.photoBlob,
          mimeType: draft.photoMimeType || draft.photoBlob.type || 'image/jpeg',
          width: draft.photoWidth || 0,
          height: draft.photoHeight || 0,
          dataUrl,
          isSamplePhoto: Boolean(draft.isSamplePhoto)
        };
      } catch {
        photo = null;
      }
    }
    const nextPin: ReportPinState = {
      lat: draft.lat ?? DEFAULT_REPORT_PIN.lat,
      lng: draft.lng ?? DEFAULT_REPORT_PIN.lng,
      accuracyMeters: draft.accuracyMeters,
      capturedAt: draft.capturedAt ?? new Date().toISOString(),
      locationUnverified: Boolean(draft.locationUnverified)
    };
    setReportPin(nextPin);
    setResumeFormValues({
      draftId: draft.id,
      title: draft.title,
      category: draft.category,
      description: draft.description,
      safetyHazard: Boolean(draft.safetyHazard),
      pin: nextPin,
      photo
    });
    setDraftsDrawerOpen(false);
    setSelectedId(null);
    setDetailDrawerOpen(false);
    setReportOpen(true);
    if (!isDesktop) setReportDrawerOpen(true);
  };

  const handleSubmitDraftNow = async (draft: OfflineDraft) => {
    if (isOffline) return;
    let photoDataUrl: string | undefined;
    if (draft.photoBlob) {
      try {
        photoDataUrl = await blobToDataUrl(draft.photoBlob);
      } catch {
        photoDataUrl = undefined;
      }
    }
    const { complaints: next, created } = applyCreateComplaint(complaints, {
      title: draft.title || 'Draft issue',
      category: draft.category,
      description: draft.description || 'Submitted from saved device draft.',
      lat: draft.lat ?? DEFAULT_REPORT_PIN.lat,
      lng: draft.lng ?? DEFAULT_REPORT_PIN.lng,
      accuracyMeters: draft.accuracyMeters,
      capturedAt: draft.capturedAt,
      locationUnverified: Boolean(draft.locationUnverified),
      safetyHazard: Boolean(draft.safetyHazard),
      photoDataUrl,
      isSamplePhoto: Boolean(draft.isSamplePhoto)
    });
    await deleteOfflineDraft(draft.id);
    await refreshDrafts();
    setComplaints(next);
    setDraftsDrawerOpen(false);
    setSelectedId(created.id);
    if (!isDesktop) setDetailDrawerOpen(true);
    showToast(`${t.reportCreatedToast}: ${created.id}`);
  };

  const handleDeleteDraft = async (id: string) => {
    await deleteOfflineDraft(id);
    await refreshDrafts();
  };

  const handleSelectWard = (wardId: string) => {
    const w = getWardById(wardId);
    if (!w) return;
    setMyWardId(wardId);
    setActiveWardId(wardId);
    setViewMode('ward');
    try {
      localStorage.setItem(STORAGE_WARD_KEY, wardId);
      localStorage.setItem(STORAGE_MODE_KEY, 'ward');
    } catch {
      // ignore storage errors
    }
    setSearch('');
    setSearchFocused(false);
    setSelectedId(null);
    setReportOpen(false);
    setReportDrawerOpen(false);
    setReportPin({
      lat: w.center[0] + 0.0001,
      lng: w.center[1] + 0.0001,
      capturedAt: new Date().toISOString(),
      locationUnverified: false
    });
  };

  const handleSwitchToCityView = () => {
    setViewMode('city');
    setActiveWardId(null);
    try {
      localStorage.setItem(STORAGE_MODE_KEY, 'city');
    } catch {
      // ignore storage errors
    }
    setSelectedId(null);
    setResetViewSignal((s) => s + 1);
  };

  const handleLocateMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setWardDialogOpen(true);
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        const fix: UserLocationFix = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        };
        setUserLocation(fix);
        setReportPin({
          lat: fix.lat,
          lng: fix.lng,
          accuracyMeters: fix.accuracy,
          capturedAt: new Date().toISOString(),
          locationUnverified: false
        });
        const match = lookupWardFromCoordinates(fix.lat, fix.lng);
        if (match.distanceKm <= 3.5) {
          setMyWardId(match.id);
          setActiveWardId(match.id);
          setViewMode('ward');
          try {
            localStorage.setItem(STORAGE_WARD_KEY, match.id);
            localStorage.setItem(STORAGE_MODE_KEY, 'ward');
          } catch {
            // ignore storage errors
          }
        }
        setFocusUserSignal((s) => s + 1);
      },
      () => {
        setLocatingGps(false);
        setWardDialogOpen(true);
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 15000 }
    );
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setOverdueOnly(false);
    setHazardsOnly(false);
    setShowRejected(false);
    if (viewState === 'empty') setViewState('normal');
  };

  const handleConfirmFixed = (id: string) => {
    setComplaints((prev) => applyConfirmFixed(prev, id));
  };

  const handleSubmitAppeal = (id: string, reason: string) => {
    setComplaints((prev) => applySubmitAppeal(prev, id, reason));
  };

  const getTitle = (item: Complaint) =>
    locale === 'ta' && item.titleTa ? item.titleTa : item.title;

  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  const shortcutLabel = isMac ? '⌘K' : 'Ctrl K';

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: scopedComplaints.length };
    for (const key of ALL_CATEGORIES) map[key] = 0;
    for (const item of scopedComplaints) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [scopedComplaints]);

  const filterSheetContent = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-semibold text-muted-foreground">
          {t.reportCategoryLabel}
        </label>
        <Select
          value={categoryFilter}
          onValueChange={(val) => {
            if (val) setCategoryFilter(val as 'all' | CategoryKey);
          }}
        >
          <SelectTrigger className="min-h-[42px] w-full text-[14px]">
            <SelectValue>
              {categoryFilter === 'all'
                ? `${t.allCategories} (${categoryCounts.all})`
                : `${locale === 'ta' ? CATEGORIES[categoryFilter].ta : CATEGORIES[categoryFilter].en} (${categoryCounts[categoryFilter] ?? 0})`}
            </SelectValue>
          </SelectTrigger>
          <SelectPopup>
            <SelectItem value="all">
              {t.allCategories} ({categoryCounts.all})
            </SelectItem>
            {ALL_CATEGORIES.map((key) => (
              <SelectItem key={key} value={key}>
                {locale === 'ta' ? CATEGORIES[key].ta : CATEGORIES[key].en} ({categoryCounts[key] ?? 0})
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-3 min-h-[40px]">
        <span className="text-[14px] font-medium text-foreground">{t.showRejected}</span>
        <Switch.Root
          checked={showRejected}
          onCheckedChange={setShowRejected}
          aria-label={t.showRejected}
          className="relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full border border-border bg-secondary transition-colors duration-150 data-[checked]:border-[#0284C7] data-[checked]:bg-[#0284C7] dark:data-[checked]:border-[#38BDF8] dark:data-[checked]:bg-[#38BDF8]"
        >
          <Switch.Thumb className="pointer-events-none block h-[16px] w-[16px] translate-x-[2px] rounded-full bg-white shadow-sm transition-transform duration-150 data-[checked]:translate-x-[18px] dark:data-[checked]:bg-[#04111D]" />
        </Switch.Root>
      </div>

      {(categoryFilter !== 'all' || showRejected || overdueOnly || hazardsOnly) ? (
        <Button
          type="button"
          variant="outline"
          onClick={clearFilters}
          className="min-h-[40px] text-[13px] font-semibold self-start"
        >
          {t.clearFilters}
        </Button>
      ) : null}
    </div>
  );

  const renderIssueSummary = (item: Complaint) => {
    const isShared = Boolean(sharedIssue && item.id === sharedIssue.id);
    return (
      <ComplaintDetail
        key={item.id}
        issue={item}
        isUpvoted={upvotedIds.has(item.id)}
        theme={theme}
        locale={locale}
        t={t}
        onToggleUpvote={handleToggleUpvote}
        onConfirmFixed={handleConfirmFixed}
        onSubmitAppeal={handleSubmitAppeal}
        onUpdateOfficialRef={handleUpdateOfficialRef}
        onOpenPinGuide={() => setPinGuideOpen(true)}
        isSharedPreview={isShared}
        onSaveShared={isShared ? handleSaveSharedIssue : undefined}
      />
    );
  };

  const panelKey = reportOpen ? 'report' : selected ? `detail-${selected.id}` : 'feed';

  return (
    <div className="h-full flex flex-col overflow-hidden bg-background text-foreground">
      {/* Clean 60px Top Bar */}
      <header
        className="flex flex-wrap lg:flex-nowrap items-center gap-2 lg:gap-3 px-3 lg:px-5 py-2 lg:h-[60px] border-b shrink-0"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border-subtle)',
          zIndex: 1010
        }}
      >
        {/* Left: Brand + Ward Selector Pill */}
        <div className="flex items-center gap-2.5 h-[40px] shrink-0">
          <span className="inline-flex items-center gap-2 h-[40px] text-[22px] font-bold leading-none tracking-tight">
            <svg
              width="26"
              height="26"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="64" height="64" rx="14" fill="#0D1B2A" />
              <polygon
                points="22,8 42,8 56,22 56,42 42,56 22,56 8,42 8,22"
                fill="#16263A"
                stroke="#4CC9F0"
                strokeWidth="2.5"
              />
              <path
                d="M32 17c-6.6 0-12 5.2-12 11.6 0 8.5 12 18.4 12 18.4s12-9.9 12-18.4C44 22.2 38.6 17 32 17Z"
                fill="#0D1B2A"
                stroke="#4CC9F0"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="28.5" r="4.2" fill="#4CC9F0" />
            </svg>
            <span className="optical-label">PinOor</span>
          </span>

          <button
            type="button"
            onClick={() => setWardDialogOpen(true)}
            aria-expanded={wardDialogOpen}
            className="hidden sm:inline-flex items-center gap-1.5 h-[40px] px-3.5 rounded-full border border-border bg-secondary/70 hover:bg-secondary text-[13px] font-semibold leading-none text-foreground cursor-pointer transition-colors duration-150 max-w-[220px]"
          >
            <MapPin
              size={15}
              strokeWidth={1.75}
              style={{ color: 'var(--accent-text)' }}
              className="shrink-0"
              aria-hidden="true"
            />
            <span className="truncate optical-label">
              {viewMode === 'ward' && activeWard
                ? activeWard.shortLabel
                : locale === 'ta'
                  ? 'நகரக் காட்சி'
                  : 'City view'}
            </span>
            <ChevronDown
              size={15}
              strokeWidth={1.75}
              className={`shrink-0 opacity-70 transition-transform duration-150 ${wardDialogOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Center: Spacious Search Shell */}
        <div className="relative order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-md lg:mx-auto min-w-0">
          <div className="w-full flex h-[44px] lg:h-[40px] items-center gap-2 rounded-xl border border-input bg-background pl-3.5 pr-2 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/35 transition-shadow">
            <Search
              size={16}
              className="shrink-0 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
              onChange={(e) => {
                setSearch(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && wardSuggestions.length > 0) {
                  e.preventDefault();
                  handleSelectWard(wardSuggestions[0].id);
                }
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="min-w-0 flex-1 h-full border-0 bg-transparent p-0 text-[15px] leading-none text-foreground placeholder:text-muted-foreground/75 outline-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
            />
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label={`Open quick jump palette (${shortcutLabel})`}
              className="hidden sm:inline-flex items-center justify-center shrink-0 h-6 px-2 rounded border border-border bg-secondary/75 text-[12px] font-medium leading-none text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <kbd className="font-sans leading-none whitespace-nowrap">{shortcutLabel}</kbd>
            </button>
          </div>

          {searchFocused &&
          search.trim().length >= 2 &&
          (serviceSuggestions.length > 0 || wardSuggestions.length > 0) ? (
            <div
              role="listbox"
              aria-label="Direct official services and ward suggestions"
              className="absolute left-0 right-0 top-[calc(100%+6px)] rounded-xl border border-border bg-popover text-popover-foreground shadow-xl overflow-hidden max-h-[65vh] overflow-y-auto pinor-scroll"
              style={{ zIndex: 1080 }}
            >
              {serviceSuggestions.length > 0 ? (
                <div className="border-b border-border/70">
                  <div className="px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground bg-secondary/40">
                    {locale === 'ta' ? 'நேரடி அரசு சேவைகள்' : 'Direct Official Services'}
                  </div>
                  {serviceSuggestions.map((svc) => (
                    <a
                      key={svc.id}
                      href={svc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={() => setSearchFocused(false)}
                      className="w-full min-h-[46px] px-3.5 py-2 flex items-center gap-2.5 text-left text-[14px] hover:bg-secondary/70 no-underline text-foreground"
                    >
                      <ExternalLink
                        size={15}
                        strokeWidth={1.75}
                        className="shrink-0"
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold truncate">{svc.title[locale]}</div>
                        <div className="text-[12px] text-muted-foreground truncate">
                          {svc.agency} · {svc.subtitle[locale]}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : null}

              {wardSuggestions.length > 0 ? (
                <div>
                  {serviceSuggestions.length > 0 ? (
                    <div className="px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground bg-secondary/40">
                      {locale === 'ta' ? 'வார்டுகள்' : 'Wards'}
                    </div>
                  ) : null}
                  {wardSuggestions.slice(0, 5).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectWard(w.id)}
                      className="w-full min-h-[46px] px-3.5 py-2 flex items-center gap-2.5 text-left text-[14px] hover:bg-secondary/70 cursor-pointer border-0 bg-transparent text-foreground"
                    >
                      <MapPin
                        size={16}
                        strokeWidth={1.75}
                        className="shrink-0"
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold truncate">
                          {w.ward} · {locale === 'ta' ? w.areaTa : w.area}
                        </div>
                        <div className="text-[12px] text-muted-foreground truncate">
                          {w.localBody === 'STM_PU' ? w.localBodyLabel : w.zone}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Right: Clean Utility Controls + Primary CTA */}
        <div className="flex items-center gap-1.5 ml-auto order-2 lg:order-3 shrink-0">
          {draftCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setDraftsDrawerOpen(true)}
              aria-label={`${t.savedDraftsBtn} (${draftCount})`}
              className="h-[44px] lg:h-[40px] px-2.5 gap-1.5 text-[13px] font-semibold leading-none whitespace-nowrap rounded-xl"
            >
              <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
              <span className="tabular font-bold">{draftCount}</span>
              <span className="hidden xl:inline">{t.savedDraftsBtn}</span>
            </Button>
          ) : null}

          <button
            type="button"
            onClick={() => setPortalsDrawerOpen(true)}
            aria-label={locale === 'ta' ? 'சமூக மையம்' : 'Community hub'}
            className="hidden md:inline-flex items-center gap-1.5 h-[40px] px-3 rounded-xl text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer transition-colors duration-150"
          >
            <ExternalLink size={15} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline optical-label">
              {locale === 'ta' ? 'சமூகம்' : 'Community'}
            </span>
          </button>

          <SegmentedToggle
            layoutId="locale-toggle-pill"
            ariaLabel={t.switchLanguage}
            value={locale}
            onChange={setLocale}
            options={[
              { value: 'en', label: 'EN', ariaLabel: 'English' },
              { value: 'ta', label: 'தமிழ்', ariaLabel: 'Tamil' }
            ]}
          />

          <SegmentedToggle
            layoutId="theme-toggle-pill"
            ariaLabel={isDark ? t.switchToLight : t.switchToDark}
            value={theme}
            onChange={handleSetTheme}
            className="hidden sm:inline-flex"
            options={[
              {
                value: 'dark',
                label: <Moon size={15} strokeWidth={1.75} />,
                ariaLabel: t.switchToDark
              },
              {
                value: 'light',
                label: <Sun size={15} strokeWidth={1.75} />,
                ariaLabel: t.switchToLight
              }
            ]}
          />

          <span className="sm:hidden">
            <button
              type="button"
              onClick={() => handleSetTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={isDark ? t.switchToLight : t.switchToDark}
              className="no-ghost-close"
            >
              {isDark ? <Sun size={19} strokeWidth={1.75} /> : <Moon size={19} strokeWidth={1.75} />}
            </button>
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            aria-label={t.reportIssue}
            onClick={openReportFlow}
            className="inline-flex items-center justify-center gap-1.5 h-[44px] lg:h-[40px] min-w-[44px] lg:min-w-0 px-3.5 rounded-lg text-[14px] font-semibold leading-none whitespace-nowrap cursor-pointer border-0 bg-[var(--cta-red)] hover:bg-[var(--cta-red-hover)] text-white transition-colors duration-150 shrink-0"
          >
            <Plus size={16} strokeWidth={2.2} className="shrink-0" />
            <span className="hidden sm:inline optical-label">{t.reportIssue}</span>
          </motion.button>
        </div>
      </header>

      {/* Offline status banner */}
      {isOffline ? (
        <div
          role="status"
          className="flex items-center justify-between flex-wrap gap-2 px-4 py-2 text-[14px] border-b shrink-0"
          style={{
            background: '#FEF3C7',
            color: '#451A03',
            borderColor: '#D97706'
          }}
        >
          <div className="flex items-center gap-2">
            <WifiOff size={17} strokeWidth={1.75} className="shrink-0" />
            <span>
              <strong>{t.offlineTitle}:</strong> {t.offlineBody} ({draftCount} {t.draftsCountLabel})
            </span>
          </div>
          {draftCount > 0 ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setDraftsDrawerOpen(true)}
              className="min-h-[36px] text-[13px] bg-white text-amber-950 border-amber-600"
            >
              {t.savedDraftsBtn} ({draftCount})
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Full-Bleed Map + Redesigned Right-Hand Ward Panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] relative overflow-hidden">
        {/* Map Pane (stays mounted on mobile underneath animated Feed sheet) */}
        <main className="relative min-h-0 flex-1 flex flex-col">
          <div className="relative flex-1 min-h-0">
            <ChennaiMap
              complaints={mapComplaints}
              selectedId={selectedId}
              activeWardId={activeWardId}
              viewMode={viewMode}
              resetViewSignal={resetViewSignal}
              userLocation={userLocation}
              focusUserSignal={focusUserSignal}
              theme={theme}
              locale={locale}
              viewState={viewState}
              onSelectIssue={handleSelectIssue}
              onSelectWard={handleSelectWard}
              reportPin={reportOpen ? { lat: reportPin.lat, lng: reportPin.lng } : null}
              pickingPin={reportOpen && pickingPin}
              onPickPin={handleMapPickPin}
            />

            {/* Floating Map-Native Controls (bottom-left) */}
            <div
              className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2"
              style={{ zIndex: 1004 }}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleLocateMe}
                disabled={locatingGps}
                className="inline-flex items-center gap-1.5 h-[44px] lg:h-[40px] px-3.5 rounded-xl border border-border bg-card/95 backdrop-blur-sm text-[14px] font-semibold text-foreground shadow-lg cursor-pointer hover:bg-secondary transition-colors disabled:opacity-70"
              >
                <LocateFixed size={15} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} className="shrink-0" aria-hidden="true" />
                <span className="optical-label">
                  {locatingGps
                    ? locale === 'ta'
                      ? 'தேடுகிறது…'
                      : 'Locating…'
                    : locale === 'ta'
                      ? 'என் இடம்'
                      : 'Locate me'}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setResetViewSignal((s) => s + 1)}
                className="hidden sm:inline-flex items-center gap-1.5 h-[40px] px-3 rounded-xl border border-border bg-card/95 backdrop-blur-sm text-[14px] font-semibold text-foreground shadow-lg cursor-pointer hover:bg-secondary transition-colors"
              >
                <RotateCcw size={15} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                <span className="optical-label">{locale === 'ta' ? 'மீட்டமை' : 'Reset view'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setPinGuideOpen(true)}
                className="inline-flex items-center gap-1.5 h-[44px] lg:h-[40px] px-3.5 rounded-xl border border-border bg-card/95 backdrop-blur-sm text-[14px] font-semibold shadow-lg cursor-pointer hover:bg-secondary transition-colors"
                style={{ color: 'var(--accent-text)' }}
              >
                <HelpCircle size={15} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                <span className="optical-label">{locale === 'ta' ? 'பின் வழிகாட்டி' : 'Pin guide'}</span>
              </motion.button>
            </div>

            {/* Quiet Independence Link above bottom-right attribution */}
            <button
              type="button"
              onClick={() => setPortalsDrawerOpen(true)}
              className="hidden sm:inline-flex items-center gap-1 absolute bottom-7 right-2 px-2.5 py-1 rounded-md border border-border bg-card/88 backdrop-blur-sm text-[13px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              style={{ zIndex: 1003 }}
            >
              <span>
                {locale === 'ta'
                  ? 'சுயாதீன கண்காணிப்பு · அதிகாரப்பூர்வ தளங்கள்'
                  : 'Independent tracker · Official portals'}
              </span>
            </button>

            {/* Mobile non-blocking pin picker pill */}
            {!isDesktop && reportOpen && pickingPin && !reportDrawerOpen ? (
              <div
                className="fixed bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-border bg-card shadow-xl max-w-[calc(100vw-24px)]"
                style={{ zIndex: 1055 }}
              >
                <Crosshair size={17} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                <span className="text-[13px] font-semibold tabular">
                  {reportPin.lat.toFixed(4)}, {reportPin.lng.toFixed(4)}
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setPickingPin(false);
                    setReportDrawerOpen(true);
                  }}
                  className="min-h-[38px] text-[13px] font-bold"
                >
                  {t.reportDonePicking}
                </Button>
              </div>
            ) : null}

            {/* Real Loading / Error Overlay */}
            {viewState === 'loading' || viewState === 'error' ? (
              <div
                className="absolute top-3 left-14 right-3 max-w-md p-4 rounded-xl border border-border bg-card shadow-xl"
                style={{ zIndex: 1005 }}
                role={viewState === 'error' ? 'alert' : 'status'}
              >
                <div className="flex items-center gap-2 font-bold text-[16px] mb-1">
                  {viewState === 'loading' ? (
                    <RefreshCw size={18} strokeWidth={1.75} />
                  ) : (
                    <AlertCircle size={18} strokeWidth={1.75} style={{ color: 'var(--status-red)' }} />
                  )}
                  <span>{viewState === 'loading' ? t.loadingTitle : t.errorTitle}</span>
                </div>
                <p className="text-[14px] m-0 mb-3 text-muted-foreground">
                  {viewState === 'loading' ? t.loadingBody : t.errorBody}
                </p>
                {viewState === 'error' ? (
                  <Button type="button" onClick={() => setViewState('normal')}>
                    {t.retry}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </main>

        {/* Right-Hand Ward Panel (desktop static rail; mobile animated slide-up sheet) */}
        <AnimatePresence>
          {!isDesktop && mobileView === 'feed' ? (
            <motion.div
              key="mobile-feed-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={() => setMobileView('map')}
              className="fixed inset-0 bg-black/40 lg:hidden"
              style={{ zIndex: 1018 }}
              aria-hidden="true"
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {isDesktop || mobileView === 'feed' ? (
            <motion.aside
              key="ward-panel-aside"
              aria-label="Ward panel"
              initial={isDesktop ? false : { y: '100%', opacity: 0.94 }}
              animate={{ y: 0, opacity: 1 }}
              exit={isDesktop ? undefined : { y: '100%', opacity: 0.94 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={
                isDesktop
                  ? 'flex flex-col min-h-0 min-w-0 border-l overflow-hidden'
                  : 'fixed inset-x-0 bottom-[52px] top-[72px] flex flex-col min-h-0 min-w-0 border-t rounded-t-2xl shadow-2xl overflow-hidden'
              }
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border-subtle)',
                zIndex: isDesktop ? undefined : 1020
              }}
            >
          <AnimatePresence mode="wait" initial={false}>
            {reportOpen && isDesktop ? (
              <motion.div
                key={panelKey}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 pinor-scroll"
              >
                <ReportPanel
                  complaints={complaints}
                  initialValues={resumeFormValues}
                  pin={reportPin}
                  pickingPin={pickingPin}
                  isOffline={isOffline}
                  locale={locale}
                  t={t}
                  onPinChange={setReportPin}
                  onTogglePickingPin={handleTogglePickingPin}
                  onUpvoteInstead={handleUpvoteInstead}
                  onSubmitOnline={handleSubmitReportOnline}
                  onSaveDraft={handleSaveReportDraft}
                  onClose={closeReportFlow}
                />
              </motion.div>
            ) : selected && isDesktop ? (
              <motion.div
                key={panelKey}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                {/* Single clean sticky header (no redundant floating × on desktop) */}
                <div
                  className="sticky top-0 z-10 flex items-center justify-between gap-2 px-5 h-[52px] border-b shrink-0"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)'
                  }}
                >
                  <button
                    type="button"
                    onClick={handleDismissSelected}
                    className="inline-flex items-center gap-1.5 h-8 px-2 -ml-2 rounded-lg text-[14px] font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer border-0 bg-transparent transition-colors shrink-0"
                  >
                    <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>{locale === 'ta' ? 'பட்டியல்' : 'Feed'}</span>
                  </button>

                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[13px] font-semibold tabular text-muted-foreground shrink-0">
                      {selected.id}
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-semibold border shrink-0"
                      style={{
                        background:
                          selected.status === 'in_progress'
                            ? 'var(--status-yellow-bg)'
                            : 'var(--surface-alt)',
                        color:
                          selected.status === 'in_progress'
                            ? 'var(--status-yellow-fg)'
                            : selected.status === 'confirmed' ||
                                selected.status === 'awaiting_confirmation'
                              ? 'var(--status-green)'
                              : selected.status === 'rejected'
                                ? 'var(--text-muted)'
                                : 'var(--status-red)',
                        borderColor:
                          selected.status === 'in_progress'
                            ? '#A16207'
                            : selected.status === 'confirmed' ||
                                selected.status === 'awaiting_confirmation'
                              ? 'var(--status-green)'
                              : selected.status === 'rejected'
                                ? 'var(--border)'
                                : 'var(--status-red)',
                        borderStyle:
                          selected.status === 'awaiting_confirmation' ? 'dashed' : 'solid'
                      }}
                    >
                      <span
                        className="inline-flex shrink-0"
                        dangerouslySetInnerHTML={{
                          __html: createLegendRingSvg(selected.status, isDark)
                        }}
                      />
                      <span className="whitespace-nowrap">
                        {getStatusLabel(selected.status, locale)}
                      </span>
                    </span>
                  </div>

                  <span className="w-[52px] shrink-0" aria-hidden="true" />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pinor-scroll">
                  {renderIssueSummary(selected)}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="feed-panel"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                {/* Ward Header + 4-Tile KPI Grid */}
                <div
                  className="p-4 lg:p-5 border-b shrink-0 flex flex-col gap-3.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h1 className="text-[20px] font-bold leading-tight m-0 truncate">
                        {viewMode === 'ward' && activeWard
                          ? `${activeWard.ward} · ${locale === 'ta' ? activeWard.areaTa : activeWard.area}`
                          : locale === 'ta'
                            ? 'தென் சென்னை நகரக் காட்சி'
                            : 'South Chennai city view'}
                      </h1>
                      <p className="text-[13px] text-muted-foreground m-0 mt-0.5 truncate">
                        {viewMode === 'ward' && activeWard
                          ? `${activeWard.localBody === 'STM_PU' ? activeWard.localBodyLabel : activeWard.zone} · ${locale === 'ta' ? 'பூட்டப்பட்டது' : 'Locked to ward'}`
                          : locale === 'ta'
                            ? 'அனைத்து வார்டுகளின் புகார்கள்'
                            : 'All corridor wards unlocked'}
                      </p>
                    </div>
                    {viewMode === 'ward' && activeWard ? (
                      <button
                        type="button"
                        onClick={handleSwitchToCityView}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-secondary/70 hover:bg-secondary text-[13px] font-semibold cursor-pointer shrink-0 transition-colors"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        <Globe size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                        <span className="optical-label">{locale === 'ta' ? 'நகரம்' : 'City view'}</span>
                      </button>
                    ) : savedWard ? (
                      <button
                        type="button"
                        onClick={() => handleSelectWard(savedWard.id)}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-secondary/70 hover:bg-secondary text-[13px] font-semibold cursor-pointer shrink-0 transition-colors"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        <MapPin size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                        <span className="optical-label">{savedWard.ward}</span>
                      </button>
                    ) : null}
                  </div>

                  {/* 4 Scannable KPI Tiles (Overdue & Hazards act as interactive filter toggles) */}
                  <div className="grid grid-cols-4 gap-2">
                    <div className="p-2.5 rounded-xl bg-secondary/60 border border-border text-center">
                      <div className="text-[22px] font-bold leading-none tabular">{kpis.total}</div>
                      <div className="text-[13px] text-muted-foreground mt-1 leading-none">
                        {locale === 'ta' ? 'மொத்தம்' : 'Total'}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-secondary/60 border border-border text-center">
                      <div className="text-[22px] font-bold leading-none tabular">{kpis.active}</div>
                      <div className="text-[13px] text-muted-foreground mt-1 leading-none">
                        {locale === 'ta' ? 'செயலில்' : 'Active'}
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={overdueOnly}
                      onClick={() => setOverdueOnly((v) => !v)}
                      className="p-2.5 rounded-xl border text-center cursor-pointer transition-colors duration-150"
                      style={{
                        background: overdueOnly ? 'var(--accent-surface)' : 'var(--surface-alt)',
                        borderColor: overdueOnly ? 'var(--accent)' : 'var(--border)'
                      }}
                    >
                      <div
                        className="text-[22px] font-bold leading-none tabular"
                        style={{ color: overdueOnly ? 'var(--accent-text)' : 'var(--text)' }}
                      >
                        {kpis.overdue}
                      </div>
                      <div
                        className="text-[13px] mt-1 leading-none"
                        style={{ color: overdueOnly ? 'var(--accent-text)' : 'var(--text-muted)' }}
                      >
                        {locale === 'ta' ? 'தாமதம்' : 'Overdue'}
                      </div>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={hazardsOnly}
                      onClick={() => setHazardsOnly((v) => !v)}
                      className="p-2.5 rounded-xl border text-center cursor-pointer transition-colors duration-150"
                      style={{
                        background: hazardsOnly ? 'rgba(220, 38, 38, 0.14)' : 'var(--surface-alt)',
                        borderColor: hazardsOnly ? 'var(--status-red)' : 'var(--border)'
                      }}
                    >
                      <div
                        className="text-[22px] font-bold leading-none tabular"
                        style={{ color: hazardsOnly ? 'var(--status-red)' : 'var(--text)' }}
                      >
                        {kpis.hazards}
                      </div>
                      <div
                        className="text-[13px] mt-1 leading-none"
                        style={{ color: hazardsOnly ? 'var(--status-red)' : 'var(--text-muted)' }}
                      >
                        {locale === 'ta' ? 'ஆபத்து' : 'Hazards'}
                      </div>
                    </motion.button>
                  </div>

                  {/* Single Clean Status Tab Bar */}
                  <div
                    className="flex items-center gap-1 overflow-x-auto"
                    role="group"
                    aria-label="Status filter"
                    style={{ scrollbarWidth: 'none' }}
                  >
                    {(
                      [
                        ['all', locale === 'ta' ? 'அனைத்து' : 'All', tabCounts.all],
                        ['open', locale === 'ta' ? 'திறந்தவை' : 'Open', tabCounts.open],
                        ['in_progress', locale === 'ta' ? 'பணி' : 'Active', tabCounts.in_progress],
                        ['awaiting_confirmation', locale === 'ta' ? 'உறுதி' : 'Verify', tabCounts.awaiting_confirmation],
                        ['appeals', locale === 'ta' ? 'முறையீடு' : 'Appeals', tabCounts.appeals]
                      ] as const
                    ).map(([key, label, count]) => {
                      const active = statusFilter === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setStatusFilter(key)}
                          aria-pressed={active}
                          className="relative inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-lg text-[13px] font-semibold leading-none cursor-pointer shrink-0 transition-colors duration-150"
                          style={{
                            color: active ? 'var(--accent-fg)' : 'var(--text-muted)',
                            background: 'transparent'
                          }}
                        >
                          {active ? (
                            <motion.span
                              layoutId="status-filter-pill"
                              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                              className="absolute inset-0 rounded-lg"
                              style={{ background: 'var(--accent)' }}
                            />
                          ) : null}
                          <span className="relative z-10 whitespace-nowrap">{label}</span>
                          <span className="relative z-10 tabular opacity-80">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Visible Category Filter (@coss/select) + Show Rejected toggle */}
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 min-w-0">
                      <Select
                        value={categoryFilter}
                        onValueChange={(val) => {
                          if (val) setCategoryFilter(val as 'all' | CategoryKey);
                        }}
                      >
                        <SelectTrigger
                          aria-label={t.reportCategoryLabel}
                          className="min-h-[38px] h-[38px] w-full text-[13px] font-medium"
                        >
                          <SelectValue>
                            {categoryFilter === 'all'
                              ? `${t.allCategories} (${categoryCounts.all})`
                              : `${locale === 'ta' ? CATEGORIES[categoryFilter].ta : CATEGORIES[categoryFilter].en} (${categoryCounts[categoryFilter] ?? 0})`}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectPopup>
                          <SelectItem value="all">
                            {t.allCategories} ({categoryCounts.all})
                          </SelectItem>
                          {ALL_CATEGORIES.map((key) => (
                            <SelectItem key={key} value={key}>
                              {locale === 'ta' ? CATEGORIES[key].ta : CATEGORIES[key].en} ({categoryCounts[key] ?? 0})
                            </SelectItem>
                          ))}
                        </SelectPopup>
                      </Select>
                    </div>

                    <div className="inline-flex items-center gap-2 h-[38px] px-1 shrink-0 whitespace-nowrap">
                      <Switch.Root
                        id="show-rejected-switch"
                        checked={showRejected}
                        onCheckedChange={setShowRejected}
                        aria-label={t.showRejected}
                        className="relative inline-flex h-[20px] w-[34px] shrink-0 cursor-pointer items-center rounded-full border border-border bg-secondary transition-colors duration-150 data-[checked]:border-[#0284C7] data-[checked]:bg-[#0284C7] dark:data-[checked]:border-[#38BDF8] dark:data-[checked]:bg-[#38BDF8]"
                      >
                        <Switch.Thumb className="pointer-events-none block h-[14px] w-[14px] translate-x-[2px] rounded-full bg-white shadow-xs transition-transform duration-150 data-[checked]:translate-x-[16px] dark:data-[checked]:bg-[#04111D]" />
                      </Switch.Root>
                      <label
                        htmlFor="show-rejected-switch"
                        className="text-[13px] font-medium text-muted-foreground hover:text-foreground cursor-pointer select-none optical-label"
                      >
                        {t.showRejected}
                      </label>
                    </div>
                  </div>
                </div>

                {/* Scannable Issue Cards List on recessed canvas */}
                <div
                  className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] pinor-scroll p-2.5 flex flex-col gap-2"
                  style={{ background: 'var(--feed-canvas)' }}
                >
                  <motion.ul
                    key={`${viewMode}-${activeWardId ?? 'all'}-${statusFilter}-${categoryFilter}-${overdueOnly}-${hazardsOnly}-${showRejected}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    className="list-none m-0 p-0 flex flex-col gap-2"
                  >
                    {filtered.length > 0 ? (
                      filtered.map((item) => {
                        const isSelected = selectedId === item.id;
                        const upvoted = upvotedIds.has(item.id);
                        return (
                          <li key={item.id} className="min-w-0">
                            <div
                              className={`rounded-xl border p-3.5 transition-[border-color,box-shadow,background-color] duration-150 flex items-start gap-3 cursor-pointer ${
                                isSelected
                                  ? 'ring-2 ring-[#0284C7]/45 dark:ring-[#38BDF8]/45 shadow-sm'
                                  : 'hover:border-[var(--accent)]/60 hover:shadow-sm'
                              }`}
                              style={{
                                background: 'var(--feed-card)',
                                borderColor: isSelected ? 'var(--accent)' : 'var(--border)'
                              }}
                              onClick={() => handleSelectIssue(item.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  handleSelectIssue(item.id);
                                }
                              }}
                            >
                              <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                                <div className="flex items-center gap-2 text-[13px] flex-wrap">
                                  <span
                                    className="inline-flex items-center gap-1.5 font-semibold"
                                    style={{ color: 'var(--text)' }}
                                  >
                                    <span
                                      className="inline-flex shrink-0"
                                      dangerouslySetInnerHTML={{
                                        __html: createLegendRingSvg(item.status, isDark)
                                      }}
                                    />
                                    <span>{getStatusLabel(item.status, locale)}</span>
                                  </span>
                                  <span className="text-muted-foreground tabular">
                                    · {item.ageDays === 0 ? t.today : `${item.ageDays}${t.daysAgo}`}
                                  </span>
                                </div>

                                <h3 className="m-0 text-[16px] font-semibold leading-snug text-foreground">
                                  {getTitle(item)}
                                </h3>

                                <div className="flex items-center gap-2 flex-wrap text-[13px] text-muted-foreground">
                                  <span>
                                    {item.ward} · {item.department}
                                  </span>
                                  {item.safetyHazard ? (
                                    <span
                                      className="font-semibold"
                                      style={{ color: 'var(--status-red)' }}
                                    >
                                      {t.hazardBadge}
                                    </span>
                                  ) : null}
                                  {item.overdue ? (
                                    <span
                                      className="px-2 py-0.5 rounded-md font-semibold leading-tight"
                                      style={{
                                        background: 'var(--status-yellow-bg)',
                                        color: 'var(--status-yellow-fg)'
                                      }}
                                    >
                                      {t.overdueBadge}
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              {/* Self-report muted badge OR single-pill Upvote trigger */}
                              {isOwnComplaint(item) ? (
                                <span
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={
                                    locale === 'ta'
                                      ? `உங்கள் புகார் · ${item.votes}`
                                      : `Your report · ${item.votes}`
                                  }
                                  className="shrink-0 flex flex-col items-center justify-center gap-0.5 min-w-[58px] min-h-[54px] px-2 rounded-lg border border-border bg-secondary/70 text-[11px] font-semibold leading-tight text-muted-foreground text-center select-none"
                                >
                                  <Check
                                    size={14}
                                    strokeWidth={1.75}
                                    className="shrink-0 opacity-80"
                                    aria-hidden="true"
                                  />
                                  <span className="tabular leading-none">
                                    {locale === 'ta' ? `உங்கள் · ${item.votes}` : `Yours · ${item.votes}`}
                                  </span>
                                </span>
                              ) : (
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  aria-pressed={upvoted}
                                  aria-label={`${upvoted ? t.upvoted : t.vote} ${item.id} (${item.votes})`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleUpvote(item.id);
                                  }}
                                  className="vote-btn shrink-0 flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[54px] px-2 rounded-lg border text-[13px] cursor-pointer transition-colors duration-150"
                                >
                                  <Vote
                                    size={16}
                                    strokeWidth={1.75}
                                    className="shrink-0"
                                    aria-hidden="true"
                                  />
                                  <VoteCount value={item.votes} />
                                </motion.button>
                              )}
                            </div>
                          </li>
                        );
                      })
                    ) : (
                      <li className="p-4 flex flex-col gap-3">
                        <div className="p-5 rounded-xl border border-border bg-card text-center flex flex-col items-center gap-2.5">
                          <MapPin
                            size={24}
                            strokeWidth={1.75}
                            style={{ color: 'var(--accent-text)' }}
                            aria-hidden="true"
                          />
                          <p className="m-0 text-[16px] font-bold text-foreground leading-snug">
                            {viewMode === 'ward' && activeWard
                              ? locale === 'ta'
                                ? `${activeWard.ward} இல் இன்னும் புகார்கள் இல்லை`
                                : `No issues pinned in ${activeWard.ward} yet`
                              : locale === 'ta'
                                ? 'இன்னும் புகார்கள் இல்லை'
                                : 'No issues pinned yet'}
                          </p>
                          <p className="m-0 text-[13px] text-muted-foreground leading-relaxed">
                            {locale === 'ta'
                              ? 'அருகில் ஏதேனும் பிரச்சினை உள்ளதா? முதல் புகாரை நீங்களே பதிவு செய்யலாம்.'
                              : 'Spot a problem nearby? Pin it on the map to alert neighbours and hand off to the official portal.'}
                          </p>
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={openReportFlow}
                              className="inline-flex items-center justify-center gap-1.5 h-[40px] px-4 rounded-lg text-[14px] font-semibold leading-none cursor-pointer border-0 bg-[var(--cta-red)] hover:bg-[var(--cta-red-hover)] text-white transition-colors"
                            >
                              <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                              <span className="optical-label">{t.reportIssue}</span>
                            </motion.button>
                            {categoryFilter !== 'all' || overdueOnly || hazardsOnly || statusFilter !== 'all' ? (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={clearFilters}
                                className="h-[40px] text-[13px]"
                              >
                                {t.clearFilters}
                              </Button>
                            ) : null}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl border border-border bg-card flex flex-col gap-2">
                          <div className="text-[12px] font-bold uppercase tracking-wide text-muted-foreground">
                            {locale === 'ta' ? 'விரைவு அரசு சேவைகள்' : 'Direct Official Services'}
                          </div>
                          <div className="grid grid-cols-1 gap-1.5">
                            {popularServices.map((svc) => (
                              <a
                                key={svc.id}
                                href={svc.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 rounded-lg border border-border/80 bg-secondary/45 hover:bg-secondary flex items-center justify-between gap-2 text-[13px] font-semibold text-foreground no-underline transition-colors"
                              >
                                <span className="truncate">{svc.title[locale]}</span>
                                <ExternalLink size={13} strokeWidth={1.75} className="shrink-0 opacity-75" aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        </div>
                      </li>
                    )}
                  </motion.ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Compact mobile/tablet bottom navigation (< lg) */}
      <nav
        className="grid grid-cols-3 border-t lg:hidden shrink-0"
        style={{ background: 'var(--surface)', borderColor: 'var(--border-subtle)' }}
        aria-label="Mobile view switcher"
      >
        <button
          type="button"
          onClick={() => setMobileView('map')}
          aria-pressed={mobileView === 'map'}
          className="relative min-h-[52px] inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold border-0 cursor-pointer"
          style={{
            background: 'transparent',
            color: mobileView === 'map' ? 'var(--accent-text)' : 'var(--text-muted)'
          }}
        >
          {mobileView === 'map' ? (
            <motion.span
              layoutId="mobile-nav-indicator"
              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              className="absolute top-0 left-4 right-4 h-0.5 rounded-full"
              style={{ background: 'var(--accent)' }}
            />
          ) : null}
          <MapIcon size={18} strokeWidth={1.75} />
          <span>{t.tabMap}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView('feed')}
          aria-pressed={mobileView === 'feed'}
          className="relative min-h-[52px] inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold border-0 cursor-pointer"
          style={{
            background: 'transparent',
            color: mobileView === 'feed' ? 'var(--accent-text)' : 'var(--text-muted)'
          }}
        >
          {mobileView === 'feed' ? (
            <motion.span
              layoutId="mobile-nav-indicator"
              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              className="absolute top-0 left-4 right-4 h-0.5 rounded-full"
              style={{ background: 'var(--accent)' }}
            />
          ) : null}
          <List size={18} strokeWidth={1.75} />
          <span>{t.tabFeed}</span>
        </button>
        <button
          type="button"
          onClick={() => setFilterDrawerOpen(true)}
          className="relative min-h-[52px] inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold border-0 cursor-pointer"
          style={{
            background: 'transparent',
            color: 'var(--text-muted)'
          }}
        >
          <Filter size={18} strokeWidth={1.75} />
          <span>{t.filters}</span>
        </button>
      </nav>

      {/* Cmd+K Command Palette */}
      <JumpCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        complaints={complaints}
        draftCount={draftCount}
        locale={locale}
        t={t}
        onSelectComplaint={handleSelectIssue}
        onSelectWard={(wardLabel) => {
          const match = searchSouthChennaiWards(wardLabel)[0];
          if (match) handleSelectWard(match.id);
          else setSearch(wardLabel);
          if (!isDesktop) setMobileView('feed');
        }}
        onOpenReport={openReportFlow}
        onOpenDrafts={() => setDraftsDrawerOpen(true)}
        onOpenPortals={() => setPortalsDrawerOpen(true)}
      />

      <OfficialPortalsDrawer
        open={portalsDrawerOpen}
        onOpenChange={setPortalsDrawerOpen}
        locale={locale}
        closeLabel={t.close}
        complaints={scopedComplaints}
        canInstallPwa={Boolean(installPrompt)}
        isInstalledPwa={isInstalledPwa}
        isIosSafari={isIosSafari}
        onInstallPwa={() => void handleInstallPwa()}
        scopeLabel={
          viewMode === 'ward' && activeWard
            ? `${activeWard.ward} · ${locale === 'ta' ? activeWard.areaTa : activeWard.area}`
            : locale === 'ta'
              ? 'தென் சென்னை நகரக் காட்சி'
              : 'South Chennai city view'
        }
      />

      <PinGuideDrawer
        open={pinGuideOpen}
        onOpenChange={setPinGuideOpen}
        theme={theme}
        locale={locale}
        closeLabel={t.close}
      />

      <WardOnboardingDialog
        open={wardDialogOpen}
        onOpenChange={setWardDialogOpen}
        locale={locale}
        onSelectWard={handleSelectWard}
        onLocationDetected={(fix) => {
          setUserLocation(fix);
          setReportPin({
            lat: fix.lat,
            lng: fix.lng,
            accuracyMeters: fix.accuracy,
            capturedAt: new Date().toISOString(),
            locationUnverified: false
          });
          setFocusUserSignal((s) => s + 1);
        }}
        onChooseCityView={() => {
          handleSwitchToCityView();
          setWardDialogOpen(false);
        }}
      />

      <NightOpsDrawer
        open={filterDrawerOpen}
        onOpenChange={setFilterDrawerOpen}
        title={t.filters}
        closeLabel={t.close}
      >
        <div className="flex flex-col gap-4">
          {filterSheetContent}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFilterDrawerOpen(false);
              setPortalsDrawerOpen(true);
            }}
            className="min-h-[44px] justify-between"
          >
            <span>{locale === 'ta' ? 'அதிகாரப்பூர்வ தளங்கள்' : 'Official civic portals'}</span>
            <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </NightOpsDrawer>

      <NightOpsDrawer
        open={detailDrawerOpen && Boolean(selected)}
        onOpenChange={(open) => {
          setDetailDrawerOpen(open);
          if (!open) handleDismissSelected();
        }}
        title={selected ? selected.id : t.tabDetail}
        description={selected ? `${selected.ward} · ${selected.area}` : undefined}
        closeLabel={t.close}
      >
        {selected ? renderIssueSummary(selected) : null}
      </NightOpsDrawer>

      <NightOpsDrawer
        open={reportDrawerOpen && reportOpen && !isDesktop}
        onOpenChange={(open) => {
          setReportDrawerOpen(open);
          if (!open && !pickingPin) closeReportFlow();
        }}
        title={t.reportTitle}
        description={t.reportSubtitle}
        closeLabel={t.close}
      >
        <ReportPanel
          complaints={complaints}
          initialValues={resumeFormValues}
          pin={reportPin}
          pickingPin={pickingPin}
          isOffline={isOffline}
          locale={locale}
          t={t}
          onPinChange={setReportPin}
          onTogglePickingPin={handleTogglePickingPin}
          onUpvoteInstead={handleUpvoteInstead}
          onSubmitOnline={handleSubmitReportOnline}
          onSaveDraft={handleSaveReportDraft}
          onClose={closeReportFlow}
        />
      </NightOpsDrawer>

      <SavedDraftsDrawer
        open={draftsDrawerOpen}
        onOpenChange={setDraftsDrawerOpen}
        drafts={drafts}
        isOffline={isOffline}
        locale={locale}
        t={t}
        onResumeDraft={handleResumeDraft}
        onSubmitDraft={handleSubmitDraftNow}
        onDeleteDraft={handleDeleteDraft}
      />

      {toastMsg ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          role="status"
          className="fixed bottom-16 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-[14px] font-semibold shadow-xl max-w-[calc(100vw-24px)]"
          style={{ zIndex: 1080 }}
        >
          {toastMsg}
        </motion.div>
      ) : null}
    </div>
  );
}
