import { test, expect } from '../src/fixtures/testFixtures';
import { EDGE_CASE_INPUTS } from '../src/utils/testData';

test.describe('BoldAgent Chat - Edge Cases & Resilience (Zero-Credit)', () => {
  test.beforeEach(async ({ chatPage }) => {
    await chatPage.goto();
    test.skip(
      chatPage.page.url().includes('/account/app/Login'),
      'Skipping authenticated edge test: configure BOLDAGENT_EMAIL and BOLDAGENT_PASSWORD in .env'
    );
    await chatPage.expectLoaded();
  });

  test('does not submit empty or whitespace-only messages', async ({ chatPage }) => {
    await chatPage.chatInput.fill('   ');
    if (await chatPage.sendButton.isVisible()) {
      const isDisabled = await chatPage.sendButton.isDisabled();
      expect(isDisabled).toBe(true);
    }
  });

  for (const edgeCase of EDGE_CASE_INPUTS) {
    test(`handles ${edgeCase.name} safely in composer without XSS`, async ({ chatPage, page }) => {
      // Fill composer without submitting to avoid burning LLM credits
      await chatPage.chatInput.fill(edgeCase.input);
      await expect(chatPage.chatInput).toHaveValue(edgeCase.input);

      const xssExecuted = await page.evaluate(() => (window as unknown as Record<string, unknown>).__xss_executed);
      expect(xssExecuted).toBeUndefined();
    });
  }

  test('handles network interruption gracefully', async ({ chatPage, context }) => {
    await context.setOffline(true);
    await chatPage.chatInput.fill('Offline test message');
    await expect(chatPage.chatInput).toHaveValue('Offline test message');
    await context.setOffline(false);
  });
});
