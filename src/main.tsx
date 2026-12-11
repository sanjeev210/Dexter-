import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './index.css';
import { initDB } from '@/db/db';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LangProvider } from '@/contexts/LangContext';
import { SettingsProvider } from '@/contexts/SettingsContext';

async function bootstrap() {
  await initDB();
  
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter>
        <ThemeProvider>
          <LangProvider>
            <SettingsProvider>
              <App />
            </SettingsProvider>
          </LangProvider>
        </ThemeProvider>
      </BrowserRouter>
    </React.StrictMode>
  );

  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/Dexter-/sw.js').catch(console.error);
  }
}

bootstrap();