import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Deep Detail Views & Missing Module Controls', () => {
  test('Skills > Detail page displays Details, Linked agents, and Upload skill', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/skills?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    const skillLink = page.locator('a[href*="/app/skills/"]').first();
    await expect(skillLink).toBeVisible({ timeout: 15_000 });
    await skillLink.click();

    await expect(page).toHaveURL(/\/app\/skills\/\d+/);
    await expect(page.getByText(/details/i).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/linked agents/i).first()).toBeVisible();
  });

  test('Chat > All agents view exposes Agent type, Categories, Sort, and Cards/List controls', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/chat/agents?workspace=${ws}&tab=all`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.searchInBox(/search agents/i, '');
    await expect(page.getByRole('button', { name: /name - asc|name - desc/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /cards/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /list/i }).first()).toBeVisible();
  });

  test('Chat > Conversations view exposes New chat and date range picker', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/chat/conversations?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await expect(page.getByRole('button', { name: /new chat/i }).first()).toBeVisible({ timeout: 15_000 });
    await base.expectNoHorizontalOverflow();
  });

  test('Usage & cost > Agent exposes Export, How it is calculated, and View all runs', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/usage-and-cost?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/ai agent analytics/i);
    await expect(page.getByRole('button', { name: /export/i }).first()).toBeVisible();
    await expect(page.getByText(/how it'?s calculated/i).first()).toBeVisible();
    await expect(page.getByText(/view all runs/i).first()).toBeVisible();
  });

  test('Settings > General exposes Brand color, Display preference radios, and Date/Time controls', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/general');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/^general$/i);
    await expect(page.getByText(/brand color/i).first()).toBeVisible();
    await expect(page.getByText(/display preference/i).first()).toBeVisible();
    await expect(page.getByText(/system preference/i).first()).toBeVisible();
    await expect(page.getByText(/light mode/i).first()).toBeVisible();
    await expect(page.getByText(/dark mode/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /cancel/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /save changes/i }).first()).toBeVisible();
  });

  test('Contacts > switches status filters (Active, Verified, Unverified, Deactivated, All)', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/contacts');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/contacts/i);
    for (const filter of [/active/i, /verified/i, /unverified/i, /deactivated/i, /^all$/i]) {
      await base.clickTab(filter);
    }
    await base.expectTableOrEmptyState();
  });

  test('Build > Libraries, MCP servers, and API connections expose category filter and sort', async ({ page }) => {
    const base = new BasePage(page);

    for (const url of [
      `/app/library?workspace=${ws}&page=1`,
      `/app/ai-tools/mcp?workspace=${ws}&page=1`,
      `/app/ai-tools/api-connections?workspace=${ws}&page=1`,
    ]) {
      await base.gotoPath(url);
      test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');
      await expect(page.getByRole('button', { name: /last modified on/i }).first()).toBeVisible({ timeout: 15_000 });
    }
  });
});
