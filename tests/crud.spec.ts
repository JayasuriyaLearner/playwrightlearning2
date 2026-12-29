import { test, expect, Page } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

function uniqueName(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

async function openRowMenu(page: Page, text: string) {
  const row = page.locator('[role="row"], tr').filter({ hasText: text }).first();
  await expect(row).toBeVisible({ timeout: 15_000 });
  const actionBtn = row.locator('button, [role="button"]').last();
  await expect(actionBtn).toBeVisible();
  await actionBtn.click();
}

async function deleteRowByTextStrict(page: Page, text: string) {
  await openRowMenu(page, text);
  const deleteItem = page
    .locator('.e-menu-item:visible, li.e-item:visible, [role="menuitem"]:visible')
    .filter({ hasText: /^delete$/i })
    .first();
  await expect(deleteItem).toBeVisible({ timeout: 10_000 });
  await deleteItem.click();

  const confirmDialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
  await expect(confirmDialog).toBeVisible({ timeout: 10_000 });
  await confirmDialog.getByRole('button', { name: /delete|confirm|yes/i }).last().click();

  // Assert record is actually removed
  await expect(page.locator('[role="row"], tr').filter({ hasText: text })).toHaveCount(0, { timeout: 15_000 });
}

test.describe('Critical Business CRUD Flows (Workspace 2 - Agent Sandbox)', () => {
  test('Categories: Full Create -> Reload Persist -> Edit -> Reload Persist -> Delete lifecycle', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/categories?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/categories/i);
    const categoryName = uniqueName('E2E-Cat');
    const updatedName = `${categoryName}-Upd`;

    // CREATE
    await page.getByRole('button', { name: /create category/i }).click();
    let dialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    await dialog.locator('input[type="text"], input:not([type="hidden"])').first().fill(categoryName);
    await dialog.getByRole('button', { name: /create|save|submit/i }).last().click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });

    // READ + RELOAD PERSISTENCE
    await page.reload({ waitUntil: 'networkidle' });
    await base.searchInBox(/search/i, categoryName);
    await expect(page.getByText(categoryName).first()).toBeVisible({ timeout: 15_000 });

    // EDIT / UPDATE
    await openRowMenu(page, categoryName);
    const editItem = page
      .locator('.e-menu-item:visible, li.e-item:visible, [role="menuitem"]:visible')
      .filter({ hasText: /^edit$/i })
      .first();
    await expect(editItem).toBeVisible({ timeout: 10_000 });
    await editItem.click();

    dialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    const editInput = dialog.locator('input[type="text"], input:not([type="hidden"])').first();
    await editInput.fill(updatedName);
    await dialog.getByRole('button', { name: /save|update|submit/i }).last().click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });

    // VERIFY UPDATE PERSISTED ACROSS RELOAD
    await page.reload({ waitUntil: 'networkidle' });
    await base.searchInBox(/search/i, updatedName);
    await expect(page.getByText(updatedName).first()).toBeVisible({ timeout: 15_000 });

    // DELETE + STRICT ASSERTION
    await deleteRowByTextStrict(page, updatedName);
  });

  test('Contacts: Add modal validates mandatory fields and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/contacts');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/contacts/i);
    const contactName = uniqueName('E2E-Contact');
    const contactEmail = `${contactName.toLowerCase()}@example.com`;

    await page.getByRole('button', { name: /add contact/i }).click();
    const dialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(dialog).toBeVisible({ timeout: 10_000 });

    const inputs = dialog.locator('input[type="text"], input[type="email"]');
    await inputs.first().fill(contactName);
    if ((await inputs.count()) > 1) {
      await inputs.nth(1).fill(contactEmail);
    }

    const addBtn = dialog.getByRole('button', { name: /create|save|add|submit/i }).last();
    // Mandatory fields keep Add disabled until all required fields are provided
    await expect(addBtn).toBeDisabled();
    const cancelBtn = dialog.getByRole('button', { name: /cancel|close/i }).first();
    await cancelBtn.click();
  });

  test('Contact Groups: Create, Search/Read, and Delete lifecycle', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/contact-groups');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/contact groups/i);
    const groupName = uniqueName('E2E-Group');

    await page.getByRole('button', { name: /create contact group/i }).click();
    const dialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(dialog).toBeVisible({ timeout: 10_000 });

    await dialog.locator('input[type="text"], input:not([type="hidden"])').first().fill(groupName);
    await dialog.getByRole('button', { name: /create|save|submit/i }).last().click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });

    await page.reload({ waitUntil: 'networkidle' });
    await base.searchInBox(/search/i, groupName);
    await expect(page.getByText(groupName).first()).toBeVisible({ timeout: 15_000 });
    await deleteRowByTextStrict(page, groupName);
  });

  test('Webhooks: Create modal accepts input and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/webhooks?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/webhooks/i);
    const hookName = uniqueName('E2E-Hook');

    await page.getByRole('button', { name: /create webhook/i }).click();
    const dialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(dialog).toBeVisible({ timeout: 10_000 });

    const inputs = dialog.locator('input[type="text"], input[type="url"]');
    await inputs.first().fill(hookName);
    if ((await inputs.count()) > 1) {
      await inputs.nth(1).fill('https://example.com/webhook-e2e');
    }

    const cancelBtn = dialog.getByRole('button', { name: /cancel|close/i }).first();
    if (await cancelBtn.isVisible()) {
      await cancelBtn.click();
    } else {
      await page.keyboard.press('Escape');
    }
  });

  test('Agent Builder: Create Agent modal opens, validates mandatory fields, and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/agent-builder?workspace=${ws}&page=1&tab=all`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/agent builder/i);
    await page.getByRole('button', { name: /create agent/i }).click();

    const dialog = page.locator('[role="dialog"].e-popup-open, [role="dialog"]:visible').first();
    await expect(dialog).toBeVisible({ timeout: 10_000 });

    const submitBtn = dialog.getByRole('button', { name: /create|save|next/i }).last();
    if (await submitBtn.isVisible() && (await submitBtn.isEnabled())) {
      await submitBtn.click();
      await expect(dialog).toBeVisible();
    }

    const cancelBtn = dialog.getByRole('button', { name: /cancel|close/i }).first();
    if (await cancelBtn.isVisible()) {
      await cancelBtn.click();
    } else {
      await page.keyboard.press('Escape');
    }
  });

  test('API Connections: Connect an API drawer opens and cancels cleanly', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/ai-tools/api-connections?workspace=${ws}&page=1`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/api connections/i);
    await page.getByRole('button', { name: /connect an api/i }).click();

    const cancelBtn = page.getByRole('button', { name: /cancel|close|back/i }).first();
    await expect(cancelBtn).toBeVisible({ timeout: 10_000 });
    await cancelBtn.click();
  });
});
