import 'fake-indexeddb/auto';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import { AppRoot } from '@/AppRoot';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LangProvider } from '@/contexts/LangContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { db, defaultSettings, initDB } from '@/db/db';

const PICKER_TITLE = "What's your native language?";

/**
 * Minimal in-memory Storage so localStorage behaves like a real browser
 * (the global test setup replaces it with a vi.fn() stub that always
 * returns undefined, which would hide the "key is absent" first-launch case).
 */
function installMemoryStorage() {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(window, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
  return storage;
}

function renderAppRoot() {
  return render(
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
  );
}

describe('AppRoot first-launch routing', () => {
  beforeEach(async () => {
    installMemoryStorage();
    localStorage.clear();
    // Start at the app root: with HashRouter that is the path plus "#/".
    window.history.replaceState({}, '', '/#/');
    // Start each test from a truly empty IndexedDB (fresh install).
    db.close();
    await db.delete();
    await db.open();
    await initDB();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows the picker for a brand new user, then the app after choosing', async () => {
    renderAppRoot();

    // First launch: no stored language yet, so the language picker must show.
    expect(await screen.findByText(PICKER_TITLE)).toBeTruthy();

    // Choosing a language completes first launch and mounts <App />.
    fireEvent.click(screen.getByRole('button', { name: 'English' }));

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeTruthy();
  });

  it('never shows the picker to a returning user with saved settings', async () => {
    // The user previously picked a language and changed a setting.
    localStorage.setItem('dexter-language', 'en');
    await db.settings.put({ ...defaultSettings, dailyGoal: 25, language: 'en' });

    renderAppRoot();

    // Even during the loading phase, the picker must not be rendered.
    expect(screen.queryByText(PICKER_TITLE)).toBeNull();

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeTruthy();
    // The saved daily goal proves the persisted settings were loaded.
    expect(screen.getByText('25')).toBeTruthy();
    expect(screen.queryByText(PICKER_TITLE)).toBeNull();
  });

  it('renders Home at the root route without changing the path', async () => {
    localStorage.setItem('dexter-language', 'en');
    await db.settings.put({ ...defaultSettings, language: 'en' });

    // Simulate a GitHub Pages reload at the deployed base with no route hash.
    window.history.replaceState({}, '', '/Dexter-/#/');
    const pathBefore = window.location.pathname;
    const hashBefore = window.location.hash;

    renderAppRoot();

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeTruthy();
    expect(window.location.pathname).toBe(pathBefore);
    expect(window.location.hash).toBe(hashBefore);
  });
});
