import { expect, Locator, Page } from "@playwright/test";

export class LandingPage {
  readonly page: Page;
  readonly startDemoButton: Locator;
  readonly currencyToggleButton: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.startDemoButton = page.getByRole("button", { name: /Start Free with/i });
    this.currencyToggleButton = page.locator('button[title="Toggle Currency"]');
    this.loginButton = page.getByRole("link", { name: "Login to Account" });
  }

  async goto() {
    await this.page.goto("/");
    await expect(this.page.getByRole("heading", { name: /Trade smarter with/i })).toBeVisible();
  }

  async toggleCurrency() {
    await this.currencyToggleButton.click();
  }

  async enterDemoMode() {
    await this.startDemoButton.click();
    await this.page.waitForURL("**/dashboard");
  }
}
