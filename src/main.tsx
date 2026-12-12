import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { AppRoot } from './AppRoot';
import './index.css';
import { initDB } from '@/db/db';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LangProvider } from '@/contexts/LangContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { installSpeechWarmup } from '@/lib/speech';
import { installAudioPreload } from '@/lib/audio';

async function bootstrap() {
  await initDB();
  
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <HashRouter>
        <ErrorBoundary>
          <ThemeProvider>
            <LangProvider>
              <SettingsProvider>
                <AppRoot />
              </SettingsProvider>
            </LangProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </HashRouter>
    </React.StrictMode>
  );

  // Warm the TTS engine and preload letter/example audio on the first touch.
  installSpeechWarmup();
  installAudioPreload();

  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch(console.error);
  }
}

bootstrap();