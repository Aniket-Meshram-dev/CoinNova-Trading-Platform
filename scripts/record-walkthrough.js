import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE_URL = "https://coinnova-trading.pages.dev";
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "Admin123@";
const VIDEO_DIR = path.resolve("./docs/videos");

if (!fs.existsSync(VIDEO_DIR)) {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
}

async function smoothScroll(page, distance = 800, steps = 10, delay = 100) {
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, distance / steps);
    await page.waitForTimeout(delay);
  }
}

async function recordWalkthrough() {
  console.log("🎬 Starting Comprehensive CoinNova Video Walkthrough Recording...");

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1.25,
    recordVideo: {
      dir: VIDEO_DIR,
      size: { width: 1920, height: 1080 }
    }
  });

  const page = await context.newPage();

  try {
    // ── SCENE 1: LANDING PAGE & HERO SHOWCASE ──
    console.log("🎥 [1/12] Recording Landing Page & Feature Architecture...");
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(3000);

    // Smooth scroll down the landing page
    await smoothScroll(page, 700, 10, 80);
    await page.waitForTimeout(1500);
    await smoothScroll(page, 900, 12, 80);
    await page.waitForTimeout(1500);
    await smoothScroll(page, 900, 12, 80);
    await page.waitForTimeout(1500);
    // Smooth scroll back to top
    await smoothScroll(page, -2500, 15, 60);
    await page.waitForTimeout(1500);

    // ── SCENE 2: AUTHENTICATION FLOW ──
    console.log("🎥 [2/12] Recording Authentication Flow...");
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);

    const emailInput = page.locator('input[placeholder*="email"], input[type="text"]').first();
    await emailInput.fill(ADMIN_EMAIL);
    await page.waitForTimeout(600);
    const passwordInput = page.locator('input[type="password"]').first();
    await passwordInput.fill(ADMIN_PASSWORD);
    await page.waitForTimeout(800);

    const loginBtn = page.locator('button:has-text("Sign in"), button:has-text("Sign In"), button:has-text("Login"), button:has-text("Log In"), button[type="submit"]').first();
    await loginBtn.click();
    await page.waitForURL("**/dashboard", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3500);

    // ── SCENE 3: LIVE TRADING DASHBOARD ──
    console.log("🎥 [3/12] Recording Live Trading Dashboard...");
    await smoothScroll(page, 500, 8, 80);
    await page.waitForTimeout(2000);
    await smoothScroll(page, 600, 8, 80);
    await page.waitForTimeout(2000);
    await smoothScroll(page, -1100, 10, 60);
    await page.waitForTimeout(1500);

    // ── SCENE 4: GLOBAL CRYPTO MARKET ──
    console.log("🎥 [4/12] Recording Global Crypto Market Terminal...");
    await page.goto(`${BASE_URL}/market`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    // Try category filters if present
    const gainersTab = page.locator('button:has-text("Gainers"), [role="tab"]:has-text("Gainers")').first();
    if (await gainersTab.count() > 0) {
      await gainersTab.click().catch(() => {});
      await page.waitForTimeout(1500);
    }
    await smoothScroll(page, 700, 10, 80);
    await page.waitForTimeout(2000);
    await smoothScroll(page, -700, 8, 60);
    await page.waitForTimeout(1000);

    // ── SCENE 5: ADVANCED TRADING TERMINAL ──
    console.log("🎥 [5/12] Recording Advanced Trading Terminal (Bitcoin)...");
    await page.goto(`${BASE_URL}/coin/bitcoin`, { waitUntil: "networkidle" });
    await page.waitForTimeout(4000);
    // Switch timeframes
    const tfBtn = page.locator('button:has-text("7D"), button:has-text("1M")').first();
    if (await tfBtn.count() > 0) {
      await tfBtn.click().catch(() => {});
      await page.waitForTimeout(1500);
    }
    await smoothScroll(page, 600, 10, 80);
    await page.waitForTimeout(2500);
    await smoothScroll(page, -600, 8, 60);
    await page.waitForTimeout(1500);

    // ── SCENE 6: PORTFOLIO & ASSET ALLOCATION ──
    console.log("🎥 [6/12] Recording Portfolio Analytics...");
    await page.goto(`${BASE_URL}/portfolio`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await smoothScroll(page, 600, 8, 80);
    await page.waitForTimeout(2000);
    await smoothScroll(page, -600, 8, 60);

    // ── SCENE 7: MULTI-CURRENCY WALLET & TRANSFERS ──
    console.log("🎥 [7/12] Recording Wallet & P2P Transfers...");
    await page.goto(`${BASE_URL}/wallet`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await smoothScroll(page, 500, 8, 80);
    await page.waitForTimeout(1500);

    await page.goto(`${BASE_URL}/transfer`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    await smoothScroll(page, 400, 6, 80);
    await page.waitForTimeout(1500);

    // ── SCENE 8: AUDIT TRANSACTIONS & WATCHLIST & ALERTS ──
    console.log("🎥 [8/12] Recording Transactions, Watchlist & Alerts...");
    await page.goto(`${BASE_URL}/transactions`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    await smoothScroll(page, 500, 8, 80);
    await page.waitForTimeout(1500);

    await page.goto(`${BASE_URL}/watchlist`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    await page.goto(`${BASE_URL}/alerts`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);

    // ── SCENE 9: TRADE REPLAY SIMULATOR ──
    console.log("🎥 [9/12] Recording Trade Replay Simulator...");
    await page.goto(`${BASE_URL}/replay`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await smoothScroll(page, 500, 8, 80);
    await page.waitForTimeout(2000);

    // ── SCENE 10: CRYPTO TRADING JOURNAL ──
    console.log("🎥 [10/12] Recording Crypto Trading Journal...");
    await page.goto(`${BASE_URL}/journal`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await smoothScroll(page, 500, 8, 80);
    await page.waitForTimeout(2000);

    // ── SCENE 11: AI TRADING DNA (BEHAVIORAL SUITE) ──
    console.log("🎥 [11/12] Recording AI Trading DNA...");
    await page.goto(`${BASE_URL}/trading-dna`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3500);
    await smoothScroll(page, 600, 10, 80);
    await page.waitForTimeout(2500);
    await smoothScroll(page, -600, 8, 60);

    // ── SCENE 12: EXECUTIVE ADMIN CONTROL CENTER & SETTINGS ──
    console.log("🎥 [12/12] Recording Admin Control Center & Settings...");
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3500);
    await smoothScroll(page, 700, 10, 80);
    await page.waitForTimeout(2500);
    await smoothScroll(page, -700, 8, 60);

    await page.goto(`${BASE_URL}/settings`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await smoothScroll(page, 600, 8, 80);
    await page.waitForTimeout(2000);

    console.log("🏁 Video Walkthrough recording completed! Closing browser to finalize video stream...");
  } catch (err) {
    console.error("❌ Error during video recording:", err);
  } finally {
    const videoObj = page.video();
    await context.close();
    await browser.close();

    if (videoObj) {
      const originalVideoPath = await videoObj.path();
      const targetVideoPath = path.join(VIDEO_DIR, "coinnova-walkthrough.webm");
      if (fs.existsSync(originalVideoPath)) {
        fs.copyFileSync(originalVideoPath, targetVideoPath);
        console.log(`✅ Master Walkthrough Video successfully saved to: ${targetVideoPath}`);
        console.log(`   File size: ${(fs.statSync(targetVideoPath).size / (1024 * 1024)).toFixed(2)} MB`);
      }
    }
  }
}

recordWalkthrough();
