import React, { useState } from 'react';
import { App } from './App';
import { FirstLaunchScreen } from '@/components/FirstLaunchScreen';
import { LoadingScreen } from '@/components/LoadingScreen';
import { useSettings } from '@/contexts/settings';

export function AppRoot() {
  const { loaded } = useSettings();
  const [showFirstLaunch, setShowFirstLaunch] = useState(
    () => typeof localStorage !== 'undefined' && localStorage.getItem('dexter-language') === null
  );

  // Wait for the saved settings before deciding whether this is a first launch.
  if (!loaded) {
    return <LoadingScreen />;
  }

  if (showFirstLaunch) {
    return <FirstLaunchScreen onComplete={() => setShowFirstLaunch(false)} />;
  }
  return <App />;
}
