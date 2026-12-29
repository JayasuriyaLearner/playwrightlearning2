import { Locator, Page, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly signInButton: Locator;
  readonly googleSsoButton: Locator;
  readonly microsoftSsoButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /welcome back/i });
    this.emailInput = page.getByLabel(/email/i).or(page.locator('input[type="email"], input[name*="email" i]')).first();
    this.passwordInput = page.getByLabel(/password/i).or(page.locator('input[type="password"]')).first();
    this.rememberMeCheckbox = page.getByLabel(/remember me/i).or(page.locator('input[type="checkbox"]')).first();
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    this.googleSsoButton = page.getByRole('button', { name: /continue with google|sign in with google/i });
    this.microsoftSsoButton = page.getByRole('button', { name: /continue with microsoft|sign in with microsoft/i });
    this.errorMessage = page.locator('[role="alert"], .validation-summary-errors, .text-danger, .error-message').first();
  }

  async goto(workspaceId = process.env.WORKSPACE_ID || '2') {
    await this.page.goto(`/app/workspace/chat?workspace=${workspaceId}`);
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/account\/app\/Login/i);
    await expect(this.heading).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInButton).toBeVisible();
  }

  async login(email: string, password: string, rememberMe = false) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    if (rememberMe) {
      await this.rememberMeCheckbox.check();
    }
    await this.signInButton.click();
  }
}
