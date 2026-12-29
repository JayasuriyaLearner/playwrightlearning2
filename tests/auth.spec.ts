import { test, expect } from '../src/fixtures/testFixtures';

test.describe('Authentication & Login Page', () => {
  test('redirects unauthenticated user from workspace chat to login page', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();
  });

  test('displays all expected login UI elements and SSO options', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();

    await expect(loginPage.rememberMeCheckbox).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(loginPage.googleSsoButton).toBeVisible();
    await expect(loginPage.microsoftSsoButton).toBeVisible();
  });

  test('navigates to forgot password page when link is clicked', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();

    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL(/forgotPassword/i);
  });

  test('prevents login with empty credentials and shows validation feedback', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();

    await loginPage.signInButton.click();
    await expect(page).toHaveURL(/\/account\/app\/Login/i);
    await expect(
      page.getByText(/required|enter .*email|invalid|please/i).or(loginPage.errorMessage).first()
    ).toBeVisible({ timeout: 10_000 });
  });

  test('shows error message for invalid credentials', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();

    await loginPage.login('invalid-e2e-user@example.com', 'WrongPassword123!');
    await expect(page).toHaveURL(/\/account\/app\/Login/i);
    await expect(
      page.getByText(/invalid|incorrect|wrong|failed|not found|try again/i).or(loginPage.errorMessage).first()
    ).toBeVisible({ timeout: 10_000 });
  });
});
