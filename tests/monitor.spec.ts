import { test } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

const MONITOR_MODULES = [
  { name: 'Evaluation', path: `/app/evaluation?workspace=${ws}&page=1`, heading: /evaluation datasets/i },
  { name: 'Conversation logs', path: `/app/conversation-logs?workspace=${ws}`, heading: /conversation logs/i },
  { name: 'Knowledge gaps', path: `/app/knowledge-gaps?workspace=${ws}`, heading: /knowledge gaps/i },
  { name: 'Unanswered questions', path: `/app/unanswered-questions?workspace=${ws}`, heading: /unanswered questions/i },
  { name: 'Usage & cost > Agent', path: `/app/usage-and-cost?workspace=${ws}`, heading: /ai agent analytics/i },
  { name: 'Usage & cost > Knowledge gaps', path: `/app/knowledge-gap-cost-usage?workspace=${ws}&page=1`, heading: /knowledge gap usage and cost/i },
  { name: 'Usage & cost > Unanswered questions', path: `/app/unanswered-question-cost-usage?workspace=${ws}&page=1`, heading: /unanswered question usage and cost/i },
  { name: 'Usage & cost > Evaluation', path: `/app/evaluation-cost-usage?workspace=${ws}&page=1`, heading: /evaluation usage and cost/i },
];

test.describe('Monitor Modules', () => {
  for (const mod of MONITOR_MODULES) {
    test(`Monitor > ${mod.name} loads heading and layout`, async ({ page }) => {
      const base = new BasePage(page);
      await base.gotoPath(mod.path);
      test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

      await base.expectHeading(mod.heading);
      await base.expectNoHorizontalOverflow();
    });
  }
});
