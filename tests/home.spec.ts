import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Home Dashboard', () => {
  test('loads Home with KPIs, sections, and quick actions', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/home?workspace=${ws}`);
    await expect(page).not.toHaveURL(/\/account\/app\/Login/i);

    await base.expectHeading(/welcome back/i);
    await expect(page.getByText(/total agents/i).first()).toBeVisible();
    await expect(page.getByText(/credits used/i).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /quick actions/i })).toBeVisible();
    await base.expectNoHorizontalOverflow();
  });

  test('switches time range filters (Today, Last 7 days, Last 30 days)', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/home?workspace=${ws}`);
    await expect(page).not.toHaveURL(/\/account\/app\/Login/i);

    for (const label of ['Today', 'Last 7 days', 'Last 30 days']) {
      await base.clickTab(new RegExp(label, 'i'));
      await expect(page.getByText(/total agents/i).first()).toBeVisible();
    }
  });
});
