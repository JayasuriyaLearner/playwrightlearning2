import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Automation Architect — Security, Validation & Resilience Checks', () => {
  test.describe('Unauthenticated Protected-Route Guards & Forgot Password', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    const protectedRoutes = [
      `/app/home?workspace=${ws}`,
      `/app/agent-builder?workspace=${ws}`,
      `/app/library?workspace=${ws}`,
      `/app/settings/api-keys`,
      `/app/contacts`,
      `/app/usage-and-cost?workspace=${ws}`,
    ];

    for (const route of protectedRoutes) {
      test(`redirects unauthenticated access on ${route} to login`, async ({ page }) => {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page).toHaveURL(/\/account\/app\/Login/i, { timeout: 15_000 });
      });
    }

    test('Forgot Password page renders controls and rejects empty submission', async ({ page }) => {
      await page.goto(`/app/workspace/chat?workspace=${ws}`, { waitUntil: 'domcontentloaded' });
      await page.getByRole('link', { name: /forgot password/i }).click();
      await expect(page).toHaveURL(/forgotPassword/i);

      const emailInput = page.locator('input[type="email"], input[name*="email" i], input[type="text"]').first();
      await expect(emailInput).toBeVisible({ timeout: 10_000 });

      const submitBtn = page.locator('button[type="submit"]').first();
      await expect(submitBtn).toBeVisible();
      await submitBtn.click();
      await expect(page).toHaveURL(/forgotPassword/i);
    });
  });

  test('Core modules render with zero uncaught pageerrors and zero HTTP 5xx responses', async ({ page }) => {
    const pageErrors: string[] = [];
    const serverErrors: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 500 && res.url().includes('boldagent.ai')) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    const base = new BasePage(page);
    const routes = [
      `/app/home?workspace=${ws}`,
      `/app/workspace/chat?workspace=${ws}`,
      `/app/agent-builder?workspace=${ws}`,
      `/app/library?workspace=${ws}`,
      `/app/evaluation?workspace=${ws}`,
      `/app/usage-and-cost?workspace=${ws}`,
      `/app/settings/general`,
    ];

    for (const r of routes) {
      await base.gotoPath(r);
      test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');
      await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
    }

    expect(pageErrors, `Uncaught JS errors: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(serverErrors, `HTTP 5xx errors: ${serverErrors.join(' | ')}`).toEqual([]);
  });

  test('Unknown application route fails gracefully without blank screen', async ({ page }) => {
    await page.goto('/app/non-existent-route-qa-check', { waitUntil: 'networkidle' });
    await expect(page.locator('body')).toContainText(/\S+/, { timeout: 10_000 });
  });

  test('Settings > Sidebar search dynamically filters settings navigation', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/general');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    const sidebarSearch = page.getByPlaceholder(/^search$/i).first();
    await expect(sidebarSearch).toBeVisible({ timeout: 10_000 });
    await sidebarSearch.fill('Audit');
    await expect(page.getByRole('link', { name: /audit logs/i }).first()).toBeVisible();
  });

  test('Settings > AI models page displays model groups and status toggles', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/ai-models');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/ai models/i);
    await expect(page.getByRole('button', { name: /refresh/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /enable|disable/i }).first()).toBeVisible();
  });
});
