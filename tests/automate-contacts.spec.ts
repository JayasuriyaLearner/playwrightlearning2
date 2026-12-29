import { test } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

test.describe('Automate & Contacts Modules', () => {
  test('Automate > Webhooks loads and supports search', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath(`/app/webhooks?workspace=${ws}`);
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/webhooks/i);
    await base.searchInBox(/search webhooks/i, 'hook');
    await base.expectTableOrEmptyState();
  });

  test('Contacts > Contacts loads and supports search', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/contacts');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/contacts/i);
    await base.searchInBox(/search/i, 'test');
    await base.expectNoHorizontalOverflow();
  });

  test('Contacts > Contact groups loads and supports search', async ({ page }) => {
    const base = new BasePage(page);
    await base.gotoPath('/app/contact-groups');
    test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

    await base.expectHeading(/contact groups/i);
    await base.searchInBox(/search/i, 'group');
    await base.expectTableOrEmptyState();
  });
});
