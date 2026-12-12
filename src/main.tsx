import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppRoot } from './AppRoot';
import './index.css';
import { initDB } from '@/db/db';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LangProvider } from '@/contexts/LangContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';

async function bootstrap() {
  await initDB();
  
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter>
        <ErrorBoundary>
          <ThemeProvider>
            <LangProvider>
              <SettingsProvider>
                <AppRoot />
              </SettingsProvider>
            </LangProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </BrowserRouter>
    </React.StrictMode>
  );

  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/Dexter-/sw.js').catch(console.error);
  }
}

bootstrap();