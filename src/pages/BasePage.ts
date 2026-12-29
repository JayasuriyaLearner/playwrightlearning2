import { Locator, Page, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async gotoPath(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async expectHeading(name: string | RegExp) {
    await expect(this.page.getByRole('heading', { name }).first()).toBeVisible({ timeout: 15_000 });
  }

  async expectNoHorizontalOverflow() {
    const hasOverflow = await this.page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasOverflow).toBe(false);
  }

  async searchInBox(placeholderOrLabel: string | RegExp, query: string) {
    const searchBox = this.page
      .getByPlaceholder(placeholderOrLabel)
      .or(this.page.getByRole('textbox', { name: placeholderOrLabel }))
      .first();
    await expect(searchBox).toBeVisible();
    await searchBox.fill(query);
    return searchBox;
  }

  async clickTab(name: string | RegExp) {
    const tab = this.page
      .getByRole('tab', { name })
      .or(this.page.getByRole('button', { name }))
      .or(this.page.getByRole('listitem').filter({ hasText: name }))
      .first();
    await expect(tab).toBeVisible({ timeout: 15_000 });
    await tab.click();
  }

  async expectTableOrEmptyState() {
    const table = this.page.locator('table, [role="grid"], [role="table"]').first();
    const empty = this.page.getByText(/no .* found|no data|empty|nothing here/i).first();
    await expect(table.or(empty)).toBeVisible({ timeout: 15_000 });
  }

  getSidebarLink(name: string | RegExp): Locator {
    return this.page.getByRole('link', { name }).first();
  }
}
