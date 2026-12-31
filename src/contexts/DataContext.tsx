import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppSettings,
  Campaign,
  FilterState,
  MetricRecord,
  PlatformId,
  SourceRegisterEntry,
  StagingStoreSnapshot,
  UploadLog,
} from '../types';
import { TS2596_INITIAL_ENTRIES } from '../data/masterBrief';
import { generateDemoRecords } from '../utils/demoData';
import { generateAlerts } from '../utils/derivedMetrics';
import { idbDelete, idbGet, idbSet } from '../utils/storage';

const DEFAULT_SETTINGS: AppSettings = {
  dateFormat: 'DD/MM/YYYY',
  dataMode: 'demo',
  thresholds: {
    staleManualDays: Number(import.meta.env.VITE_DEFAULT_STALE_DAYS) || 35,
    donationDropPercent: 15,
    emailOpenDropPercent: 4,
    minPaymentSuccessRate: 93,
  },
  sheetsUrls: {},
  onboardingCompleted: false,
  privacyNoticeDismissed: false,
};

const DEFAULT_FILTERS: FilterState = {
  dateRange: '30d',
  customStart: '',
  customEnd: '',
  platform: 'all',
  campaign: 'all',
  comparePrevious: true,
};

interface DataContextValue {
  loading: boolean;
  // Raw store slices
  activeRecords: MetricRecord[];
  filteredRecords: MetricRecord[];
  previousRecords: MetricRecord[];
  uploadedRecords: MetricRecord[];
  campaigns: Campaign[];
  uploadLogs: UploadLog[];
  sourceRegister: SourceRegisterEntry[];
  lastUpdatedByPlatform: Partial<Record<PlatformId, string>>;
  alerts: Alert[];
  activeAlertsCount: number;
  settings: AppSettings;
  filters: FilterState;
  availableCampaignNames: string[];

  // Actions
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  updateSettings: (partial: Partial<AppSettings>) => void;
  importRecords: (
    records: MetricRecord[],
    log: UploadLog,
    campaignUpdates?: Campaign[]
  ) => void;
  addSourceRegisterEntry: (entry: Omit<SourceRegisterEntry, 'id'>) => void;
  updateSourceRegisterEntry: (id: string, patch: Partial<SourceRegisterEntry>) => void;
  deleteSourceRegisterEntry: (id: string) => void;
  dismissAlert: (id: string) => void;
  resetDismissedAlerts: () => void;
  exportBackupJson: () => StagingStoreSnapshot;
  restoreBackupJson: (snapshot: StagingStoreSnapshot) => void;
  resetUploadedData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const demoSeed = useMemo(() => generateDemoRecords(), []);

  const [uploadedRecords, setUploadedRecords] = useState<MetricRecord[]>([]);
  const [uploadedCampaigns, setUploadedCampaigns] = useState<Campaign[]>([]);
  const [uploadLogs, setUploadLogs] = useState<UploadLog[]>([]);
  const [uploadedLastUpdated, setUploadedLastUpdated] = useState<Partial<Record<PlatformId, string>>>({});
  const [sourceRegister, setSourceRegister] = useState<SourceRegisterEntry[]>(TS2596_INITIAL_ENTRIES);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  // Hydrate from IndexedDB / localStorage on mount
  useEffect(() => {
    let mounted = true;
    async function load() {
      const [
        savedRecords,
        savedCampaigns,
        savedLogs,
        savedUpdated,
        savedRegister,
        savedSettings,
        savedDismissed,
      ] = await Promise.all([
        idbGet<MetricRecord[]>('uploaded_records'),
        idbGet<Campaign[]>('uploaded_campaigns'),
        idbGet<UploadLog[]>('upload_logs'),
        idbGet<Partial<Record<PlatformId, string>>>('uploaded_last_updated'),
        idbGet<SourceRegisterEntry[]>('source_register'),
        idbGet<AppSettings>('settings'),
        idbGet<string[]>('dismissed_alerts'),
      ]);

      if (!mounted) return;
      if (savedRecords) setUploadedRecords(savedRecords);
      if (savedCampaigns) setUploadedCampaigns(savedCampaigns);
      if (savedLogs) setUploadLogs(savedLogs);
      if (savedUpdated) setUploadedLastUpdated(savedUpdated);
      if (savedRegister && savedRegister.length > 0) setSourceRegister(savedRegister);
      if (savedSettings) setSettings({ ...DEFAULT_SETTINGS, ...savedSettings, thresholds: { ...DEFAULT_SETTINGS.thresholds, ...savedSettings.thresholds } });
      if (savedDismissed) setDismissedAlertIds(savedDismissed);
      setLoading(false);
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist slices when updated (after initial hydration)
  useEffect(() => {
    if (!loading) idbSet('uploaded_records', uploadedRecords);
  }, [uploadedRecords, loading]);
  useEffect(() => {
    if (!loading) idbSet('uploaded_campaigns', uploadedCampaigns);
  }, [uploadedCampaigns, loading]);
  useEffect(() => {
    if (!loading) idbSet('upload_logs', uploadLogs);
  }, [uploadLogs, loading]);
  useEffect(() => {
    if (!loading) idbSet('uploaded_last_updated', uploadedLastUpdated);
  }, [uploadedLastUpdated, loading]);
  useEffect(() => {
    if (!loading) idbSet('source_register', sourceRegister);
  }, [sourceRegister, loading]);
  useEffect(() => {
    if (!loading) idbSet('settings', settings);
  }, [settings, loading]);
  useEffect(() => {
    if (!loading) idbSet('dismissed_alerts', dismissedAlertIds);
  }, [dismissedAlertIds, loading]);

  // Active dataset depends on settings.dataMode ('demo' vs 'live')
  const activeRecords = useMemo(
    () => (settings.dataMode === 'demo' ? demoSeed.records : uploadedRecords),
    [settings.dataMode, demoSeed.records, uploadedRecords]
  );

  const campaigns = useMemo(
    () => (settings.dataMode === 'demo' ? demoSeed.campaigns : uploadedCampaigns),
    [settings.dataMode, demoSeed.campaigns, uploadedCampaigns]
  );

  const lastUpdatedByPlatform = useMemo(
    () => (settings.dataMode === 'demo' ? demoSeed.lastUpdatedByPlatform : uploadedLastUpdated),
    [settings.dataMode, demoSeed.lastUpdatedByPlatform, uploadedLastUpdated]
  );

  const combinedUploadLogs = useMemo(
    () => (settings.dataMode === 'demo' ? [...uploadLogs, ...demoSeed.uploadLogs] : uploadLogs),
    [settings.dataMode, uploadLogs, demoSeed.uploadLogs]
  );

  const availableCampaignNames = useMemo(() => {
    const set = new Set<string>();
    for (const c of campaigns) set.add(c.name);
    for (const r of activeRecords) {
      if (r.campaign) set.add(r.campaign);
    }
    return Array.from(set).sort();
  }, [campaigns, activeRecords]);

  // Date-range filtering + previous-period slicing
  const { filteredRecords, previousRecords } = useMemo(() => {
    const base = activeRecords.filter((r) => {
      if (filters.platform !== 'all' && r.platform !== filters.platform) return false;
      if (filters.campaign !== 'all' && r.campaign !== filters.campaign) return false;
      return true;
    });

    if (filters.dateRange === 'all' || base.length === 0) {
      return { filteredRecords: base, previousRecords: [] };
    }

    const dates = base.map((r) => r.date).sort();
    const maxDateStr = filters.dateRange === 'custom' && filters.customEnd
      ? filters.customEnd
      : dates[dates.length - 1];
    const maxDate = new Date(`${maxDateStr}T23:59:59`);

    let startDate: Date;
    let windowDays = 30;

    if (filters.dateRange === 'custom' && filters.customStart) {
      startDate = new Date(`${filters.customStart}T00:00:00`);
      windowDays = Math.max(1, Math.round((maxDate.getTime() - startDate.getTime()) / 86400000));
    } else {
      windowDays = filters.dateRange === '7d' ? 7 : filters.dateRange === '90d' ? 90 : 30;
      startDate = new Date(maxDate);
      startDate.setDate(startDate.getDate() - windowDays + 1);
      startDate.setHours(0, 0, 0, 0);
    }

    const prevEnd = new Date(startDate);
    prevEnd.setDate(prevEnd.getDate() - 1);
    const prevStart = new Date(prevEnd);
    prevStart.setDate(prevStart.getDate() - windowDays + 1);

    const startIso = startDate.toISOString().slice(0, 10);
    const endIso = maxDate.toISOString().slice(0, 10);
    const prevStartIso = prevStart.toISOString().slice(0, 10);
    const prevEndIso = prevEnd.toISOString().slice(0, 10);

    return {
      filteredRecords: base.filter((r) => r.date >= startIso && r.date <= endIso),
      previousRecords: base.filter((r) => r.date >= prevStartIso && r.date <= prevEndIso),
    };
  }, [activeRecords, filters]);

  const alerts = useMemo(() => {
    const raw = generateAlerts(activeRecords, lastUpdatedByPlatform, settings.thresholds);
    return raw.map((a) => ({ ...a, dismissed: dismissedAlertIds.includes(a.id) }));
  }, [activeRecords, lastUpdatedByPlatform, settings.thresholds, dismissedAlertIds]);

  const activeAlertsCount = useMemo(
    () => alerts.filter((a) => !a.dismissed).length,
    [alerts]
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
      thresholds: partial.thresholds
        ? { ...prev.thresholds, ...partial.thresholds }
        : prev.thresholds,
      sheetsUrls: partial.sheetsUrls
        ? { ...prev.sheetsUrls, ...partial.sheetsUrls }
        : prev.sheetsUrls,
    }));
  }, []);

  const importRecords = useCallback(
    (records: MetricRecord[], log: UploadLog, campaignUpdates?: Campaign[]) => {
      setUploadedRecords((prev) => [...prev, ...records]);
      setUploadLogs((prev) => [log, ...prev]);
      setUploadedLastUpdated((prev) => ({
        ...prev,
        [log.platform]: new Date().toISOString(),
      }));
      if (campaignUpdates && campaignUpdates.length > 0) {
        setUploadedCampaigns((prev) => [...prev, ...campaignUpdates]);
      }
      // Switch automatically to live uploaded data so users immediately see their CSV!
      setSettings((prev) => ({ ...prev, dataMode: 'live' }));
    },
    []
  );

  const addSourceRegisterEntry = useCallback((entry: Omit<SourceRegisterEntry, 'id'>) => {
    const id = `sr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setSourceRegister((prev) => [...prev, { ...entry, id }]);
  }, []);

  const updateSourceRegisterEntry = useCallback(
    (id: string, patch: Partial<SourceRegisterEntry>) => {
      setSourceRegister((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    },
    []
  );

  const deleteSourceRegisterEntry = useCallback((id: string) => {
    setSourceRegister((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setDismissedAlertIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const resetDismissedAlerts = useCallback(() => {
    setDismissedAlertIds([]);
  }, []);

  const exportBackupJson = useCallback((): StagingStoreSnapshot => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      records: uploadedRecords,
      campaigns: uploadedCampaigns,
      uploadLogs,
      sourceRegister,
      settings,
      lastUpdatedByPlatform: uploadedLastUpdated,
    };
  }, [uploadedRecords, uploadedCampaigns, uploadLogs, sourceRegister, settings, uploadedLastUpdated]);

  const restoreBackupJson = useCallback((snapshot: StagingStoreSnapshot) => {
    if (Array.isArray(snapshot.records)) setUploadedRecords(snapshot.records);
    if (Array.isArray(snapshot.campaigns)) setUploadedCampaigns(snapshot.campaigns);
    if (Array.isArray(snapshot.uploadLogs)) setUploadLogs(snapshot.uploadLogs);
    if (Array.isArray(snapshot.sourceRegister)) setSourceRegister(snapshot.sourceRegister);
    if (snapshot.lastUpdatedByPlatform) setUploadedLastUpdated(snapshot.lastUpdatedByPlatform);
    if (snapshot.settings) setSettings({ ...DEFAULT_SETTINGS, ...snapshot.settings });
  }, []);

  const resetUploadedData = useCallback(() => {
    setUploadedRecords([]);
    setUploadedCampaigns([]);
    setUploadLogs([]);
    setUploadedLastUpdated({});
    setSourceRegister(TS2596_INITIAL_ENTRIES);
    setDismissedAlertIds([]);
    idbDelete('uploaded_records');
    idbDelete('uploaded_campaigns');
    idbDelete('upload_logs');
    idbDelete('uploaded_last_updated');
    idbDelete('dismissed_alerts');
  }, []);

  return (
    <DataContext.Provider
      value={{
        loading,
        activeRecords,
        filteredRecords,
        previousRecords,
        uploadedRecords,
        campaigns,
        uploadLogs: combinedUploadLogs,
        sourceRegister,
        lastUpdatedByPlatform,
        alerts,
        activeAlertsCount,
        settings,
        filters,
        availableCampaignNames,
        setFilters,
        updateSettings,
        importRecords,
        addSourceRegisterEntry,
        updateSourceRegisterEntry,
        deleteSourceRegisterEntry,
        dismissAlert,
        resetDismissedAlerts,
        exportBackupJson,
        restoreBackupJson,
        resetUploadedData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
