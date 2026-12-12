import React, { useState } from 'react';
import { App } from './App';
import { FirstLaunchScreen } from '@/components/FirstLaunchScreen';

export function AppRoot() {
  const [showFirstLaunch, setShowFirstLaunch] = useState(
    () => typeof localStorage !== 'undefined' && localStorage.getItem('dexter-language') === null
  );

  if (showFirstLaunch) {
    return <FirstLaunchScreen onComplete={() => setShowFirstLaunch(false)} />;
  }
  return <App />;
}
