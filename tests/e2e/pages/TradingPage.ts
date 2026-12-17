import { expect, Locator, Page } from "@playwright/test";

export class TradingPage {
  readonly page: Page;
  readonly tradeButton: Locator;
  readonly buyTab: Locator;
  readonly sellTab: Locator;
  readonly instantMarketBtn: Locator;
  readonly limitOrderBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.tradeButton = page.getByRole("button", { name: "Trade", exact: true });
    this.buyTab = page.getByRole("tab", { name: "Buy" });
    this.sellTab = page.getByRole("tab", { name: "Sell" });
    this.instantMarketBtn = page.getByRole("button", { name: "Instant Market" });
    this.limitOrderBtn = page.getByRole("button", { name: "Limit Order" });
  }

  async gotoCoin(coinId = "bitcoin") {
    await this.page.goto(`/coin/${coinId}`);
    await expect(this.tradeButton).toBeVisible({ timeout: 20_000 });
  }

  async openTradeDialog() {
    await this.tradeButton.click();
    await expect(this.buyTab).toBeVisible();
  }

  async executeDemoMarketBuy(usdAmount: string) {
    await this.openTradeDialog();
    await this.instantMarketBtn.click();
    const dialog = this.page.getByRole("dialog");
    await dialog.locator('input[type="number"]').first().fill(usdAmount);
    await dialog.getByRole("button", { name: /Buy .* \(Market\)/i }).click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });
  }

  async placeDemoLimitBuy(usdAmount: string) {
    await this.openTradeDialog();
    await this.limitOrderBtn.click();
    const dialog = this.page.getByRole("dialog");
    // Limit order mode has Target Buy Price input first, Amount input second
    await dialog.locator('input[type="number"]').nth(1).fill(usdAmount);
    await dialog.getByRole("button", { name: /Place Limit Buy/i }).click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });
  }
}
