import { test, expect } from "@playwright/test";
import { LandingPage } from "../pages/LandingPage";
import { DashboardPage } from "../pages/DashboardPage";

test.describe("Demo Mode Onboarding & Currency Toggle", () => {
  test("switches currency USD <-> INR on landing page and enters $100k demo mode", async ({ page }) => {
    const landing = new LandingPage(page);
    const dashboard = new DashboardPage(page);

    await landing.goto();

    // Verify USD default & toggle to INR and back to USD
    await expect(landing.currencyToggleButton).toContainText("USD ($)");
    await landing.toggleCurrency();
    await expect(landing.currencyToggleButton).toContainText("INR (₹)");
    await expect(landing.startDemoButton).toContainText(/Demo/i);

    await landing.toggleCurrency();
    await expect(landing.currencyToggleButton).toContainText("USD ($)");
    await expect(landing.startDemoButton).toContainText("$100K Demo");

    // Enter Practice Demo Mode
    await landing.enterDemoMode();
    await dashboard.expectLoadedInDemoMode();
    await dashboard.expectWalletBalanceContains("$100,000.00");
  });

  test("blocks restricted live-only features in demo mode with clear toast", async ({ page }) => {
    const landing = new LandingPage(page);
    await landing.goto();
    await landing.enterDemoMode();

    await page.getByRole("button", { name: "Transfer" }).click();
    await expect(page.getByText(/create a personal account/i)).toBeVisible();
  });
});
