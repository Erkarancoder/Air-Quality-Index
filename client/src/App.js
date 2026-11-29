import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { EnvironmentalProvider } from './context/EnvironmentalContext';
import { AppShell } from './components/layout/AppShell';
import { LoadingState } from './components/common/LoadingState';

// Route-level code splitting with React.lazy for optimized bundle size & fast LCP
const LandingPage = React.lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const LiveAQIPage = React.lazy(() => import('./pages/LiveAQIPage').then(m => ({ default: m.LiveAQIPage })));
const InteractiveMapPage = React.lazy(() => import('./pages/InteractiveMapPage').then(m => ({ default: m.InteractiveMapPage })));
const AnalyticsPage = React.lazy(() => import('./pages/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const AIAssistantPage = React.lazy(() => import('./pages/AIAssistantPage').then(m => ({ default: m.AIAssistantPage })));
const MLPredictionsPage = React.lazy(() => import('./pages/MLPredictionsPage').then(m => ({ default: m.MLPredictionsPage })));
const AlertsPage = React.lazy(() => import('./pages/AlertsPage').then(m => ({ default: m.AlertsPage })));
const SavedLocationsPage = React.lazy(() => import('./pages/SavedLocationsPage').then(m => ({ default: m.SavedLocationsPage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const DesignSystemShowcase = React.lazy(() => import('./pages/DesignSystemShowcase').then(m => ({ default: m.DesignSystemShowcase })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

function App() {
  return (
    <ThemeProvider>
      <EnvironmentalProvider>
        <BrowserRouter>
          <AppShell>
            <Suspense fallback={<LoadingState message="Loading module..." />}>
              <Routes>
                {/* Home & Core Dashboards */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/live" element={<LiveAQIPage />} />
                <Route path="/map" element={<InteractiveMapPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />

                {/* Intelligence & Advanced Features */}
                <Route path="/assistant" element={<AIAssistantPage />} />
                <Route path="/predictions" element={<MLPredictionsPage />} />
                <Route path="/alerts" element={<AlertsPage />} />
                <Route path="/locations" element={<SavedLocationsPage />} />

                {/* Preferences & System */}
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/design-system" element={<DesignSystemShowcase />} />

                {/* Fallback 404 Route */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AppShell>
        </BrowserRouter>
      </EnvironmentalProvider>
    </ThemeProvider>
  );
}

export default App;
