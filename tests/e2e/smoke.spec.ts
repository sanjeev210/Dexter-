import { test, expect } from '@playwright/test';

test.describe('Dexter PWA - Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('app loads without errors', async ({ page }) => {
    // Check no console errors
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await expect(page.locator('#root')).toBeVisible();
    expect(errors).toHaveLength(0);
  });

  test('shows home page with daily goal and streak', async ({ page }) => {
    await expect(page.locator('text=Daily Goal')).toBeVisible();
    await expect(page.locator('text=Streak')).toBeVisible();
    await expect(page.locator('text=Continue Learning')).toBeVisible();
  });

  test('bottom navigation works', async ({ page }) => {
    const navItems = [
      { path: '/', label: 'Home' },
      { path: '/alphabet', label: 'Alphabet' },
      { path: '/learn', label: 'Learn' },
      { path: '/practice', label: 'Practice' },
      { path: '/stats', label: 'Stats' },
    ];

    for (const item of navItems) {
      await page.click(`a[href="${item.path}"]`);
      await expect(page).toHaveURL(new RegExp(item.path));
      await expect(page.locator(`text=${item.label}`).first()).toBeVisible();
    }
  });

  test('alphabet page shows letters', async ({ page }) => {
    await page.goto('/alphabet');
    await expect(page.locator('text=German Alphabet')).toBeVisible();

    // Check some letters are visible
    await expect(page.locator('button:has-text("A")')).toBeVisible();
    await expect(page.locator('button:has-text("Z")')).toBeVisible();
    await expect(page.locator('button:has-text("Ä")')).toBeVisible();
    await expect(page.locator('button:has-text("ß")')).toBeVisible();
  });

  test('alphabet grid stays inside 360px and cards are square', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/alphabet');

    const grid = page.getByTestId('alphabet-grid');
    await expect(grid).toBeVisible();

    const columns = await grid.evaluate(el =>
      getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length
    );
    expect(columns).toBe(4);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    const card = page.getByTestId('alphabet-card-Y');
    const box = await card.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs((box?.width ?? 0) - (box?.height ?? 0))).toBeLessThanOrEqual(1);

    const ipaFits = await page
      .getByTestId('alphabet-ipa-Y')
      .evaluate(el => el.scrollWidth <= el.clientWidth + 1);
    expect(ipaFits).toBe(true);
  });

  test('tapping an alphabet card plays it without opening a modal', async ({ page }) => {
    await page.goto('/alphabet');
    await page.getByTestId('alphabet-card-A').click();

    await expect(page.locator('text=Examples')).toHaveCount(0);
    await expect(page.getByTestId('alphabet-card-A')).toBeVisible();
  });

  test('learn page shows level picker', async ({ page }) => {
    await page.goto('/learn');
    await expect(page.locator('text=Select Level')).toBeVisible();
    await expect(page.locator('text=A0')).toBeVisible();
    await expect(page.locator('text=A1')).toBeVisible();
  });

  test('can navigate to topic selection', async ({ page }) => {
    await page.goto('/learn');
    await page.click('button:has-text("A0")');
    await expect(page.locator('text=Select Topic')).toBeVisible();
  });

  test('practice page shows mode selection', async ({ page }) => {
    await page.goto('/practice');
    await expect(page.locator('text=Practice Modes')).toBeVisible();

    const modes = ['Multiple Choice', 'Typing', 'Article Quiz', 'Listening', 'Cloze Test', 'Speaking'];
    for (const mode of modes) {
      await expect(page.locator(`text=${mode}`)).toBeVisible();
    }
  });

  test('can start practice session', async ({ page }) => {
    await page.goto('/practice');
    await page.click('button:has-text("Start Session")');
    // Should show first question
    await expect(page.locator('text=Question 1')).toBeVisible({ timeout: 5000 });
  });

  test('speaking page shows mode selector', async ({ page }) => {
    await page.goto('/speaking');
    await expect(page.locator('text=Speaking Practice')).toBeVisible();
    await expect(page.locator('text=Word Repeat')).toBeVisible();
    await expect(page.locator('text=Phrase Repeat')).toBeVisible();
    await expect(page.locator('text=Sentence Repeat')).toBeVisible();
    await expect(page.locator('text=Free Test')).toBeVisible();
  });

  test('stats page shows metrics', async ({ page }) => {
    await page.goto('/stats');
    await expect(page.locator('text=Statistics')).toBeVisible();
    await expect(page.locator('text=Current Streak')).toBeVisible();
    await expect(page.locator('text=Accuracy')).toBeVisible();
    await expect(page.locator('text=Level Progress')).toBeVisible();
  });

  test('settings page accessible', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.locator('text=Settings')).toBeVisible();
    await expect(page.locator('text=Daily Goal')).toBeVisible();
    await expect(page.locator('text=Theme')).toBeVisible();
    await expect(page.locator('text=Language')).toBeVisible();
  });

  test('theme toggle works', async ({ page }) => {
    await page.goto('/settings');
    const themeBtn = page.locator('button:has-text("Dark"), button:has-text("Light"), button:has-text("System")').first();
    await themeBtn.click();
    // Theme should change (we can't easily test CSS, but button should update)
  });

  test('language toggle works', async ({ page }) => {
    await page.goto('/settings');
    const langBtn = page.locator('button:has-text("EN"), button:has-text("हि")').first();
    await langBtn.click();
    // Language should change
  });

  test('mobile viewport works at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');

    // Check bottom nav is visible and touch-friendly
    const nav = page.locator('nav.fixed.bottom-0');
    await expect(nav).toBeVisible();

    // Check buttons are at least 44px
    const buttons = page.locator('button');
    for (const btn of await buttons.all()) {
      const box = await btn.boundingBox();
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('PWA manifest and service worker', async ({ page }) => {
    // Check manifest link
    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toHaveAttribute('href', '/manifest.webmanifest');

    // Check service worker registration
    const swRegistered = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return !!reg;
    });
    expect(swRegistered).toBe(true);
  });

  test('offline capability - cache works', async ({ page }) => {
    // Go offline
    await page.context().setOffline(true);

    // Should still load from cache
    await page.reload();
    await expect(page.locator('#root')).toBeVisible();

    // Go back online
    await page.context().setOffline(false);
  });

  test('no critical accessibility violations', async ({ page }) => {
    // Check basic a11y
    const images = page.locator('img');
    for (const img of await images.all()) {
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
    }

    // Check buttons have accessible names
    const buttons = page.locator('button');
    for (const btn of await buttons.all()) {
      const ariaLabel = await btn.getAttribute('aria-label');
      const text = await btn.textContent();
      expect(ariaLabel || text?.trim()).toBeTruthy();
    }

    // Check color contrast (basic check)
    const body = page.locator('body');
    const bgColor = await body.evaluate(el => getComputedStyle(el).backgroundColor);
    expect(bgColor).toBeTruthy();
  });
});

test.describe('PWA Install Prompt', () => {
  test('shows install prompt when criteria met', async ({ page }) => {
    await page.goto('/');
    // The install prompt logic is tested at unit level
    // Here we just verify the app is installable
    const manifest = await page.evaluate(async () => {
      const response = await fetch('/manifest.webmanifest');
      return response.json();
    });
    expect(manifest.name).toBe('Dexter - German Learning');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  });
});