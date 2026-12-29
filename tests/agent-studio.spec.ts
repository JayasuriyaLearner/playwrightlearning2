import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

const STUDIO_SECTIONS = [
  { name: 'Overview', slug: 'overview' },
  { name: 'Instructions & Playground', slug: 'instructions', expectText: /playground/i },
  { name: 'Model & reasoning', slug: 'model' },
  { name: 'Safety & guardrails', slug: 'guardrails' },
  { name: 'Human approval', slug: 'hitl' },
  { name: 'Knowledge', slug: 'libraries' },
  { name: 'Context', slug: 'context' },
  { name: 'Skills', slug: 'skills' },
  { name: 'Decision models', slug: 'decision-models' },
  { name: 'Tools & actions', slug: 'ai-tools/mcp-tools' },
  { name: 'Chat widget channel', slug: 'channels/widget' },
  { name: 'Workspace channel', slug: 'channels/agent-hub' },
  { name: 'Conversations', slug: 'conversations' },
  { name: 'Gaps', slug: 'gaps' },
];

test.describe('Agent Builder Studio — All 14 Sub-Modules (Read-Only, Zero-Credit)', () => {
  let agentId = '';

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext({ storageState: 'playwright/.auth/user.json' });
    const page = await context.newPage();
    await page.goto(`/app/agent-builder?workspace=${ws}&page=1&tab=all`, { waitUntil: 'networkidle' });
    try {
      await expect(page).not.toHaveURL(/\/account\/app\/Login/i);
      const agentLink = page.locator('a[href*="/app/agent-builder/"]').first();
      await expect(
        agentLink,
        'Agent Studio coverage requires at least one existing agent in the selected workspace.'
      ).toBeVisible();
      const href = await agentLink.getAttribute('href');
      const match = href?.match(/\/app\/agent-builder\/([^/?]+)/);
      if (match) agentId = match[1];
      expect(agentId, 'Could not resolve an existing agent ID for Studio coverage.').not.toBe('');
    } finally {
      await context.close();
    }
  });

  for (const section of STUDIO_SECTIONS) {
    test(`Studio > ${section.name} loads cleanly with zero JS/5xx errors`, async ({ page }) => {
      expect(agentId, 'Agent ID must be resolved by the suite setup before inspecting Studio.').not.toBe('');

      const pageErrors: string[] = [];
      const serverErrors: string[] = [];
      page.on('pageerror', (e) => pageErrors.push(e.message));
      page.on('response', (res) => {
        if (res.status() >= 500 && res.url().includes('boldagent.ai')) {
          serverErrors.push(`${res.status()} ${res.url()}`);
        }
      });

      const base = new BasePage(page);
      await base.gotoPath(`/app/agent-builder/${agentId}/${section.slug}?workspace=${ws}`);
      await expect(page).toHaveURL(new RegExp(`/app/agent-builder/${agentId}/${section.slug}`));
      await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});

      if (section.expectText) {
        await expect(page.getByText(section.expectText).first()).toBeVisible({ timeout: 15_000 });
      } else {
        await expect(page.locator('body')).toContainText(/\S+/, { timeout: 15_000 });
      }

      expect(pageErrors, `Uncaught JS errors on ${section.slug}: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(serverErrors, `HTTP 5xx errors on ${section.slug}: ${serverErrors.join(' | ')}`).toEqual([]);
    });
  }
});
