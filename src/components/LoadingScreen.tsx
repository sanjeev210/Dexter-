import React from 'react';

/** Minimal full-screen loading state shown before saved settings are read. */
export function LoadingScreen() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-navy-50 dark:bg-navy-950"
      role="status"
      aria-live="polite"
    >
      <p className="text-navy-500 dark:text-navy-400">Loading...</p>
    </div>
  );
}
