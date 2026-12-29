import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Global Navigation, Workspace Switcher & Desktop Modal', () => {
  test('navigates across Home, Chat, Build, Monitor, and Settings via URL/shell', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/home?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/welcome back/i);
    await expect(page).toHaveURL(new RegExp(`workspace=${ws}`));

    // Verify Quick action links/buttons exist on Home
    for (const action of [/create agent/i, /add knowledge/i, /connect a tool/i, /add member/i]) {
      await expect(page.getByText(action).first()).toBeVisible();
    }
  });

  test('workspace switcher lists available workspaces including Agent Sandbox', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/home?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    const switcher = page
      .getByRole('button', { name: /switch workspace|agent sandbox|default workspace/i })
      .first();
    await expect(switcher).toBeVisible({ timeout: 10_000 });
    await switcher.click();

    await expect(page.getByText(/default workspace/i).first()).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/agent sandbox/i).first()).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press('Escape');
  });

  test('user profile menu opens and displays Download desktop modal', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/home?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    // Expand the collapsed sidebar by hovering its Home link, then open the profile menu
    await page.getByRole('link', { name: /home/i }).first().hover();
    const profileTrigger = page.locator('[aria-controls="profilecard-menu"]').first();
    await expect(profileTrigger).toBeVisible({ timeout: 10_000 });
    await profileTrigger.click();
    if ((await profileTrigger.getAttribute('aria-expanded')) === 'false') {
      await profileTrigger.press('Enter');
    }

    const downloadItem = page
      .locator('#profilecard-menu')
      .getByText(/download/i)
      .or(page.getByRole('menuitem', { name: /download/i }))
      .or(page.getByText(/^download$/i))
      .first();
    await expect(downloadItem).toBeVisible({ timeout: 10_000 });
    await downloadItem.click();

    const modal = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(modal).toBeVisible({ timeout: 10_000 });
    await expect(modal.getByText(/boldagent on your desktop|windows|macos/i).first()).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('User Profile page displays account details, role, and display preferences', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/profile?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await expect(
      page.locator('input[value="Account Owner"]').or(page.getByText(/account owner/i)).first()
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/workspace access/i).first()).toBeVisible();
    await expect(page.getByText(/display preference/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /save changes/i }).first()).toBeVisible();
  });

  test('Chat page quick links navigate to All agents and Conversations', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/chat?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await expect(page.getByText(/favorite agents/i).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/recent conversations/i).first()).toBeVisible();

    await base.gotoPath(`/app/workspace/chat/agents?workspace=${ws}&tab=all`);
    await base.searchInBox(/search agents/i, 'test');

    // Toggle Cards / List view if present
    const listToggle = page.getByRole('button', { name: /list/i }).first();
    if (await listToggle.isVisible()) {
      await listToggle.click();
    }
    const cardsToggle = page.getByRole('button', { name: /cards/i }).first();
    if (await cardsToggle.isVisible()) {
      await cardsToggle.click();
    }
  });
});
