import { expect, Locator, Page } from "@playwright/test";

export class DashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly demoBadge: Locator;
  readonly walletBalanceLabel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Your portfolio" });
    this.demoBadge = page.getByText("DEMO (PRACTICE)");
    this.walletBalanceLabel = page.getByText("Wallet balance");
  }

  async expectLoadedInDemoMode() {
    await expect(this.heading).toBeVisible();
    await expect(this.demoBadge).toBeVisible();
    await expect(this.walletBalanceLabel).toBeVisible();
  }

  async expectWalletBalanceContains(text: string | RegExp) {
    const card = this.walletBalanceLabel.locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
    await expect(card).toContainText(text);
  }
}
