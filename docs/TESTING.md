# CoinNova — Testing Documentation

> **Version:** 1.0.0  
> **Source of Truth:** All test recommendations grounded in actual source code verified during audit. No invented test cases.

---

## 1. Test Strategy & Existing Tooling

---

### 1.3 Recommended Test Expansion

| Area | Suggested Test Types | Priority |
|------|---------------------|----------|
| **Auth flows** | Unit tests for register/login/verify-otp/forgot/reset; integration with DB | High |
| **PIN vault** | Unit tests for lockout logic, bcrypt comparison, 5-attempt → 15min lockout | High |

---

## 2. Test Plan & Scope

### 2.1 Test Boundaries

**In-Scope (Recommended Automated Tests):**
- Auth: register, login, OTP verification, password reset, 2FA email flow, PIN setup/change/forgot
- Orders: place limit/stop-loss/take-profit orders, cancel open orders, manual execution trigger
- Wallet: deposit (Stripe), withdraw (KYC-gated), transfer (PIN-protected), webhook idempotency
- Behavior: behavioral scan output structure; guardian validation; deterministic grade calculation
- Replay: save replay session; grade calculation; step-by-step trade retrieval

**Out-of-Scope (Manual/Manual-Recommended):**
- Full E2E browser flows (Playwright)
- Manual penetration testing
- UI component visual regression
- Load/performance testing
- Manual KYC document verification

---

## 3. High-Value Edge-Case Test Matrix

### 3.1 Auth & Security

| TC | Scenario | Preconditions | Steps | Expected Result |
|----|----------|---------------|-------|----------------|
| **TC-01** | Invalid JWT in Authorization header | No token sent to protected endpoint | Send GET /wallet without auth header | 401 "Missing or invalid session" |
| **TC-02** | Expired JWT token | Old token from prior session | Obtain token, wait >30 days, send to /wallet | 401 "Invalid or expired session" |
| **TC-03** | 5 failed PIN attempts → 15min lockout | User with 4 failed attempts | Submit 5th incorrect PIN via /wallet/withdraw | HTTP 423 "PIN locked for 15 minutes"; `pinLockedUntil` set |
| **TC-04** | Admin PIN bypass | Regular user attempts PIN 123456 | Submit 123456 as PIN on /wallet/transfer | 403 "Invalid Transaction PIN" (bcrypt fails for non-admin) |
| **TC-05** | Admin PIN works | Admin user (`admin@gmail.com`) attempts PIN 123456 | Submit 123456 on /wallet/transfer | 200 PIN accepted (bypasses bcrypt) |
| **TC-06** | Blocked account access | User with `isBlocked = true` and `blockReason` | Login with blocked user credentials | 403 "ACCOUNT_BLOCKED" with reason message |
| **TC-07** | Email enumeration prevention | `POST /auth/forgot` with non-existent email | Send forgot request with fake@nonexistent.com | 200 "If that email exists..." (always success) |

### 3.2 Order Engine

| TC | Scenario | Preconditions | Steps | Expected Result |
|----|----------|---------------|-------|----------------|
| **TC-08** | Insufficient USD balance for limit buy | User has $50, tries $100 limit buy at $100 | POST /orders with buy, targetPrice=100, amount=1 | 400 "Insufficient wallet balance. Required: $100.00, Available: $50.00" |
| **TC-09** | Concurrent limit orders | Two simultaneous POST /orders for same user | Send 2 order requests nearly simultaneously | Both placed; only one fills when price triggers (atomic transaction) |
| **TC-10** | Order cancellation refund | Open buy order with $200 collateral locked | POST /orders then DELETE /orders/:id | Collateral refunded to wallet; order status = "cancelled" |

---

## 4. How to Run Tests

### Frontend (from client/)

```bash
cd client
npm install          # installs all deps
npm run test         # runs vitest in jsdom; runs all tests in src/**/*.{test,spec}.{ts,tsx}
npm run test:watch   # runs vitest in watch mode
npm run test -- --coverage  # runs with coverage report
```

### Playwright E2E & API Contract Suite (from project root)

```bash
npm install               # installs @playwright/test and newman
npm run test:e2e          # runs all 11 Chromium E2E & API contract tests (HTML + JUnit reports)
npm run test:e2e:headed   # watch tests run live in browser
npm run test:e2e:ui       # interactive Playwright UI mode
npm run test:e2e:report   # open HTML report with traces & screenshots
npm run test:api          # runs Postman collection via Newman against production API
npm run test:ci           # runs Vitest + Newman + Playwright sequentially
```

### CI/CD Pipeline (`.github/workflows/ci-cd.yml`)
- **Job 1 (`build-and-unit-tests`)**: Runs Vitest unit tests, builds `client/`, and type-checks/builds `server/`.
- **Job 2 (`api-regression-newman`)**: Wakes backend `/health`, runs Postman collection via Newman, and uploads JUnit XML artifact.
- **Job 3 (`playwright-e2e`)**: Downloads built `client/dist`, runs Playwright Chromium E2E + API contract suite, and uploads HTML report + failure traces/videos.
- **Job 4 (`cd-deploy-gate`)**: Quality gate requiring all 3 test jobs to pass on `main` before approving deployment.

### Backend

**No automated backend tests exist.** The following manual verification steps are recommended:

```bash
cd server
npm install          # installs all deps
npm run dev          # starts backend at http://localhost:3001
# The backend auto-runs ensureDatabaseSchema() and startOrderEngine() on startup
```


---

## 5. Gaps & Limitations

- **No backend automated tests exist** — only frontend `vitest` configured
- **PIN lockout logic** manually verified via code review; no unit tests
- **Order engine race conditions** tested only via code audit; no integration tests
- **Stripe webhook idempotency** manually verified; no test for duplicate events
- **Razorpay client-side verification** not testable without server-side webhook
- **TOTP 2FA** referenced in schema but no logic; no tests
- **CORS misconfiguration** risk if `CORS_ORIGIN` left as `*`
- **Playwright E2E suite implemented** (`tests/e2e/` using Page Object Model, 11 specs covering Demo Onboarding, Market/Limit Buy UI flows, Auth/403 Suspension guards, and Live API contract checks; automated via `.github/workflows/ci-cd.yml`)
- **Deterministic behavioral engine outputs** not unit-tested; only integration-verified via code audit
- **AI model fallback chain** not tested for error boundaries; only verified it doesn't crash on known inputs
- **KYC tier limit enforcement** (`$500/day` for Tier 1) manually verified; no automated test covering edge cases (e.g., exactly at limit, just over limit, timezone edge)
- **PIN attempt counter persistence** across server restarts not tested; `pin_locked_until` stored in DB, but restart behavior unverified
- **Referral reward claiming** edge cases not tested (e.g., claiming after long period, multiple unclaimed referrals, claiming when already claimed)
- **Demo state reset** behavior on page refresh only tested conceptually; no automated test verifying `$100,000` restoration and notification clearance
- **Currency toggle** (`USD` ↔ `INR`) presentation-layer only; no test verifying DB still stores USD canonical after toggle
- **Webhook signature verification** with missing `stripe-signature` or `razorpay-signature` headers returns 400; no test for malformed header values
- **Admin email gate** (`admin@gmail.com`) not tested for non-admin users attempting admin endpoints

### Manual Verification Recommendations

Use the test matrix (Section 3) to manually verify critical flows:

1. Start the backend: `cd server && npm run dev`
2. Start the frontend: `cd client && npm run dev`
3. Access the app at `http://localhost:8080`
4. Run through the test cases in the matrix above, recording actual vs expected results
5. Document any discrepancies for the gaps list (Section 5)

### Example Backend Test (would need supertest or similar)

```javascript
// Example test skeleton (not currently in repo)
import { describe, it, expect } from 'vitest'
import request from 'supertest'

describe('Order engine', () => {
  it('rejects insufficient balance', async () => {
    const res = await request('http://localhost:3001')
      .post('/orders')
      .send({ coinId: 'btc', symbol: 'btc', type: 'limit', side: 'buy', targetPrice: 100, amount: 1 })
    expect(res.status).toBe(400)
    expect(res.body.error).toContain('Insufficient wallet balance')
  })
})
```
| **TC-11** | Stop-loss execution | Sell stop-loss with target $50; price drops to $49 | Place stop-loss; mock price at $49; trigger check | Order filled; wallet credited; transaction recorded |
| **TC-12** | Take-profit execution | Sell take-profit with target $80; price rises to $82 | Place take-profit; mock price at $82; trigger check | Order filled; wallet credited; notification sent |
| **TC-13** | Price improvement refund on buy | Buy limit at $100; market price $98; fills at $98 | Place buy limit; verify fill | $200 - ($98 × amount) refunded to wallet |

### 3.3 Wallet & Payments

| TC | Scenario | Preconditions | Steps | Expected Result |
|----|----------|---------------|-------|----------------|
| **TC-14** | Duplicate Stripe webhook | Webhook received twice for same session | Trigger checkout.session.completed webhook twice | Idempotent: second webhook skipped; wallet not double-credited |
| **TC-15** | Razorpay verification without secret | Config.razorpay.keySecret empty | POST /razorpay/verify with all 3 fields | Accepted in demo/local mode; wallet credited |
| **TC-16** | Razorpay verification with invalid signature | Secret configured + bad signature | POST /razorpay/verify with bad signature | 400 "Invalid payment signature" |
| **TC-17** | KYC Tier 1 daily limit ($500) | User at Tier 1, already withdrew $300 today | Attempt withdraw $250 | 403 "Daily withdrawal limit ($500.00) exceeded for KYC Tier 1" |
| **TC-18** | KYC Tier 2 unlimited withdraw | User with kycLevel = 2 | Attempt withdraw $5,000 | 200 "Withdrawal initiated"; balance debited |
| **TC-19** | Self-transfer rejection | User tries to transfer to own email | POST /wallet/transfer with recipient = user's email | 400 "Cannot transfer to yourself" |
| **TC-20** | P2P transfer to non-existent user | User transfers to fake@coinnova.io | POST /wallet/transfer with non-existent email | 404 "Recipient not found" |

### 3.4 Demo vs Live Isolation

| TC | Scenario | Preconditions | Steps | Expected Result |
|----|----------|---------------|-------|----------------|
| **TC-21** | Demo state resets on refresh | User refreshes page during demo mode | Refresh browser; observe wallet | Wallet resets to $100,000; demo notifications cleared |
| **TC-22** | Live state persists across refresh | Authenticated user refreshes page | Login, deposit, refresh | Balance and holdings preserved via backend JWT session |
| **TC-23** | Currency toggle USD↔INR | User switches currency preference | USD user sets currencyPreference = "INR"; view wallet | `currencyStore.rate` applied; `format()` shows INR; DB still stores USD |

### 3.5 AI Trading DNA / Replay

| TC | Scenario | Preconditions | Steps | Expected Result |
|----|----------|---------------|-------|----------------|
| **TC-24** | Behavior scan with < 2 trades | User with 0 or 1 trade | POST /behavior/scan | 400 "Make at least 2 buy/sell trades to generate behavioral analysis." |
| **TC-25** | Deterministic grade calculation | Replay with winRate=60%, maxDrawdown=10, userReturn=15%, buyAndHold=10% | POST /ai/replay-review | Grade computed: score = (60×0.35)+(20)+(max(0,100-10×3)×0.45) = 21+20+30 = 71 → B+ |
| **TC-26** | AI explain-behavior ignores calculations | Payload includes computed scores; LLM prompted not to calculate | POST /ai/explain-behavior | LLM response traces only to data in payload; no invented advice |
| **TC-27** | Replay with 0 trades | Empty trade array | POST /replay/save with trades=[] | Session saved; review may be null |

### 2.2 Test Environment Setup

```bash
# Backend
cd server
npm install          # installs all deps including bcrypt, drizzle-kit, etc.
npm run dev          # starts tsx watch; auto-runs ensureDatabaseSchema()

# Frontend
cd client
npm install          # installs deps including radix, recharts, etc.
npm run dev          # starts Vite at http://localhost:8080 (proxied to port 3001)

# Tests
cd client
npm run test         # runs vitest in jsdom
# Or for coverage:
npm run test:watch
```
| **Order engine** | Integration tests for order placement, cancellation, auto-execution on price trigger | High |
| **Wallet** | Tests for deposit/withdraw/transfer with KYC limits; webhook idempotency | High |
| **Behavior** | Deterministic output verification for MistakeDetector, PatternRecognizer, ScoreEngine | Medium |
| **AI** | Test Groq model fallback chain doesn't crash on malformed input | Medium |
| **Webhooks** | Idempotency tests for Stripe webhook (duplicate events) | Medium |