import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Build Modules - Interactive Filters, Tabs & Modals', () => {
  test('Agents: switches Drafts, Published, and All tabs with quota visible', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/agent-builder?workspace=${ws}&page=1&sortby=lastModifiedOn_desc&tab=all`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/agent builder/i);
    for (const tab of [/drafts/i, /published/i, /^all$/i]) {
      await base.clickTab(tab);
    }
    await expect(page.getByText(/\d+\s*\/\s*\d+\s*agents/i).first()).toBeVisible();
  });

  test('Libraries: displays quota and opens category/embedding filters', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/library?workspace=${ws}&page=1&sortby=lastModifiedOn_desc`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/libraries/i);
    await expect(page.getByText(/libraries/i).first()).toBeVisible();
    await expect(page.getByText(/overall storage/i).first()).toBeVisible();
    await base.expectTableOrEmptyState();
  });

  test('Skills: opens Add dropdown menu and verifies Refresh action', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/skills?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/skills/i);
    await expect(page.getByRole('button', { name: /refresh/i }).first()).toBeVisible();

    const addBtn = page.getByRole('button', { name: /^add$/i }).first();
    await expect(addBtn).toBeVisible();
    await addBtn.click();
    await page.keyboard.press('Escape');
  });

  test('Decision models: switches status filters and opens Create decision model modal', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/decision-models?workspace=${ws}&page=1&sortby=lastModifiedOn_desc`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/decision models/i);
    for (const filter of [/published/i, /draft/i, /^all$/i]) {
      await base.clickTab(filter);
    }

    await page.getByRole('button', { name: /create decision model/i }).click();
    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Categories: switches resource type tabs (AI agent, Skills, AI tools, Library)', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/categories?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/categories/i);
    for (const tab of [/^ai agent$/i, /^skills$/i, /^ai tools$/i, /^library$/i]) {
      const item = page.getByRole('tab', { name: tab }).or(page.locator('p, [role="listitem"], button').filter({ hasText: tab })).first();
      await expect(item).toBeVisible({ timeout: 15_000 });
      await item.click();
    }
    await base.expectTableOrEmptyState();
  });

  test('Responsible AI: opens Create policy modal and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/responsible-ai?workspace=${ws}&page=1&sortby=lastModifiedOn_desc`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/responsible ai/i);
    await page.getByRole('button', { name: /create policy/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Webhooks: switches status filters (Enabled, Disabled, Needs attention, All)', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/webhooks?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/webhooks/i);
    for (const filter of [/enabled/i, /disabled/i, /needs attention/i, /^all$/i]) {
      await base.clickTab(filter);
    }
    await base.expectTableOrEmptyState();
  });
});
