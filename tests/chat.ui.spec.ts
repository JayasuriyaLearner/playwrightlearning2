import { test, expect } from '../src/fixtures/testFixtures';

test.describe('BoldAgent Chat - UI & Responsive Layout', () => {
  test.beforeEach(async ({ chatPage }) => {
    await chatPage.goto();
    test.skip(
      chatPage.page.url().includes('/account/app/Login'),
      'Skipping authenticated UI test: configure BOLDAGENT_EMAIL and BOLDAGENT_PASSWORD in .env'
    );
    await chatPage.expectLoaded();
  });

  test('chat composer is visible and has no horizontal overflow', async ({ chatPage, page }) => {
    await expect(chatPage.chatInput).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);
  });

  test('chat input is keyboard focusable', async ({ chatPage }) => {
    await chatPage.chatInput.focus();
    await expect(chatPage.chatInput).toBeFocused();
  });
});
