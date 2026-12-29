import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ChatPage } from '../pages/ChatPage';

type BoldAgentFixtures = {
  loginPage: LoginPage;
  chatPage: ChatPage;
};

export const test = base.extend<BoldAgentFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  chatPage: async ({ page }, use) => {
    await use(new ChatPage(page));
  },
});

export { expect } from '@playwright/test';
