import { test, expect } from '../src/fixtures/testFixtures';

test.describe('BoldAgent Chat - Functional Flows (Credit-Conscious)', () => {
  test.beforeEach(async ({ chatPage }) => {
    await chatPage.goto();
    test.skip(
      chatPage.page.url().includes('/account/app/Login'),
      'Skipping authenticated chat test: configure BOLDAGENT_EMAIL and BOLDAGENT_PASSWORD in .env'
    );
    await chatPage.expectLoaded();
  });

  test('displays agent selector, find best agent, and sends a single low-token prompt', async ({ chatPage }) => {
    await expect(chatPage.chooseAgentCombobox).toBeVisible();
    await expect(chatPage.findBestAgentButton).toBeVisible();

    // Single short prompt to minimize credit usage while verifying end-to-end chat submission
    const prompt = 'Reply with OK';
    await chatPage.sendMessage(prompt);
    await expect(chatPage.page.getByText(prompt).first()).toBeVisible({ timeout: 30_000 });
  });
});
