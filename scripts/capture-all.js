import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE_URL = "https://coinnova-trading.pages.dev";
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "Admin123@";
const OUT_DIR = path.resolve("./docs/screenshots");

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function run() {
  console.log("🚀 Starting CoinNova High-Resolution Capture Suite...");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1.5,
  });

  const page = await context.newPage();

  async function capture(name, url, { fullPage = false, wait = 3500 } = {}) {
    console.log(`📸 Capturing: ${name} -> ${url}`);
    if (page.url() !== url) {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    }
    await page.waitForTimeout(wait);
    const filePath = path.join(OUT_DIR, name);
    await page.screenshot({ path: filePath, fullPage });
    console.log(`   Saved: ${filePath} (${(fs.statSync(filePath).size / 1024).toFixed(1)} KB)`);
  }

  try {
    // 1. Landing Page (Full-page long screenshot)
    await capture("01-landing-hero.png", `${BASE_URL}/`, {
      fullPage: true,
      wait: 4000
    });

    // 2. Auth Login Page
    await capture("02-auth-login.png", `${BASE_URL}/login`, {
      fullPage: false,
      wait: 2500
    });

    // Perform Login
    console.log("🔐 Logging in with Admin credentials...");
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);

    // Type credentials using robust selectors
    const emailInput = page.locator('input[placeholder*="email"], input[type="text"]').first();
    await emailInput.fill(ADMIN_EMAIL);
    const passwordInput = page.locator('input[type="password"]').first();
    await passwordInput.fill(ADMIN_PASSWORD);
    await page.waitForTimeout(600);
    
    // Click submit button
    const submitBtn = page.locator('button:has-text("Sign in"), button:has-text("Sign In"), button:has-text("Login"), button:has-text("Log In"), button[type="submit"]').first();
    await submitBtn.click();

    // Wait for navigation or toast
    await page.waitForURL("**/dashboard", { timeout: 15000 }).catch(e => console.log("Nav check:", e.message));
    await page.waitForTimeout(4000);
    console.log("✅ Current URL after login attempt:", page.url());

    // 3. Trading Dashboard
    await capture("03-dashboard.png", `${BASE_URL}/dashboard`, {
      fullPage: true,
      wait: 4000
    });

    // 4. Crypto Market Overview
    await capture("04-market-overview.png", `${BASE_URL}/market`, {
      fullPage: true,
      wait: 3500
    });

    // 5. Advanced Trading Terminal (Bitcoin)
    await capture("05-trading-terminal.png", `${BASE_URL}/coin/bitcoin`, {
      fullPage: true,
      wait: 5000
    });

    // 6. Portfolio & Asset Allocation
    await capture("06-portfolio-analytics.png", `${BASE_URL}/portfolio`, {
      fullPage: true,
      wait: 3500
    });

    // 7. Multi-Currency Digital Wallet
    await capture("07-wallet-deposit.png", `${BASE_URL}/wallet`, {
      fullPage: true,
      wait: 3500
    });

    // 8. Instant P2P Transfer
    await capture("08-p2p-transfer.png", `${BASE_URL}/transfer`, {
      fullPage: true,
      wait: 3000
    });

    // 9. Transaction Audit Ledger
    await capture("09-transaction-history.png", `${BASE_URL}/transactions`, {
      fullPage: true,
      wait: 3000
    });

    // 10. Watchlist
    await capture("10-watchlist.png", `${BASE_URL}/watchlist`, {
      fullPage: true,
      wait: 3000
    });

    // 11. Price Alerts
    await capture("11-price-alerts.png", `${BASE_URL}/alerts`, {
      fullPage: true,
      wait: 3000
    });

    // 12. Trade Replay Simulator
    await capture("12-trade-replay.png", `${BASE_URL}/replay`, {
      fullPage: true,
      wait: 4000
    });

    // 13. Crypto Trade Journal
    await capture("13-trade-journal.png", `${BASE_URL}/journal`, {
      fullPage: true,
      wait: 3500
    });

    // 14. AI Trading DNA & Behavioral Intelligence
    await capture("14-trading-dna.png", `${BASE_URL}/trading-dna`, {
      fullPage: true,
      wait: 4000
    });

    // 15. Executive Admin Control Center
    await capture("15-admin-control-center.png", `${BASE_URL}/admin`, {
      fullPage: true,
      wait: 4000
    });

    // 16. User Settings & Security (2FA, PIN, KYC)
    await capture("16-settings-security.png", `${BASE_URL}/settings`, {
      fullPage: true,
      wait: 3500
    });

    console.log("\n🎉 ALL 16 HIGH-RESOLUTION FULL-SCREEN SCREENSHOTS CAPTURED SUCCESSFULLY!");
  } catch (err) {
    console.error("❌ Error in capture suite:", err);
  } finally {
    await browser.close();
  }
}

run();
