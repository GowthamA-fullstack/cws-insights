import {
  Home,
  LayoutDashboard,
  Globe,
  Search,
  Share2,
  Video,
  Mail,
  HeartHandshake,
  Megaphone,
  FileBarChart2,
  UploadCloud,
  BookOpen,
  Database,
  BellRing,
  ClipboardCheck,
  Microscope,
  Network,
  CalendarClock,
  Users,
  Settings,
  Printer,
  HelpCircle,
  Shield,
  MessageSquare,
} from 'lucide-react';
import React from 'react';

export interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  group: 'Core' | 'Channels' | 'Data & Ops' | 'Project Brief' | 'More';
  keywords?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, group: 'Core', keywords: 'landing hero overview' },
  { label: 'Dashboard Overview', to: '/dashboard', icon: LayoutDashboard, group: 'Core', keywords: 'kpi charts summary funnel' },
  { label: 'Monthly Report', to: '/report', icon: Printer, group: 'Core', keywords: 'print pdf export summary' },

  { label: 'Web (GA4)', to: '/channels/web', icon: Globe, group: 'Channels', keywords: 'sessions users pageviews bounce' },
  { label: 'Search (GSC)', to: '/channels/search', icon: Search, group: 'Channels', keywords: 'seo impressions clicks ctr position' },
  { label: 'Social (IG & LI)', to: '/channels/social', icon: Share2, group: 'Channels', keywords: 'instagram linkedin followers reach engagement' },
  { label: 'Video (YouTube)', to: '/channels/video', icon: Video, group: 'Channels', keywords: 'views watch time subscribers' },
  { label: 'Email (Flodesk)', to: '/channels/email', icon: Mail, group: 'Channels', keywords: 'newsletter open rate click rate unsubscribes' },
  { label: 'Donations (Razorpay)', to: '/channels/donations', icon: HeartHandshake, group: 'Channels', keywords: 'gross revenue donors recurring payment success' },
  { label: 'Campaigns', to: '/channels/campaigns', icon: Megaphone, group: 'Channels', keywords: 'wild seve shaale surakshe drives' },

  { label: 'Annual Report (TS2596)', to: '/annual-report', icon: FileBarChart2, group: 'Data & Ops', keywords: 'source register blogs webinars media talks FY2024-25' },
  { label: 'Data Upload Center', to: '/upload', icon: UploadCloud, group: 'Data & Ops', keywords: 'csv drag drop pii scrub schema drift sheets' },
  { label: 'Data Sources & Status', to: '/sources', icon: Database, group: 'Data & Ops', keywords: '8 silos freshness live manual stale' },
  { label: 'Alerts & Insights', to: '/alerts', icon: BellRing, group: 'Data & Ops', keywords: 'warnings thresholds rules' },
  { label: 'Metric Glossary', to: '/glossary', icon: BookOpen, group: 'Data & Ops', keywords: 'definitions formulas owner' },

  { label: 'Handover Guide', to: '/handover', icon: ClipboardCheck, group: 'Project Brief', keywords: 'monthly routine checklist troubleshooting non-programmer' },
  { label: 'Research & Evidence', to: '/research', icon: Microscope, group: 'Project Brief', keywords: 'interviews puttenahalli quotes benchmark case studies' },
  { label: 'Solution Architecture', to: '/architecture', icon: Network, group: 'Project Brief', keywords: 'looker studio sheets webhook postgres metabase matrix' },
  { label: '90-Day Roadmap', to: '/roadmap', icon: CalendarClock, group: 'Project Brief', keywords: 'timeline milestones phases' },
  { label: 'About & Team', to: '/about', icon: Users, group: 'Project Brief', keywords: 'gowtham vikas poorvi vaishnavi srushti sneha atria sip' },

  { label: 'Settings', to: '/settings', icon: Settings, group: 'More', keywords: 'theme date format backup restore reset thresholds' },
  { label: 'Help & FAQ', to: '/help', icon: HelpCircle, group: 'More', keywords: 'support questions guide' },
  { label: 'Privacy Policy', to: '/privacy', icon: Shield, group: 'More', keywords: 'dpdp pii aggregate' },
  { label: 'Contact / Feedback', to: '/contact', icon: MessageSquare, group: 'More', keywords: 'feedback mailto report issue' },
];

export const NAV_GROUPS: NavItem['group'][] = ['Core', 'Channels', 'Data & Ops', 'Project Brief', 'More'];
