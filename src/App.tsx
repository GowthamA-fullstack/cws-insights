import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { ChannelPage } from './pages/ChannelPage';
import { AnnualReportPage } from './pages/AnnualReportPage';
import { DataUploadCenterPage } from './pages/DataUploadCenterPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { SourcesStatusPage } from './pages/SourcesStatusPage';
import { AlertsPage } from './pages/AlertsPage';
import { HandoverGuidePage } from './pages/HandoverGuidePage';
import { ResearchPage } from './pages/ResearchPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { RoadmapPage } from './pages/RoadmapPage';
import { AboutPage } from './pages/AboutPage';
import { SettingsPage } from './pages/SettingsPage';
import { MonthlyReportPage } from './pages/MonthlyReportPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { HelpPage } from './pages/HelpPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DataProvider>
              <BrowserRouter>
                <AppLayout>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/dashboard" element={<DashboardOverviewPage />} />
                    <Route path="/channels/:channel" element={<ChannelPage />} />
                    <Route path="/annual-report" element={<AnnualReportPage />} />
                    <Route path="/upload" element={<DataUploadCenterPage />} />
                    <Route path="/glossary" element={<GlossaryPage />} />
                    <Route path="/sources" element={<SourcesStatusPage />} />
                    <Route path="/alerts" element={<AlertsPage />} />
                    <Route path="/handover" element={<HandoverGuidePage />} />
                    <Route path="/research" element={<ResearchPage />} />
                    <Route path="/architecture" element={<ArchitecturePage />} />
                    <Route path="/roadmap" element={<RoadmapPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/report" element={<MonthlyReportPage />} />
                    <Route path="/privacy" element={<PrivacyPolicyPage />} />
                    <Route path="/help" element={<HelpPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </AppLayout>
              </BrowserRouter>
            </DataProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
