import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ChatPage extends BasePage {
  readonly chatInput: Locator;
  readonly chooseAgentCombobox: Locator;
  readonly findBestAgentButton: Locator;
  readonly sendButton: Locator;
  readonly messageList: Locator;
  readonly newChatButton: Locator;

  constructor(page: Page) {
    super(page);
    this.chatInput = page
      .getByPlaceholder(/describe what you need help with/i)
      .or(page.locator('textarea, [contenteditable="true"][role="textbox"]'))
      .first();
    this.chooseAgentCombobox = page.getByRole('combobox', { name: /choose an agent/i }).first();
    this.findBestAgentButton = page.getByRole('button', { name: /find best agent/i }).first();
    this.sendButton = page
      .locator('button[type="submit"], button[aria-label*="send" i], button:has-text("Send")')
      .first();
    this.messageList = page
      .locator('[role="log"], [data-testid*="message" i], [class*="message" i]')
      .first();
    this.newChatButton = page.getByRole('button', { name: /new chat|new conversation/i }).first();
  }

  async goto(workspaceId = process.env.WORKSPACE_ID || '2') {
    await this.gotoPath(`/app/workspace/chat?workspace=${workspaceId}`);
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/app\/workspace\/chat/);
    await expect(this.chatInput).toBeVisible({ timeout: 15_000 });
  }

  async sendMessage(text: string) {
    await this.chatInput.fill(text);
    if (await this.sendButton.isVisible() && (await this.sendButton.isEnabled())) {
      await this.sendButton.click();
    } else {
      await this.chatInput.press('Enter');
    }
  }

  async waitForResponse(timeout = 30_000) {
    // BoldAgent either navigates to /conversations/<id> or renders the response inside main
    await expect(this.page.locator('main, [role="main"], [role="log"]').first()).toBeVisible({ timeout });
  }
}
