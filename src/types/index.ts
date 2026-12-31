export type PlatformId =
  | 'ga4'
  | 'search_console'
  | 'instagram'
  | 'linkedin'
  | 'youtube'
  | 'flodesk'
  | 'razorpay'
  | 'campaigns';

export type SourceType = 'live_api' | 'manual_csv' | 'demo';

export type ChannelSlug =
  | 'web'
  | 'search'
  | 'social'
  | 'video'
  | 'email'
  | 'donations'
  | 'campaigns';

export type UserRole = 'admin' | 'viewer';

export type DateFormatOption = 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY';

export interface Platform {
  id: PlatformId;
  name: string;
  shortName: string;
  category: string;
  channelSlug: ChannelSlug;
  functionDescription: string;
  connectionType: 'live_api' | 'manual_csv';
  defaultRefreshCadence: string;
  owner: string;
  piiRisk: 'high' | 'medium' | 'none';
  apiLimitation: string;
  expectedColumns: string[];
  requiredColumns: string[];
  columnAliases: Record<string, string[]>;
  numericColumns: string[];
  color: string;
  csvFilename: string;
}

export interface MetricDefinition {
  id: string;
  name: string;
  platform: PlatformId | 'derived';
  category: string;
  unit: 'number' | 'currency_inr' | 'percent' | 'seconds' | 'rank' | 'ratio';
  definition: string;
  formula: string;
  source: string;
  refreshType: 'Live API Feed' | 'Manual CSV' | 'Derived';
  owner: string;
  higherIsBetter: boolean;
}

export interface MetricRecord {
  id: string;
  date: string; // ISO YYYY-MM-DD
  platform: PlatformId;
  metric: string;
  value: number;
  campaign?: string;
  source_type: SourceType;
  updated_at: string; // ISO timestamp
}

export interface Campaign {
  id: string;
  name: string;
  program: string;
  status: 'active' | 'completed' | 'planned';
  startDate: string;
  endDate: string;
  targetInr: number;
  raisedInr: number;
  spendInr: number;
  reach: number;
  clicks: number;
  donations: number;
  topChannel: PlatformId;
  source_type: SourceType;
  updated_at: string;
}

export interface PiiScrubResult {
  removedColumns: string[];
  keptColumns: string[];
  rowsProcessed: number;
  patternsMatched: { column: string; reason: string }[];
}

export interface UploadLog {
  id: string;
  timestamp: string;
  platform: PlatformId;
  filename: string;
  rowsImported: number;
  rowsSkipped: number;
  piiRemovedCount: number;
  piiRemovedColumns: string[];
  mappedColumns: Record<string, string>;
  sourceLabel: 'CSV Upload' | 'Google Sheets CSV URL';
  uploadedBy: string;
  status: 'success' | 'warning' | 'error';
  notes?: string;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category: 'donations' | 'email' | 'freshness' | 'payments' | 'social' | 'privacy';
  title: string;
  description: string;
  recommendation: string;
  platform?: PlatformId;
  createdAt: string;
  metricValue?: string;
  threshold?: string;
  dismissed?: boolean;
}

export interface SourceRegisterEntry {
  id: string;
  measure: string;
  period: string;
  sourceReference: string;
  value: number;
  refreshRoute: string;
  evidenceConfirms: string;
  evidenceDoesNotConfirm: string;
  owner: string;
  dateEntered: string;
  duplicateNotes: string;
  verifiedFromReport: boolean;
}

export interface AlertThresholds {
  staleManualDays: number;
  donationDropPercent: number;
  emailOpenDropPercent: number;
  minPaymentSuccessRate: number;
}

export interface AppSettings {
  dateFormat: DateFormatOption;
  dataMode: 'demo' | 'live';
  thresholds: AlertThresholds;
  sheetsUrls: Partial<Record<PlatformId, string>>;
  onboardingCompleted: boolean;
  privacyNoticeDismissed: boolean;
}

export interface FilterState {
  dateRange: '7d' | '30d' | '90d' | 'all' | 'custom';
  customStart: string;
  customEnd: string;
  platform: PlatformId | 'all';
  campaign: string; // 'all' or campaign name
  comparePrevious: boolean;
}

export interface FeedbackEntry {
  id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  createdAt: string;
}

export interface UserSession {
  role: UserRole;
  displayName: string;
  email: string;
}

export interface StagingStoreSnapshot {
  version: number;
  exportedAt: string;
  records: MetricRecord[];
  campaigns: Campaign[];
  uploadLogs: UploadLog[];
  sourceRegister: SourceRegisterEntry[];
  settings: AppSettings;
  lastUpdatedByPlatform: Partial<Record<PlatformId, string>>;
}
