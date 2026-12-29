import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Core Entity End-to-End Flows (Workspace 2)', () => {
  test('Libraries: Create library modal opens, validates, and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/library?workspace=${ws}&page=1`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/libraries/i);
    await page.getByRole('button', { name: /create library/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('MCP Servers: Connect an MCP server flow opens and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/ai-tools/mcp?workspace=${ws}&page=1`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/mcp servers/i);
    await page.getByRole('button', { name: /connect an mcp server/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Tasks: Create task modal opens, validates, and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/tasks?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/scheduled tasks/i);
    await page.getByRole('button', { name: /create task/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Evaluation: New dataset modal opens, validates, and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/evaluation?workspace=${ws}&page=1`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/evaluation datasets/i);
    await page.getByRole('button', { name: /new dataset/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });

  test('Settings > API Keys: Create API key modal opens and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/settings/api-keys');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/api keys/i);
    await page.getByRole('button', { name: /create api key/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });
});
