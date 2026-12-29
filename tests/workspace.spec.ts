import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Workspace Modules (Chat, Tasks, Approvals)', () => {
  test('Chat > All agents view supports search and view mode toggles', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/chat/agents?workspace=${ws}&tab=all`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.searchInBox(/search agents/i, 'Agent');
    await base.clickTab(/favorites/i);
    await base.clickTab(/^all$/i);
    await base.expectNoHorizontalOverflow();
  });

  test('Chat > Conversations view loads conversation list and search', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/chat/conversations?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.searchInBox(/search conversations/i, 'test');
    await base.expectNoHorizontalOverflow();
  });

  test('Workspace > Tasks loads tabs (My tasks, Shared with me, All tasks)', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/tasks?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/scheduled tasks/i);
    for (const tab of [/my tasks/i, /shared with me/i, /all tasks/i]) {
      await base.clickTab(tab);
    }
    await expect(page.getByRole('button', { name: /create task/i })).toBeVisible();
  });

  test('Workspace > Approvals loads tabs (All, Pending, Completed)', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/workspace/approvals?workspace=${ws}&page=1&status=pending`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/approvals/i);
    for (const tab of [/^all$/i, /pending/i, /completed/i]) {
      await base.clickTab(tab);
    }
    await base.expectTableOrEmptyState();
  });
});
