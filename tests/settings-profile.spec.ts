import { test } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

const SETTINGS_PAGES = [
  { name: 'General', path: '/app/settings/general', heading: /^general$/i },
  { name: 'Workspaces', path: '/app/settings/workspaces', heading: /^workspaces$/i },
  { name: 'Login', path: '/app/settings/login', heading: /login configuration/i },
  { name: 'User verification', path: '/app/settings/user-verification', heading: /user verification/i },
  { name: 'Language', path: '/app/settings/language', heading: /primary language/i },
  { name: 'Members', path: '/app/settings/members', heading: /manage members/i },
  { name: 'Teams', path: '/app/settings/teams', heading: /^teams$/i },
  { name: 'Roles & permissions', path: '/app/settings/roles-permissions?page=1', heading: /roles & permissions/i },
  { name: 'User fields', path: '/app/settings/user-fields', heading: /user fields/i },
  { name: 'Conversation fields', path: '/app/settings/conversation-fields', heading: /conversation fields/i },
  { name: 'AI models', path: '/app/settings/ai-models', heading: /ai models/i },
  { name: 'API keys', path: '/app/settings/api-keys', heading: /api keys/i },
  { name: 'Audit logs', path: '/app/settings/auditlogs', heading: /audit logs/i },
];

test.describe('Settings & User Profile', () => {
  for (const s of SETTINGS_PAGES) {
    test(`Settings > ${s.name} loads heading and layout`, async ({ page }) => {
      const base = new BasePage(page);
      await base.gotoPath(s.path);
      test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

      await base.expectHeading(s.heading);
      await base.expectNoHorizontalOverflow();
    });
  }

  test('User Profile loads account details', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/profile?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectNoHorizontalOverflow();
  });
});
