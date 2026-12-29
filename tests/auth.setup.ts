import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { authFile } from '../playwright.config';
import fs from 'fs';
import path from 'path';

setup('authenticate and save storageState', async ({ page }) => {
  const email = process.env.BOLDAGENT_EMAIL;
  const password = process.env.BOLDAGENT_PASSWORD;

  // Ensure auth directory exists
  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  if (!email || !password || email === 'your-test-user@example.com') {
    throw new Error(
      'Authentication setup requires BOLDAGENT_EMAIL and BOLDAGENT_PASSWORD. Configure them in .env or the CI secrets before running authenticated E2E tests.'
    );
  }

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.expectLoaded();
  await loginPage.login(email, password, true);

  // Wait for OAuth callback to return to the workspace chat
  await expect(
    page,
    'Authentication failed: verify the configured test account can sign in and access the requested workspace.'
  ).toHaveURL(/\/app\/workspace\/chat/, { timeout: 30_000 });
  await page.context().storageState({ path: authFile });
});
