import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Leaf,
  LogOut,
  ShieldCheck,
  WifiOff,
  Compass,
  UserCircle2,
} from 'lucide-react';
import { NAV_GROUPS, NAV_ITEMS } from './navConfig';
import { GlobalSearchModal } from './GlobalSearchModal';
import { OnboardingTour } from '../common/OnboardingTour';
import { useTheme } from '../../contexts/ThemeContext';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PROJECT_META } from '../../data/masterBrief';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { activeAlertsCount, settings, updateSettings } = useData();
  const { user, logout } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Global keyboard shortcut Cmd/Ctrl+K for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const handleOn = () => setIsOffline(false);
    const handleOff = () => setIsOffline(true);
    window.addEventListener('online', handleOn);
    window.addEventListener('offline', handleOff);
    return () => {
      window.removeEventListener('online', handleOn);
      window.removeEventListener('offline', handleOff);
    };
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const currentNav = NAV_ITEMS.find((n) => n.to === location.pathname);

  // Landing page uses full-width layout with sticky navbar + footer (no sidebar clutter)
  const isLanding = location.pathname === '/';

  const renderSidebarContent = (mobile = false) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 h-16 border-b border-forest-800/40 dark:border-forest-800 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amberwarm-500 flex items-center justify-center shadow-sm shrink-0">
            <Leaf className="w-5 h-5 text-forest-950" />
          </div>
          {(!sidebarCollapsed || mobile) && (
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-white leading-tight truncate">
                {PROJECT_META.title}
              </p>
              <p className="text-[10px] text-forest-200 leading-tight truncate">
                CWS Bengaluru
              </p>
            </div>
          )}
        </Link>
        {mobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="text-forest-100 hover:text-white p-1"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4" aria-label="Sidebar navigation">
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group}>
              {(!sidebarCollapsed || mobile) && (
                <p className="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-widest text-forest-300/80">
                  {group}
                </p>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={sidebarCollapsed && !mobile ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-forest-700 text-amberwarm-300 shadow-sm'
                            : 'text-forest-100/85 hover:bg-forest-800/80 hover:text-white'
                        } ${sidebarCollapsed && !mobile ? 'justify-center' : ''}`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!sidebarCollapsed || mobile) && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {!mobile && (
        <div className="p-2.5 border-t border-forest-800/60 shrink-0">
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium text-forest-200 hover:bg-forest-800 hover:text-white transition-colors"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!sidebarCollapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-earth-50 dark:bg-forest-950 text-forest-950 dark:text-earth-50">
      {/* Desktop Sidebar */}
      {!isLanding && (
        <aside
          className={`hidden lg:flex flex-col fixed top-0 left-0 h-screen z-30 bg-forest-900 dark:bg-forest-950 border-r border-forest-800 transition-all duration-200 no-print ${
            sidebarCollapsed ? 'w-16' : 'w-64'
          }`}
        >
          {renderSidebarContent(false)}
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-forest-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-forest-900 text-white shadow-soft-lg z-10">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          !isLanding ? (sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64') : ''
        }`}
      >
        {/* Sticky Top Navbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 dark:bg-forest-950/90 backdrop-blur-md border-b border-earth-200 dark:border-forest-800 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-earth-100 dark:hover:bg-forest-800 text-forest-800 dark:text-earth-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {isLanding ? (
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-forest-800 flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-amberwarm-400" />
                </div>
                <span className="font-display font-bold text-base text-forest-950 dark:text-earth-50">
                  CWS Insights
                </span>
              </Link>
            ) : (
              <div className="hidden sm:flex items-center gap-2 text-xs text-earth-600 dark:text-earth-400 truncate">
                <Link to="/" className="hover:text-forest-800 dark:hover:text-white">
                  CWS Insights
                </Link>
                <span>/</span>
                {currentNav && (
                  <>
                    <span>{currentNav.group}</span>
                    <span>/</span>
                    <span className="font-semibold text-forest-950 dark:text-earth-50 truncate">
                      {currentNav.label}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Landing quick links */}
          {isLanding && (
            <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-forest-800 dark:text-earth-200 whitespace-nowrap">
              <Link to="/dashboard" className="hover:text-forest-600 dark:hover:text-amberwarm-400">
                Dashboard
              </Link>
              <Link to="/annual-report" className="hover:text-forest-600 dark:hover:text-amberwarm-400">
                TS2596 Prototype
              </Link>
              <Link to="/research" className="hover:text-forest-600 dark:hover:text-amberwarm-400">
                Research
              </Link>
              <Link to="/architecture" className="hover:text-forest-600 dark:hover:text-amberwarm-400">
                Architecture
              </Link>
              <Link to="/handover" className="hover:text-forest-600 dark:hover:text-amberwarm-400">
                Handover
              </Link>
            </nav>
          )}

          {/* Right actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isOffline && (
              <span className="badge bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-300">
                <WifiOff className="w-3 h-3" /> Offline Mode
              </span>
            )}

            {settings.dataMode === 'demo' && !isLanding && (
              <span className="hidden md:inline-flex badge whitespace-nowrap shrink-0 bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-300 border border-amberwarm-200 dark:border-amberwarm-800">
                Demo data
              </span>
            )}

            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-earth-100 dark:bg-forest-900 hover:bg-earth-200 dark:hover:bg-forest-800 text-xs text-forest-700 dark:text-earth-300 transition-colors"
              aria-label="Open global search"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden xl:inline text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-forest-950 border border-earth-200 dark:border-forest-700">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={() => setTourOpen(true)}
              className="p-2 rounded-xl hover:bg-earth-100 dark:hover:bg-forest-800 text-forest-700 dark:text-earth-200 hidden sm:inline-flex"
              title="Start guided tour"
              aria-label="Start guided tour"
            >
              <Compass className="w-4 h-4" />
            </button>

            <Link
              to="/alerts"
              className="relative p-2 rounded-xl hover:bg-earth-100 dark:hover:bg-forest-800 text-forest-700 dark:text-earth-200"
              aria-label={`Alerts (${activeAlertsCount} active)`}
            >
              <Bell className="w-4 h-4" />
              {activeAlertsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amberwarm-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeAlertsCount > 9 ? '9+' : activeAlertsCount}
                </span>
              )}
            </Link>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-earth-100 dark:hover:bg-forest-800 text-forest-700 dark:text-earth-200"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amberwarm-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-earth-100 dark:hover:bg-forest-800 transition-colors"
                aria-label="User account menu"
              >
                <UserCircle2 className="w-5 h-5 text-forest-800 dark:text-amberwarm-400" />
                <span className="hidden md:inline text-xs font-medium text-forest-900 dark:text-earth-100 capitalize">
                  {user.role}
                </span>
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-12 w-56 card p-2 shadow-soft-lg z-40">
                  <div className="px-3 py-2 border-b border-earth-100 dark:border-forest-800">
                    <p className="text-xs font-semibold text-forest-950 dark:text-earth-50 truncate">
                      {user.displayName}
                    </p>
                    <p className="text-[11px] text-earth-500 capitalize">Role: {user.role} (demo)</p>
                  </div>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs hover:bg-earth-100 dark:hover:bg-forest-800 mt-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Settings & Backup
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Switch Role / Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className={`flex-1 ${isLanding ? '' : 'px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto'}`}>
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-earth-200 dark:border-forest-800 bg-white dark:bg-forest-950 px-4 sm:px-6 py-8 mt-auto no-print">
          <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-forest-700 dark:text-amberwarm-400" />
                <span className="font-display font-bold text-sm text-forest-950 dark:text-earth-50">
                  CWS Insights — Communications Analytics Dashboard
                </span>
              </div>
              <p className="text-xs text-forest-700 dark:text-earth-400 mt-1">
                Built for the Centre for Wildlife Studies (Bengaluru) · {PROJECT_META.program} · Aggregate-only, zero-PII architecture.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-forest-700 dark:text-earth-300">
              <Link to="/privacy" className="hover:text-forest-950 dark:hover:text-white">Privacy Policy</Link>
              <Link to="/handover" className="hover:text-forest-950 dark:hover:text-white">Handover Guide</Link>
              <Link to="/glossary" className="hover:text-forest-950 dark:hover:text-white">Metric Glossary</Link>
              <Link to="/help" className="hover:text-forest-950 dark:hover:text-white">Help & FAQ</Link>
              <Link to="/contact" className="hover:text-forest-950 dark:hover:text-white">Contact: {PROJECT_META.contactLabel}</Link>
            </div>
          </div>
          <div className="max-w-[1440px] mx-auto mt-4 pt-4 border-t border-earth-100 dark:border-forest-900 flex flex-wrap justify-between gap-2 text-[11px] text-earth-600 dark:text-earth-400">
            <span>© 2026 CWS Insights Project Team · {PROJECT_META.program}</span>
            <span>No donor PII stored · ₹0 recurring software cost · Operable without code</span>
          </div>
        </footer>
      </div>

      {/* Cookie / Privacy Notice Banner */}
      {!settings.privacyNoticeDismissed && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-40 card p-4 shadow-soft-lg border-forest-300 dark:border-forest-700 no-print">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-forest-700 dark:text-amberwarm-400 shrink-0 mt-0.5" />
            <div className="text-xs text-forest-800 dark:text-earth-200 leading-relaxed">
              <p className="font-semibold text-forest-950 dark:text-earth-50">
                Privacy-First Local Storage Notice
              </p>
              <p className="mt-1">
                CWS Insights stores only anonymized aggregates and your preferences locally in this browser (no tracking cookies, no donor PII, no external servers).{' '}
                <Link to="/privacy" className="underline font-medium">Read Privacy Policy</Link>.
              </p>
              <button
                onClick={() => updateSettings({ privacyNoticeDismissed: true })}
                className="btn-primary text-xs py-1.5 px-3 mt-2.5"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <OnboardingTour forceOpen={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
};
