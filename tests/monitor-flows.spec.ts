import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Monitor Modules - Interactive Tabs, Filters & Analytics', () => {
  test('Evaluation: displays KPI cards and switches dataset health filters', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/evaluation?workspace=${ws}&page=1`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/evaluation datasets/i);
    await expect(page.getByText(/average pass rate/i).first()).toBeVisible();
    for (const filter of [/failing/i, /at risk/i, /healthy/i, /never run/i, /^all$/i]) {
      await base.clickTab(filter);
    }
  });

  test('Conversation logs: displays filters and supports Refresh', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/conversation-logs?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/conversation logs/i);
    const refreshBtn = page.getByRole('button', { name: /refresh/i }).first();
    await expect(refreshBtn).toBeVisible();
    await refreshBtn.click();
    await base.expectHeading(/conversation logs/i);
  });

  test('Knowledge gaps: displays KPIs and switches Detection tabs', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/knowledge-gaps?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/knowledge gaps/i);
    await expect(page.getByText(/open knowledge gaps/i).first()).toBeVisible();
    for (const tab of [/detection on/i, /detection off/i, /^all$/i]) {
      await base.clickTab(tab);
    }
    await base.searchInBox(/search agents/i, 'test');
  });

  test('Unanswered questions: displays KPIs and switches Detection tabs', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/unanswered-questions?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/unanswered questions/i);
    await expect(page.getByText(/open unanswered questions/i).first()).toBeVisible();
    for (const tab of [/detection on/i, /detection off/i, /^all$/i]) {
      await base.clickTab(tab);
    }
    await base.searchInBox(/search agents/i, 'test');
  });

  test('Usage & cost > Agent: switches Overview, Runs, Models, Decision models tabs and channel filters', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/usage-and-cost?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/ai agent analytics/i);
    for (const tab of [/^runs$/i, /^models$/i, /decision models/i, /overview/i]) {
      await base.clickTab(tab);
    }
    for (const channel of [/workspace/i, /widget/i, /all channels/i]) {
      await base.clickTab(channel);
    }
    await expect(page.getByText(/total cost/i).first()).toBeVisible();
  });

  test('Usage & cost > Knowledge gaps, Unanswered & Evaluation expose cost breakdowns', async ({ page }) => {
    const base = new BasePage(page);

    await base.gotoPath(`/app/knowledge-gap-cost-usage?workspace=${ws}&page=1&sortby=createdOn_desc`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');
    await base.expectHeading(/knowledge gap usage and cost/i);
    await expect(page.getByText(/cost breakdown/i).first()).toBeVisible();

    await base.gotoPath(`/app/unanswered-question-cost-usage?workspace=${ws}&page=1&sortby=createdOn_desc`);
    await base.expectHeading(/unanswered question usage and cost/i);
    await expect(page.getByText(/cost breakdown/i).first()).toBeVisible();

    await base.gotoPath(`/app/evaluation-cost-usage?workspace=${ws}&page=1&sortby=startTime_desc`);
    await base.expectHeading(/evaluation usage and cost/i);
    await expect(page.getByText(/cost breakdown/i).first()).toBeVisible();
  });
});
