import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";

test.describe("Authentication & Route Guard Security", () => {
  test("redirects unauthenticated user from protected /wallet route to /login", async ({ page }) => {
    await page.goto("/wallet");
    await page.waitForURL("**/login");
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("displays error message when login fails with 401 Invalid credentials", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ error: "Invalid email or password" }),
      });
    });

    await loginPage.goto();
    await loginPage.login("qa.invalid@example.com", "WrongPassword123");

    await expect(page.getByText("Invalid email or password")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("renders Account Suspended compliance banner on 403 ACCOUNT_BLOCKED", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const blockReason = "Automated QA security check: suspicious withdrawal pattern";

    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({
          error: "ACCOUNT_BLOCKED",
          isBlocked: true,
          reason: blockReason,
          message: `Your account has been suspended: ${blockReason}`,
        }),
      });
    });

    await loginPage.goto();
    await loginPage.login("blocked.user@example.com", "Password123!");

    await expect(page.getByRole("heading", { name: "Account Suspended" })).toBeVisible();
    await expect(page.getByText(blockReason).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Acknowledge & Sign Out" })).toBeVisible();
  });
});
