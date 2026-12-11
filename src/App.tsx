import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { BottomNav } from '@/components/BottomNav';
import { useSettings } from '@/contexts/SettingsContext';

// Lazy load pages for code splitting
const Home = lazy(() => import('@/pages/Home').then(m => ({ default: m.Home })));
const Alphabet = lazy(() => import('@/pages/Alphabet').then(m => ({ default: m.Alphabet })));
const PronunciationDrills = lazy(() => import('@/pages/PronunciationDrills').then(m => ({ default: m.PronunciationDrills })));
const Learn = lazy(() => import('@/pages/Learn').then(m => ({ default: m.Learn })));
const Practice = lazy(() => import('@/pages/Practice').then(m => ({ default: m.Practice })));
const Speaking = lazy(() => import('@/pages/Speaking').then(m => ({ default: m.Speaking })));
const Stats = lazy(() => import('@/pages/Stats').then(m => ({ default: m.Stats })));
const Settings = lazy(() => import('@/pages/Settings').then(m => ({ default: m.Settings })));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-600 dark:text-gray-400 font-medium">Loading...</p>
      </div>
    </div>
  );
}

export function App() {
  const { settings } = useSettings();
  const location = useLocation();

  // Show bottom nav on main pages only
  const showBottomNav = ['/', '/alphabet', '/learn', '/practice', '/stats', '/speaking'].some(
    path => location.pathname.startsWith(path)
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/alphabet" element={<Alphabet />} />
          <Route path="/pronunciation" element={<PronunciationDrills />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/speaking" element={<Speaking />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Suspense>

      {showBottomNav && (
        <BottomNav />
      )}
    </div>
  );
}