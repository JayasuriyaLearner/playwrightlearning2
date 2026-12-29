import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

test.describe('Settings Modules - Interactive Controls, Filters & Modals', () => {
  test('Settings > General displays company profile, appearance, and display preference controls', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/general');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/^general$/i);
    await expect(page.getByText(/company profile/i).first()).toBeVisible();
    await expect(page.getByText(/appearance/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /save changes/i }).first()).toBeVisible();
  });

  test('Settings > Workspaces opens Create workspace modal and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/workspaces');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/^workspaces$/i);
    await base.searchInBox(/search/i, 'Agent Sandbox');
    await expect(page.getByText(/agent sandbox/i).first()).toBeVisible();

    await page.getByRole('button', { name: /create workspace/i }).click();
    const cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Settings > Login displays Form, Microsoft, and Google login checkboxes', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/login');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/login configuration/i);
    await expect(page.getByText(/microsoft/i).first()).toBeVisible();
    await expect(page.getByText(/google/i).first()).toBeVisible();
  });

  test('Settings > User verification switches Secret keys & Error log tabs and opens Create key modal', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/user-verification');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/user verification/i);
    await base.clickTab(/error log/i);
    await base.clickTab(/secret keys/i);

    await page.getByRole('button', { name: /create key/i }).click();
    const cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Settings > Language switches General and Language translation sections', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/language');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/primary language/i);
    await base.clickTab(/language translation/i);
    await base.clickTab(/general/i);
  });

  test('Settings > Members switches status filters and opens Add member modal', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/members');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/manage members/i);
    for (const filter of [/active/i, /verified/i, /unverified/i, /deactivated/i, /^all$/i]) {
      await base.clickTab(filter);
    }

    await page.getByRole('button', { name: /add member/i }).click();
    const cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Settings > Teams opens Create team modal and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/teams');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/^teams$/i);
    await page.getByRole('button', { name: /create team/i }).click();
    const cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Settings > Roles & permissions lists core RBAC roles', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/roles-permissions?page=1');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/roles & permissions/i);
    for (const role of [/account owner/i, /\badmin\b/i, /\bbuilder\b/i, /\buser\b/i]) {
      await expect(page.getByText(role).first()).toBeVisible();
    }
  });

  test('Settings > User fields & Conversation fields open Add field modal cleanly', async ({ page }) => {
    const base = new BasePage(page);

    await base.gotoPath('/app/settings/user-fields');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');
    await base.expectHeading(/user fields/i);
    await page.getByRole('button', { name: /add field/i }).click();
    let cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();

    await base.gotoPath('/app/settings/conversation-fields');
    await base.expectHeading(/conversation fields/i);
    await page.getByRole('button', { name: /add field/i }).click();
    cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Settings > Audit logs displays filter controls and Apply button', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/auditlogs');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/audit logs/i);
    await expect(page.getByRole('button', { name: /apply/i }).first()).toBeVisible();
    await base.expectTableOrEmptyState();
  });
});
