import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PinOorProvider } from '@/lib/PinOorContext';
import { AppShell } from '@/components/shell/AppShell';
import HomePage from '@/pages/HomePage';

// Route-level code splitting for Map, Report, and secondary pages
const MapPage = React.lazy(() => import('@/pages/MapPage'));
const ReportPage = React.lazy(() => import('@/pages/ReportPage'));
const ListPage = React.lazy(() => import('@/pages/ListPage'));
const PinDetailPage = React.lazy(() => import('@/pages/PinDetailPage'));
const MyReportsPage = React.lazy(() => import('@/pages/MyReportsPage'));
const ContactsPage = React.lazy(() => import('@/pages/ContactsPage'));
const SummaryPage = React.lazy(() => import('@/pages/SummaryPage'));
const AboutPage = React.lazy(() => import('@/pages/AboutPage'));
const PinsExplainedPage = React.lazy(() => import('@/pages/PinsExplainedPage'));
const HelpPage = React.lazy(() => import('@/pages/HelpPage'));
const ModeratorPage = React.lazy(() => import('@/pages/ModeratorPage'));

function RouteLoading() {
  return (
    <div className="cc-card p-8 text-center text-[18px] text-[var(--text-muted)]">
      Loading…
    </div>
  );
}

export function App() {
  return (
    <PinOorProvider>
      <BrowserRouter>
        <AppShell>
          <Suspense fallback={<RouteLoading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/list" element={<ListPage />} />
              <Route path="/pins/:id" element={<PinDetailPage />} />
              <Route path="/my-reports" element={<MyReportsPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/summary" element={<SummaryPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/pins-explained" element={<PinsExplainedPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/moderator" element={<ModeratorPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>
      </BrowserRouter>
    </PinOorProvider>
  );
}

export default App;
