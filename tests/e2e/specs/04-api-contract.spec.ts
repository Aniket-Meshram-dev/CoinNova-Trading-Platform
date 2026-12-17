import { test, expect } from "@playwright/test";

const API_BASE_URL = process.env.API_BASE_URL || "https://coinnova-trading.onrender.com";

test.describe("CoinNova REST API Contract & Security Smoke Tests", () => {
  test("GET /health returns 200 OK with status and ISO timestamp", async ({ request }) => {
    const res = await request.get(`${API_BASE_URL}/health`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("string");
  });

  test("GET /coins/markets returns valid market coin schema", async ({ request }) => {
    const res = await request.get(`${API_BASE_URL}/coins/markets?per_page=5&page=1`);
    expect(res.status()).toBe(200);

    const coins = await res.json();
    expect(Array.isArray(coins)).toBe(true);
    expect(coins.length).toBeGreaterThan(0);

    const first = coins[0];
    expect(first).toHaveProperty("id");
    expect(first).toHaveProperty("symbol");
    expect(first).toHaveProperty("name");
    expect(typeof first.current_price).toBe("number");
  });

  test("GET /wallet rejects unauthenticated requests with 401", async ({ request }) => {
    const res = await request.get(`${API_BASE_URL}/wallet`);
    expect(res.status()).toBe(401);

    const body = await res.json();
    expect(body).toHaveProperty("error");
  });

  test("GET /admin/stats rejects unauthenticated requests with 401", async ({ request }) => {
    const res = await request.get(`${API_BASE_URL}/admin/stats`);
    expect(res.status()).toBe(401);
  });

  test("POST /auth/login rejects invalid credentials with 401", async ({ request }) => {
    const res = await request.post(`${API_BASE_URL}/auth/login`, {
      data: {
        email: "nonexistent.qa.user@example.com",
        password: "WrongPassword999!",
      },
    });
    expect(res.status()).toBe(401);

    const body = await res.json();
    expect(body.error).toContain("Invalid");
  });
});
