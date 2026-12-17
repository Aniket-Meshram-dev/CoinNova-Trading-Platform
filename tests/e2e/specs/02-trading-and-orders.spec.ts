import { test, expect } from "@playwright/test";
import { LandingPage } from "../pages/LandingPage";
import { DashboardPage } from "../pages/DashboardPage";
import { TradingPage } from "../pages/TradingPage";

const MOCK_MARKET_COIN = {
  id: "bitcoin",
  symbol: "btc",
  name: "Bitcoin",
  image: "https://static.coinpaprika.com/coin/btc-bitcoin/logo.png",
  current_price: 82500,
  market_cap: 1620000000000,
  market_cap_rank: 1,
  total_volume: 38000000000,
  price_change_percentage_24h: 1.8,
  price_change_percentage_7d_in_currency: 4.2,
  sparkline_in_7d: { price: [81000, 81500, 82000, 82500] },
};

const MOCK_COIN_DETAIL = {
  id: "bitcoin",
  symbol: "btc",
  name: "Bitcoin",
  web_slug: "bitcoin",
  asset_platform_id: null,
  market_cap_rank: 1,
  image: {
    thumb: MOCK_MARKET_COIN.image,
    small: MOCK_MARKET_COIN.image,
    large: MOCK_MARKET_COIN.image,
  },
  description: { en: "Bitcoin peer-to-peer digital currency." },
  market_data: {
    current_price: { usd: 82500 },
    total_volume: { usd: 38000000000 },
    market_cap: { usd: 1620000000000 },
    circulating_supply: 19800000,
    max_supply: 21000000,
    price_change_percentage_24h: 1.8,
    price_change_percentage_7d: 4.2,
    price_change_percentage_30d: 8.5,
    ath: { usd: 109000 },
    atl: { usd: 67.81 },
    high_24h: { usd: 83200 },
    low_24h: { usd: 80900 },
    sparkline_7d: { price: [81000, 81500, 82000, 82500] },
  },
};

test.describe("Demo Trading & Order Execution Flows", () => {
  test("executes a demo market buy and limit buy order, updating wallet balance and portfolio", async ({ page }) => {
    // Deterministic market stubs so UI trading tests never flake on external rate limits or local port
    await page.route("**/coins/markets**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([MOCK_MARKET_COIN]),
      });
    });

    await page.route("**/coins/bitcoin/ohlc**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ohlc: [
            { time: 1734048000, open: 81000, high: 83000, low: 80500, close: 82500, volume: 1200 },
            { time: 1734134400, open: 82500, high: 83200, low: 82000, close: 82500, volume: 950 },
          ],
          symbol: "BTCUSDT",
          interval: "D",
        }),
      });
    });

    await page.route("**/coins/bitcoin/chart**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ prices: [[1734048000000, 81000], [1734134400000, 82500]] }),
      });
    });

    await page.route("**/coins/bitcoin/depth**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ symbol: "BTCUSDT", lastUpdateId: 1, bids: [[82490, 0.5]], asks: [[82510, 0.4]] }),
      });
    });

    await page.route("**/coins/bitcoin/trades**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ symbol: "BTCUSDT", trades: [] }),
      });
    });

    await page.route("**/coins/bitcoin/news**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ news: [], total: 0, sentimentSummary: { bullish: 0, bearish: 0, neutral: 0 } }),
      });
    });

    await page.route("**/coins/bitcoin", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_COIN_DETAIL),
      });
    });

    const landing = new LandingPage(page);
    const dashboard = new DashboardPage(page);
    const trading = new TradingPage(page);

    // 1. Start in $100,000 demo mode
    await landing.goto();
    await landing.enterDemoMode();
    await dashboard.expectLoadedInDemoMode();

    // 2. Navigate to Bitcoin trading terminal
    await trading.gotoCoin("bitcoin");

    // 3. Execute $500 Market Buy
    await trading.executeDemoMarketBuy("500");
    await expect(page.getByText(/Bought .* BTC/i)).toBeVisible({ timeout: 10_000 });

    // 4. Place $500 Limit Buy Order (locks collateral)
    await trading.placeDemoLimitBuy("500");
    await expect(page.getByText(/Limit Buy order placed/i)).toBeVisible({ timeout: 10_000 });

    // 5. Return to Dashboard via sidebar and verify wallet balance deducted ($100,000 -> $99,000)
    await page.getByRole("link", { name: "Dashboard" }).click();
    await dashboard.expectLoadedInDemoMode();
    await dashboard.expectWalletBalanceContains("$99,000.00");
  });
});
