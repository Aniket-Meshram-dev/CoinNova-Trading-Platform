# CoinNova — Complete REST API Reference

> **Version:** 1.0.0  
> **Base URL:** `http://localhost:3001` (local) / production backend URL  
> **Source of Truth:** All endpoints, schemas, and error codes are verified against the source code in `server/src/routes/`.  
> **Important:** Routes are mounted **without `/api/` prefix** in the code (e.g., `/auth`, `/wallet`, `/orders`), despite `README.md` referencing `/api/` paths. The paths below reflect the actual code.

---

## 1. Base URL, Versioning & Global Headers

| Property | Value |
|----------|-------|
| **Base URL** | `http://localhost:3001` (dev) / production backend |
| **API Versioning** | None (no `/v1/` prefix); routes mounted at root paths |
| **Route Prefix** | None (e.g., `POST /auth/register`, not `POST /api/auth/register`) |
| **Content-Type** | `application/json` |
| **Authentication** | `Authorization: Bearer <JWT>` or `coinnova_session` HTTP-only cookie |
| **Transaction PIN Header** | `x-transaction-pin: <6-digit-pin>` (also accepted in `req.body.transactionPin` or `req.body.pin`) |
| **Health Check** | `GET /health` → `{ status: "ok", timestamp: "..." }` |

### Authentication Mechanism

- JWT signed with `JWT_SECRET`, expiry configured via `JWT_EXPIRES_IN` (default 30d)
- Session cookie: `coinnova_session` (HTTP-only, Secure, SameSite=None, 30-day maxAge)
- Token can be sent via `Authorization: Bearer <token>` header OR `coinnova_session` cookie
- `requireAuth` middleware validates JWT, checks account block status, attaches `req.user`
- `optionalAuth` middleware parses JWT if present but doesn't fail if missing
- `requireAdmin` middleware requires `req.user.email === config.adminEmail` (`admin@gmail.com`)

### Transaction PIN Guard

- Header: `x-transaction-pin` OR body fields `transactionPin` / `pin`
- Admin user (`config.adminId`) uses static PIN `123456`
- Regular users: PIN verified via bcryptjs against `users.transaction_pin`
- 5 failed attempts → 15-minute lockout (`pin_locked_until`)
- HTTP 423 returned when locked; HTTP 403 on invalid PIN; HTTP 400 when PIN not provided


---

## 2. Authentication (`/auth`)

### POST /auth/register

**Auth:** Public (rate limited: `emailOtpLimiter` = 6 req/10min)  
**Middleware:** `emailOtpLimiter`, `validate(registerSchema)`  
**Body (Zod):**
```json
{
  "name": "string (1-255)",
  "email": "string (valid email)",
  "password": "string (6-128)",
  "referralCode": "string (max 20, optional)"
}
```

**Success Response (201):**
```json
{
  "token": "JWT string",
  "user": { "id": "uuid", "name": "string", "email": "string", "role": "user", "emailVerified": false },
  "message": "Account created. Verification code sent to your email.",
  "status": "VERIFICATION_REQUIRED"
}
```

**Errors:**
- `409` — Email already registered
- `400` — Validation failed (Zod structured errors)
- `500` — Internal server error

---

### POST /auth/login

**Auth:** Public (rate limited: `authLimiter` = 20 req/15min)  
**Middleware:** `authLimiter`, `validate(loginSchema)`  
**Body (Zod):**
```json
{
  "email": "string (valid email)",
  "password": "string (min 1)"
}
```

---

## 3. Wallet & Ramp (`/wallet`)

### GET /wallet

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Currency:** `req.currencyPref` (attached by currency.ts middleware)  
**Success Response (200):**
```json
{
  "balanceUsd": number  // NUMERIC(18,8) converted to number
}
```

**Errors:**
- `404` — Wallet not found

---

### POST /wallet/deposit

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin`, `validate(depositSchema)`  
**Body (Zod):** `{ amount: number (positive, max 1_000_000) }`  
**Success Response (200):**
```json
{
  "url": "Stripe Checkout session URL",
  "sessionId": "string"
}
```

**Key Details:**
- Creates Stripe Checkout session (`payment_method_types: ["card"]`, `mode: "payment"`, `currency: "usd"`)
- Inserts `transactions` record with `type = "deposit"`, `status = "pending"`, `stripeSessionId`
- Manual confirm: `POST /wallet/deposit/confirm` (dev/test only)

**Errors:**
- `400` — Insufficient PIN / Validation failed
- `500` — Failed to create checkout session

---


---

## 4. Orders & Execution (`/orders`)

### GET /orders

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Query:** `{ status: "all" | "open" | "history" }` (default: `"open"`)

**Success Response (200):**
```json
{
  "orders": [
    {
      "id": "uuid",
      "coinId": "string",
      "symbol": "string",
      "type": "limit | stop_loss | take_profit",
      "side": "buy | sell",
      "targetPrice": number,
      "amount": number,
      "total": number,
      "filledPrice": number | null,
      "createdAt": number,  // epoch ms
      "filledAt": number | null,
      "cancelledAt": number | null,
      "status": "open | filled | cancelled | expired",
      "reason": "string | null",
      "confidence": number | null
    }
  ],
  "openCount": number  // count of orders with status="open"
}
```

**Key Filters:**
- `status = "all"`: all orders for user
- `status = "history"`: filled + cancelled + expired only

---

## 5. Coins & Market (`/coins`)

### GET /coins/markets

**Auth:** Public (no authentication required)  
**Query:** `{ per_page: number (1-250, default 50), page: number (default 1), ids: string (optional, comma-separated) }`

**Success Response (200):** Paginated array of coin objects with fields: id, symbol, name, image, current_price, market_cap, market_cap_rank, total_volume, price_change_percentage_24h, price_change_percentage_7d_in_currency, sparkline_in_7d

**Key Details:**
- Source: CoinPaprika API (primary) with fallback to hardcoded top-10 coins
- Supports `?ids=` filter and pagination
- Returns 400 if `per_page` > 250

**Errors:**
- `400` — Invalid query parameters
- `500` — Market data fetch failed (fallback served)

---

### GET /coins/trending

**Auth:** Public  
**Success Response (200):** Array of top 15 trending coins with price change data

---

### GET /coins/global-stats

**Auth:** Public  
**Success Response (200):** `{ totalMarketCap, totalVolume, btcDominance, ethDominance, activeCryptos, gainers, losers }`

---

### GET /coins/fear-greed

**Auth:** Public  

---

## 6. Razorpay Payments (`/razorpay`)

### POST /razorpay/order

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin` (Zod schema not used; body validated manually)  
**Body:**
```json
{
  "amount": number (INR amount in ???),  // original amount passed through
  "transactionPin": "string (6-digit PIN)",
  "rate": number (USD conversion rate)
}
```

**Success Response (200):**
```json
{
  "orderId": "string (Razorpay order ID)",
  "key": "string (Razorpay key ID, e.g. rzp_test_...)",
  "amount": number (paise = amount × 100),
  "currency": "INR"
}
```

**Key Details:**
- Creates Razorpay order (amount in paise, currency INR)
- Receipt: `receipt_${Date.now()}`, notes: `{ userId }`
- Inserts pending `transactions` record with `stripeSessionId = result.orderId`

---

## 7. Trades & Market Trading (`/trades`)

### POST /trades/buy

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin`, `validate(buySchema)`  
**Body (Zod):**
```json
{
  "coinId": "string (min 1)",
  "symbol": "string (min 1)",
  "name": "string (min 1)",
  "image": "string (default '')",
  "usd": number (positive),
  "price": number (positive),
  "reason": "string (optional)",
  "confidence": "number (0-100, optional)"
}
```

**Key Details:**
- Checks `wallet.balanceUsd >= usd`
- Deducts `usd` from wallet (market buy)
- Updates or creates `holdings` with new amount and weighted avg price
- Inserts `transactions` record with `type = "buy"`, `status = "completed"`
- Sends trade notification
- Returns `{ message, balanceUsd: number }`

**Errors:**
- `400` — Insufficient balance
- `401` / `403` — Auth/PIN errors
- `500` — Internal server error


---

## 8. User Settings & PIN Management (`/user`)

### POST /user/pin/request-otp

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`, `pinOtpLimiter` (rate: 5 req/10min)  
**Body (Zod implied):** `{ action: "setup" | "reset" }`  
**Success Response (200):**
```json
{
  "message": "OTP sent to your email"  // or "OTP created successfully" on dev
}
```

**Key Details:**
- Sends `pin_setup` or `pin_reset` OTP via email (5-min expiry)
- Rate limited: 5 requests per 10 minutes per IP

---

### POST /user/pin/set

**Auth:** Required + OTP (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(setPinSchema)`  
**Body (Zod):**
```json
{
  "pin": "string (length 6, numeric only)",
  "otp": "string (length 6)"

---

## 9. KYC (`/kyc`)

### GET /kyc/status

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):**
```json
{
  "status": "unverified | pending | verified | rejected",
  "level": number,  // 1 = Basic ($500/day), 2 = Verified (Unlimited)
  "limits": {
    "dailyWithdraw": number,  // e.g. 500 or Infinity
    "label": "string"
  },
  "details": {
    "documentType": "string | null",
    "fullName": "string | null",
    "dob": "string | null",
    "country": "string | null",
    "submittedAt": "ISO string | null",
    "reviewedAt": "ISO string | null",
    "rejectionReason": "string | null"

---

## 10. Trade Journal (`/journal`)

### GET /journal

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):** Array of journal entries with joined transaction details:
```json
[
  {
    "id": "uuid",
    "transactionId": "uuid | null",
    "notes": "string",
    "sentiment": "string | null (FOMO | Greed | Fear | Calm | Revenge)",
    "createdAt": number,  // epoch ms
    "txType": "string | null (buy | sell | deposit | withdraw | transfer)",
    "txCoinId": "string | null",
    "txSymbol": "string | null",
    "txAmount": number | null,
    "txPrice": number | null,
    "txTotal": number | null,
    "txReason": "string | null",
    "txConfidence": number | null,
    "txCreatedAt": number | null
  }
]
```

---

## 11. Trade Replay (`/replay`)

### GET /replay/history

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):** Array of replay sessions with review data:
```json
[
  {
    "id": "uuid",
    "coinId": "string",
    "symbol": "string",
    "difficulty": "string",
    "startCapital": number,
    "finalBalance": number,
    "userReturn": number,
    "buyAndHoldReturn": number,
    "winRate": number,
    "maxDrawdown": number,
    "averageHoldingTime": number,
    "replayDuration": number,
    "review": { "critique": "string", "aiGrade": "string", "promptVersion": "string" } | null
  }
]
```

---

### GET /replay/:id/trades

**Auth:** Required (`requireAuth`)  
**Params:** `{ id: uuid }` — replay session ID  
**Key Details:** Verifies replay belongs to user before fetching

**Success Response (200):** Array of trade steps:
```json
[
  {
    "id": "uuid",
    "timestamp": number,  // epoch ms

---

## 12. Behavioral Intelligence (`/behavior`)

### POST /behavior/scan

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Key Details:** Requires at least 2 buy/sell trades; runs deterministic behavioral engines (MistakeDetector, PatternRecognizer, ConfidenceCalibrator, PersonalityProfiler, ScoreEngine, SmartTradeGuardian, PredictionEngine)

**Success Response (200):**
```json
{
  "id": "uuid (behavior_history_daily)",
  "timestamp": "ISO string",
  "scoreData": {
    "behaviorScore": number (0-100),
    "topStrength": "string",
    "topWeakness": "string",
    // plus radarValues, patterns, calibration, predictions, mistakes, mostExpensiveHabit
  },
  "grade": "A+ | A | B+ | B | C+ | C | D | F",
  "personality": {
    "dominantTrait": "string",
    "traits": [
      { "label": "string", "key": "string", "percentage": number (0-100), "tradeCount": number, "description": "string" }
    ]
  },
  "mistakes": [
    { "id": "fomo_buy | panic_sell | early_exit | long_hold_loser | overtrading | high_confidence_loss | consecutive_same_coin",
      "label": "string",
      "frequency": number,
      "severity": "low | medium | high",
      "confidence": number (0-100),
      "supportingTradeCount": number,
      "formula": "string",
      "rawValues": {},
      "suggestion": "string"
    }
  ],
  "patterns": {
    "totalTrades": number,
    "buys": number,

---

## 13. Notifications (`/notifications`)

### GET /notifications

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Key Details:** Ensures notifications table exists; returns user's notification list

**Success Response (200):**
```json
{
  "notifications": [
    {
      "id": "uuid",
      "type": "trade | alert | deposit | withdraw | security | system",
      "title": "string",
      "message": "string",

---

## 14. Watchlist (`/watchlist`)

### GET /watchlist

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):** `{ coinIds: string[] }` — array of coin IDs user has watched

---

### POST /watchlist/:coinId

**Auth:** Required (`requireAuth`)  

---

## 15. Price Alerts (`/alerts`)

### GET /alerts

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):** Array of user's alert objects:
```json
[
  {
    "id": "uuid",
    "coinId": "string",
    "symbol": "string",
    "direction": "above | below",
    "price": number,
    "active": boolean,
    "createdAt": number  // epoch ms
  }
]
```

---

### POST /alerts


---

## 16. Admin Portal (`/admin`)

**Auth:** Required + Admin email gate (`requireAuth`, `requireAdmin`)  
**Middleware:** `requireAuth`, `requireAdmin` (checks `req.user.email === config.adminEmail`)  
**Key Details:** Admin identified by `config.adminEmail` (`admin@gmail.com`); all endpoints require this gate

### GET /admin/stats

**Success Response (200):**
```json
{
  "users": number,           // total registered users
  "transactions": number,    // total transaction records
  "totalVolume": number      // sum of all transaction totals
}
```

---

### GET /admin/users

**Success Response (200):** Paginated array:
```json
[
  {
    "id": "uuid",
    "name": "string",
    "email": "string",
    "role": "user | admin",
    "emailVerified": boolean,
    "isBlocked": boolean,
    "blockReason": "string | null",
    "blockedAt": "ISO string | null",
    "createdAt": "ISO string",
    "balance": number  // wallet.balanceUsd
  }
]
```

---

### GET /admin/transactions

**Success Response (200):** Array of transaction objects with user name/email joined:
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "type": "string",
    "coinId": "string | null",
    "symbol": "string | null",
    "amount": number,
    "price": number | null,
    "total": number,
    "status": "string",
    "toDest": "string | null",
    "userName": "string",
    "userEmail": "string",
    "createdAt": number  // epoch ms
  }
]
```

---

### POST /admin/withdrawals/:id/approve

---

## 17. AI Assistant (`/ai`)

### POST /ai/chat

**Auth:** Optional (`optionalAuth`)  
**Middleware:** `optionalAuth`, `validate(chatSchema)`  
**Body (Zod):**
```json
{
  "messages": [
    { "role": "user | assistant", "content": "string" }
  ],  // min 1 message
  "context": "string (optional)"
}
```

**Key Details:**
- Uses Groq SDK with model fallback chain
- System prompt: short answers, no financial advice, disclaimer on investment topics
- Authenticated users: chat history saved to `ai_chats` table
- `POST /ai/chat/stream` returns SSE stream

**Success Response (200):** `{ reply: "string" }`

---

### POST /ai/chat/stream

**Auth:** Optional  
**Key Details:** SSE stream of chat response

---

### POST /ai/risk

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(riskSchema)`  
**Body (Zod):**
```json
{
  "coinId": "string (min 1)",
  "coinName": "string (min 1)",
  "price": number (optional),
  "change24h": number (optional),
  "marketCap": number (optional)
}
```

**Key Details:** Returns JSON: `{ level: "low"|"medium"|"high", factors: [string], recommendation: string }`

**Success Response (200):** `{ level: string, factors: [string], recommendation: string }`

---

### POST /ai/suggest

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(suggestSchema)`  
**Body (Zod):**
```json
{
  "holdings": [
    { "coinId": "string", "symbol": "string", "amount": number, "avgPrice": number, "currentPrice": number }
  ],
  "walletBalance": number

---

## 18. Referrals (`/referrals`)

### GET /referrals/stats

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Key Details:** Returns user's referral stats including code, referred friends, earnings

**Success Response (200):**
```json
{
  "referralCode": "string (e.g. NOVA-1234)",
  "totalReferred": number,
  "totalEarned": number,
  "pendingRewards": number,
  "friends": [
    {
      "id": "uuid",
      "name": "string",

---

> **Note on discrepancies discovered during codebase audit** (for interview prep / future hardening):
> 1. Routes are mounted **without `/api/` prefix** (e.g., `/auth`, `/wallet`, `/orders`) despite `README.md` referencing `/api/` endpoints.
> 2. `two_factor_secret` / `two_factor_enabled` columns exist but TOTP authenticator-app logic was not found; email OTP is used for 2FA instead.
> 3. Razorpay has **no server-side webhook route**; verification is client-side only (`POST /razorpay/verify`).
> 4. `.env.example` is **absent at project root** (referenced in README setup); `server/.env.example` and `client/.env.example` may exist separately.
> 5. **No backend automated tests** exist (only frontend `vitest` configured).
> 6. CORS defaults to `*` if `CORS_ORIGIN` is not set.

      "email": "string (masked: first 2 chars + *** + rest)",
      "status": "claimed | pending",
      "reward": number,
      "claimed": boolean,
      "joinedAt": "ISO string"
    }
  ]
}
```

---

### POST /referrals/claim

**Auth:** Required (`requireAuth`)  
**Key Details:** Claims all unclaimed, completed referral rewards; credits wallet atomically; records deposit transaction

**Success Response (200):**
```json
{
  "message": "$XX.XX referral rewards claimed successfully!",
  "amountClaimed": number
}
```

**Key Details:**
- Finds all referrals where `referrerId = user`, `status = "completed"`, `claimed = false`
- Credits `wallet.balance_usd += totalReward`
- Marks all as `claimed = true`
- Inserts `transactions` record: type `deposit`, reason `referral_bonus`

}
```

**Key Details:** Returns portfolio suggestions as JSON array

**Success Response (200):** `{ suggestions: [...] }`

---

### GET /ai/history

**Auth:** Required (`requireAuth`)  
**Success Response (200):** Array of `ai_chats` ordered by createdAt desc, limited to 50

---

### POST /ai/replay-review

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(replayReviewSchema)`  
**Body (Zod):** Replay review data with coinId, symbol, difficulty, userReturn, buyAndHoldReturn, totalTrades, winRate, maxDrawdown, averageHoldingTime, trades (optional), review (optional)

**Key Details:** Computes deterministic grade (A+ to F):
```
score = (winRate × 0.35) + (beatBuyAndHold ? 20 : 0) + (max(0, 100 - maxDrawdown × 3) × 0.45)
```
- beat = userReturn > buyAndHoldReturn
- AI critique generated via Groq

**Success Response (200):** `{ aiGrade: string, critique: string, promptVersion: string }`

---

### POST /ai/explain-behavior

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(explainSchema)`  
**Body (Zod):** `scoreData`, `grade`, `personality`, `mistakes`, `mostExpensiveHabit`, `patterns`, `predictions`, `question` (optional)

**Key Details:** Sends deterministic payload to Groq LLM for plain-English explanation; LLM MUST NOT calculate scores or assign grades

**Success Response (200):** `{ explanation: "string" }`

---

### POST /ai/journal-analysis

**Auth:** Required (`requireAuth`)  
**Key Details:** Analyzes user's journal entries and transactions; computes FOMO/panic/discipline scores deterministically; saves to `behaviorAnalysis` table

**Success Response (200):** `{ ...analysisRecord, advice: [string] }`

---

### GET /ai/journal-analysis/history

**Auth:** Required (`requireAuth`)  
**Success Response (200):** Array of `behaviorAnalysis` records ordered by createdAt desc, limited to 20

---

### POST /ai/portfolio-health

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(portfolioHealthSchema)`  
**Body (Zod):** `{ holdings: [{ coinId, symbol, name, amount, avgPrice, currentPrice }], walletBalance: number }`

**Key Details:** Computes deterministic metrics: HHI diversification, stablecoin ratio, blue-chip ratio, concentration risk; overall score = weighted average (diversification 30%, stability 25%, quality 20%, concentration 25%); AI explains results via Groq (does not calculate)

**Success Response (200):** Full metrics object with categories, scores, reasons, recommendations, and `metrics: { hhi, stableRatio, bluechipRatio, concentrationRisk, totalValue, largestAsset }`

**Errors:**
- `400` — Portfolio has no value to analyze

---

### GET /ai/portfolio-health/history

**Auth:** Required (`requireAuth`)  
**Success Response (200):** Array of `portfolioHealthHistory` records with categories


**Success Response (200):** `{ message: "Withdrawal approved" }`  
**Key Details:** Sets `withdraw` transaction `status = "completed"`

---

### POST /admin/withdrawals/:id/reject

**Success Response (200):** `{ message: "Withdrawal rejected and refunded" }`  
**Key Details:** Sets `status = "failed"` and atomically refunds the user's wallet

---

### DELETE /admin/users/:id

**Success Response (200):** `{ message: "User deleted" }`  
**Key Details:** Cannot delete self or other admin accounts

---

### POST /admin/users/:id/block

**Body:** `{ reason: string }` (required, non-empty)  
**Success Response (200):**
```json
{
  "message": "Account for ${email} has been suspended and notification email dispatched.",
  "user": {
    "id": "uuid",
    "isBlocked": true,
    "blockReason": "string",
    "blockedAt": "ISO string"
  }
}
```

**Key Details:**
- Cancels open limit/stop orders for the user
- Dispatches suspension email via `sendAccountBlockedEmail`
- Creates security notification
- Cannot block self or other admin accounts

---

### POST /admin/users/:id/unblock

**Success Response (200):** `{ message: "Account for ${email} has been re-activated.", user: { id, isBlocked: false, blockReason: null, blockedAt: null } }`

**Key Details:** Dispatches reactivation email via `sendAccountUnblockedEmail`

---

### GET /admin/kyc/pending

**Success Response (200):** Array of pending KYC applications with user details and document info

---

### POST /admin/kyc/:userId/approve

**Body:** (no fields required)  
**Success Response (200):** `{ message: "KYC approved. User upgraded to Tier 2." }`  
**Key Details:** Sets `kycStatus = "verified"`, `kycLevel = 2`, `kycReviewedAt = now()`; notifies user

---

### POST /admin/kyc/:userId/reject

**Body:** `{ reason: string }`  
**Success Response (200):** `{ message: "KYC rejected." }`  
**Key Details:** Sets `kycStatus = "rejected"`, `kycReviewedAt = now()`; notifies user with rejection reason

---

### GET /admin/kyc/verified

**Success Response (200):** Array of all verified KYC users with balances

---

### GET /admin/users/:id/detail — Full User Profile

**Success Response (200):** Comprehensive user detail object including:
- Profile (id, name, email, role, KYC status/level, balances, referral info)
- Recent transactions (last 30)
- Holdings (coinId, symbol, name, amount, avgPrice)
- Referrer info (who referred them)
- Users they referred
- Open orders

---

### GET /admin/referrals/analytics — Referral Program Analytics

**Success Response (200):** Object with:
- `summary`: totalReferrals, claimedRewards, unclaimedRewards, totalDistributed, totalPending, welcomeBonusCount, welcomeBonusTotal, referredUsers, totalUsers, conversionRate
- `topReferrers`: array of top 20 referrers with referral counts and earnings
- `referralsByDay`: array of `{ day: string, count: number }` (last 30 days)

**Auth:** Required + Zod validation (`requireAuth`, `validate(createSchema)`)  
**Body (Zod):**
```json
{
  "coinId": "string (min 1)",
  "symbol": "string (min 1)",
  "direction": "above | below",
  "price": number (positive)
}
```

**Success Response (201):** Created alert object returned

---

### DELETE /alerts/:id

**Auth:** Required (`requireAuth`)  
**Params:** `{ id: uuid }`  
**Success Response (200):** `{ message: "Alert deleted" }`

**Key Details:** Removes alert only if owned by the authenticated user

---

### PATCH /alerts/:id/toggle

**Auth:** Required (`requireAuth`)  
**Params:** `{ id: uuid }`  
**Key Details:** Toggles `active` status of the alert

**Note:** This endpoint is referenced in the code but I didn't see the implementation; the cron job (`startCronJobs`) handles marking alerts inactive when triggered.

**Params:** `{ coinId: string }`  
**Success Response (201):** `{ message: "Added to watchlist" }`  
**Key Details:** Idempotent — returns "Already in watchlist" if coin already tracked

**Errors:**
- `500` — Internal server error

---

### DELETE /watchlist/:coinId

**Auth:** Required (`requireAuth`)  
**Params:** `{ coinId: string }`  
**Success Response (200):** `{ message: "Removed from watchlist" }`

      "read": boolean,
      "link": "string | null",
      "createdAt": number  // epoch ms
    }
  ],
  "unreadCount": number
}
```

---

### PATCH /notifications/:id/read

**Auth:** Required (`requireAuth`)  
**Params:** `{ id: uuid }`  
**Success Response (200):** `{ success: true }`

---

### POST /notifications/read-all

**Auth:** Required (`requireAuth`)  
**Success Response (200):** `{ success: true }`

---

### DELETE /notifications/:id

**Auth:** Required (`requireAuth`)  
**Params:** `{ id: uuid }`  
**Success Response (200):** `{ success: true }`

---

### DELETE /notifications

**Auth:** Required (`requireAuth`)  
**Key Details:** Clears all notifications for the user  
**Success Response (200):** `{ success: true }`

    "sells": number,
    "winRate": number (0-100),
    "avgHoldingPeriodHours": number,
    "mostTradedAsset": "string | null",
    "bestAssetByWinRate": "string | null",
    "worstAssetByWinRate": "string | null",
    "winRateByReason": [{ "reason": "string", "trades": number, "wins": number, "winRate": number }],
    "winRateByConfidence": [{ "bucket": "string", "min": number, "max": number, "trades": number, "wins": number, "winRate": number }],
    "hourlyActivity": [{ "hour": number (0-23), "trades": number }],
    "avgTradeSize": number,
    "largestGain": number,
    "largestLoss": number,
    "preferredHour": number | null
  },
  "calibration": {
    "accuracyScore": number (0-100),
    "overconfidenceIndex": number,
    "underconfidenceIndex": number,
    "buckets": [{ "bucket": "string", "min": number, "max": number, "trades": number, "avgConfidence": number, "actualWinRate": number, "expectedWinRate": number, "delta": number }],
    "formula": "string",
    "insight": "string"
  },
  "predictions": {
    "predictions": [
      { "label": "string (e.g. 'Probability of FOMO')", "probability": number (0-100), "reasoning": "string" }
    ]
  },
  "tradeCount": number
}
```

---

### POST /behavior/guardian

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Body:** `{ type, coinId, amount, price, confidence }` (all required)  
**Key Details:** Runs `validateTrade()` against user's historical transactions

**Success Response (200):**
```json
{
  "passed": boolean,
  "isSafe": boolean,
  "riskScore": number (0-100),
  "warnings": ["string"],
  "warning": {
    "matchedPatterns": ["string"],
    "historicalWinRate": number,
    "historicalLoss": number,
    "averageLoss": number,
    "recommendation": "string"
  }
}
```

**Errors:**
- `400` — Missing required parameters

    "action": "buy | sell",
    "price": number,
    "quantity": number,
    "cashBalance": number,
    "portfolioValue": number
  }
]
```

---

### POST /replay/save

**Auth:** Required + Zod validation (`requireAuth`, `validate(saveReplaySchema)`)  
**Body (Zod):** Full replay save payload including:
```json
{
  "coinId": "string",
  "symbol": "string",
  "difficulty": "beginner | intermediate | advanced",
  "startCapital": number (positive),
  "finalBalance": number,
  "userReturn": number,
  "buyAndHoldReturn": number,
  "totalTrades": number (int, min 0),
  "winRate": number (0-100),
  "maxDrawdown": number,
  "averageHoldingTime": number (min 0),
  "replayDuration": number (int, min 0),
  "trades": [
    {
      "timestamp": number (int),
      "action": "buy | sell",
      "price": number (positive),
      "quantity": number (positive),
      "cashBalance": number,
      "portfolioValue": number
    }
  ],
  "review": {
    "critique": "string",
    "aiGrade": "string",
    "promptVersion": "string (default 'v1')"
  } (optional)
}
```

**Key Details:**
- Inserts into `trading_replays` and `replay_transactions` tables
- Optionally inserts `replay_reviews`
- Returns `{ replay, review }`

**Errors:**
- `500` — Internal server error


---

### POST /journal

**Auth:** Required + Zod validation (`requireAuth`, `validate(saveJournalSchema)`)  
**Body (Zod):**
```json
{
  "transactionId": "uuid (optional)",
  "notes": "string (1-2000 chars)"
}
```

**Key Details:**
- If `transactionId` provided: verifies it belongs to user, upserts journal entry for that transaction
- If `transactionId` omitted: creates new journal entry
- Returns the created/updated journal object

**Errors:**
- `404` — Transaction not found
- `500` — Internal server error

---

### DELETE /journal/:id

**Auth:** Required (`requireAuth`)  
**Params:** `{ id: uuid }`  
**Success Response (200):** `{ message: "Journal entry deleted" }`

**Key Details:**
- Removes entry only if owned by the authenticated user
- Returns 404 if not found or not owned by user

  }
}
```

---

### POST /kyc/submit

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Body:**
```json
{
  "fullName": "string",
  "dob": "string",
  "country": "string",
  "documentType": "string (passport | national_id | driving_license | pan)",
  "documentNumber": "string"
}
```

**Success Response (200):**
```json
{
  "message": "KYC submitted successfully. Your application is now under review.",
  "status": "pending"
}
```

**Errors:**
- `400` — All fields required / Invalid document type / Already verified/pending

}
```

**Key Details:**
- Validates pin_setup OTP from DB
- Hashes PIN with bcrypt (work factor 12)
- Stores in `users.transaction_pin`, resets `transactionPinAttempts = "0"`, clears `pinLockedUntil`
- Returns `{ message: "Transaction PIN set successfully" }`

**Errors:**
- `400` — Invalid or expired OTP
- `500` — Internal server error

---

### POST /user/pin/change

**Auth:** Required + OTP (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(changePinSchema)`  
**Body (Zod):**
```json
{
  "oldPin": "string (length 6, numeric only)",
  "newPin": "string (length 6, numeric only)",
  "otp": "string (length 6)"
}
```

**Key Details:**
- Validates old PIN via bcrypt compare
- Validates pin_reset OTP from DB
- Hashes new PIN with bcrypt
- Updates `users.transaction_pin`, resets attempt/lock counters

---

### POST /user/pin/forgot

**Auth:** Required + OTP (`requireAuth`)  
**Middleware:** `requireAuth`, `validate(forgotPinSchema)`  
**Body (Zod):**
```json
{
  "newPin": "string (length 6, numeric only)",
  "otp": "string (length 6)"
}
```

**Key Details:**
- Validates pin_reset OTP from DB
- Hashes new PIN with bcrypt
- Updates `users.transaction_pin`, resets attempt/lock counters
- Returns `{ message: "Transaction PIN reset successfully" }`

---

### POST /user/settings

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Body:** `{ name?: string, currencyPreference?: "USD" | "INR", twoFactorEnabled?: boolean }`  
**Success Response (200):** `{ message: "Settings updated" }`

**Key Details:**
- Updates `users.name`, `users.currency_preference`, `users.two_factor_enabled`
- Admin email is static; cannot be changed via this endpoint

---

### POST /user/password

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Body (Zod):** `{ password: string (min 6, max 128) }`  
**Key Details:**
- Hashes password with bcrypt (work factor 12)
- Updates `users.passwordHash`
- Admins cannot change password via this endpoint (returns 403)

**Errors:**
- `403` — Admin password is managed by system config
- `500` — Internal server error

---

### POST /trades/sell

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin`, `validate(sellSchema)`  
**Body (Zod):**
```json
{
  "coinId": "string (min 1)",
  "amount": number (positive),
  "price": number (positive),
  "reason": "string (optional)",
  "confidence": "number (0-100, optional)"
}
```

**Key Details:**
- Checks `holdings.amount >= amount` for the coinId
- Credits `usd = amount × price` to wallet
- Updates holdings (reduces amount or deletes if fully sold)
- Inserts `transactions` record with `type = "sell"`, `status = "completed"`
- Sends trade notification
- Returns `{ message, balanceUsd: number }`

**Errors:**
- `400` — Insufficient holdings
- `401` / `403` — Auth/PIN errors
- `500` — Internal server error

---

### GET /trades — Transaction History

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):** Array of transaction objects with fields: id, type, coinId, symbol, amount, price, total, status, createdAt (epoch ms)

---

### GET /trades/portfolio

**Auth:** Required (`requireAuth`)  
**Success Response (200):** Array of holdings: `{ id, userId, coinId, symbol, name, image, amount, avgPrice }`

---

### GET /trades/pnl-summary

**Auth:** Required (`requireAuth`)  
**Success Response (200):**
```json
{
  "totalCostBasis": number,
  "totalRealizedPnL": number,
  "winningTrades": number,
  "losingTrades": number,
  "winRate": number,  // percentage (0-100)
  "bestTrade": { "symbol": "string", "profit": number } | null,
  "worstTrade": { "symbol": "string", "profit": number } | null,
  "totalTrades": number
}
```

**Key Details:**
- Computes realized P&L using weighted average cost basis
- Tracks winning/losing trades and best/worst performers

- Note: No server-side webhook route; verification is client-side only (`POST /razorpay/verify`)

**Errors:**
- `400` — Invalid parameters / Missing PIN
- `401` — Missing/invalid JWT / Invalid PIN
- `500` — Razorpay API error

---

### POST /razorpay/verify

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth` (Zod schema: `verifySchema`)  
**Body (Zod):**
```json
{
  "razorpay_order_id": "string",
  "razorpay_payment_id": "string",
  "razorpay_signature": "string",
  "amountUsd": number (positive)
}
```

**Schema Validation:** `verifyRazorpaySignature(orderId, paymentId, signature)` from `payment.ts`

**Key Details:**
- Computes HMAC-SHA256: `hex(hmac_sha256(keySecret, orderId + "|" + paymentId))`
- If `config.razorpay.keySecret` is trimmed: accepts verification in demo/local mode (returns true if all 3 fields present)
- If secret configured and signature invalid: returns `400` "Invalid payment signature"
- On success: atomically updates wallet balance, marks transaction `completed`; idempotent on duplicate verification

**Success Response (200):**
```json
{
  "message": "Payment verified and wallet updated"
}
```

**Errors:**
- `400` — Invalid payment signature / Order not found / Transaction already completed
- `404` — Order not found
- `500` — Internal server error

**Note:** No server-side webhook for Razorpay; production should implement one for reliable async confirmation.

**Success Response (200):** `{ value, label, history: [{value, label, timestamp}] }`

---

### GET /coins/news

**Auth:** Public  
**Query:** `{ coin: string (optional), category: "bullish"|"bearish"|"neutral" (optional), limit: number (default 30) }`

**Success Response (200):** `{ news: [...], total: number, sentimentSummary: { bullish, bearish, neutral } }`

**Key Details:**
- Fetches crypto news with sentiment analysis from CoinTelegraph + Decrypt RSS feeds
- Falls back to `FALLBACK_NEWS` array if feeds unavailable

---

### GET /coins/search/:query

**Auth:** Public  
**Params:** `{ query: string }` — search term

**Success Response (200):** `{ coins: [...] }` — matches by name, symbol, or API symbol

---

### GET /coins/:id/ohlc

**Auth:** Public  
**Query:** `{ interval: "1"|"3"|"5"|"15"|"30"|"60"|"120"|"240"|"360"|"720"|"D"|"W"|"M" (default "D"), limit: number (default 200, max 1000) }`

**Success Response (200):** `{ ohlc: [{time, open, high, low, close, volume}], symbol, interval }`

**Key Details:**
- Primary: Bybit API
- Fallback: Binance API
- Intervals: 1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 12h, 1D, 1W, 1M

---

### GET /coins/:id/chart

**Auth:** Public  
**Query:** `{ days: number (1-365, default 7) }`

**Success Response (200):** `{ prices: [[timestamp, price], ...] }`

**Key Details:**
- Fetches historical price data
- Falls back to Binance if Bybit unavailable

---

### GET /coins/:id/history-range

**Auth:** Public  
**Query:** `{ from: number (timestamp ms), to: number (timestamp ms) }` — both required

**Success Response (200):** `{ prices: [[timestamp, price], ...] }`

**Key Details:**
- Fetches OHLCV data for a timestamp range
- Used by Trade Replay Simulator
- Falls back to Binance

---

### GET /coins/:id/depth

**Auth:** Public  
**Query:** `{ limit: number (default 20, max 50) }`

**Success Response (200):** `{ symbol, lastUpdateId, bids: [[price, amount], ...], asks: [[price, amount], ...] }`

**Key Details:**
- Primary: Binance depth API
- Fallback: Bybit orderbook API
- Returns 502 if both fail

---

### GET /coins/:id/trades

**Auth:** Public  
**Query:** `{ limit: number (default 30, max 60) }`

**Success Response (200):** `{ symbol, trades: [{id, price, amount, time, isBuyerMaker}] }`

**Key Details:**
- Primary: Binance trade history
- Fallback: Bybit recent trades API
- Returns 502 if both fail

---

### GET /coins/:id — Coin Detail (Catch-all Parameterized Route)

**Auth:** Public  
**Success Response (200):** Coin metadata with fields: id, symbol, name, web_slug, asset_platform_id, market_cap_rank, image (thumb/small/large), description, market_data (current_price usd, total_volume usd, market_cap usd, circulating_supply, max_supply, price_change percentages, ath, high_24h, low_24h, sparkline_7d)

**Key Details:**
- Parameterized route at the bottom of routes file
- Uses CoinPaprika API for metadata + ticker
- Paprika ID map resolves short IDs (e.g., "bitcoin" → "btc-bitcoin")
- Falls back to CoinPaprika errors → Binance OHLC fallback attempts

**Errors:**
- `500` — Coin detail fetch failed

- `status = "open"`: only open orders (default)

**Errors:**
- `500` — Failed to fetch orders

---

### POST /orders — Place New Order

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin`, `validate(createOrderSchema)`  
**Body (Zod):**
```json
{
  "coinId": "string (min 1)",
  "symbol": "string (min 1)",
  "type": "limit | stop_loss | take_profit",
  "side": "buy | sell",
  "targetPrice": number (positive),
  "amount": number (positive),
  "reason": "string (optional)",
  "confidence": "number (0-100, optional)"
}
```

**Note:** `pin` and `transactionPin` fields are optional in schema but the middleware `verifyTransactionPin` must pass first.

**Success Response (200):**
```json
{
  "message": "Limit Buy order placed successfully",
  "orderId": "uuid"
}
```

**Key Details:**
- For buy: checks `wallet.balanceUsd >= amount × targetPrice`, deducts total (collateral lock)
- For sell: checks `holdings.amount >= amount`, escrows crypto
- Inserts order with `status = "open"`
- Asynchronously triggers `checkAndExecuteOrders()` (10s polling loop)
- Returns `200` with `orderId`

**Errors:**
- `400` — Insufficient wallet balance / holdings; Zod validation errors
- `401` — Missing/invalid JWT
- `403` — Account blocked / PIN locked / Invalid PIN
- `500` — Internal server error

---

### DELETE /orders/:id — Cancel Open Order

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Params:** `{ id: uuid }`

**Success Response (200):**
```json
{
  "message": "Order cancelled and funds returned successfully"
}
```

**Key Details:**
- Verifies order belongs to user and `status = "open"`
- Marks `status = "cancelled"`, sets `cancelledAt`
- For buy orders: refunds locked USD to wallet
- For sell orders: refunds crypto to holdings
- All changes in single SQL transaction
- Cancels open orders on user block (admin route)

**Errors:**
- `400` — Order not found / Cannot cancel non-open order
- `401` — Missing/invalid JWT
- `403` — Account blocked

---

### POST /orders/check — Manual Order Execution Trigger

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Success Response (200):**
```json
{
  "filledCount": number  // number of orders filled this cycle
}
```

**Key Details:**
- Triggers `checkAndExecuteOrders()` immediately (useful for testing/demo)

### POST /wallet/deposit/confirm

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Body:** `{ sessionId: string }`  
**Success Response (200):**
```json
{
  "message": "Deposit confirmed",
  "balanceUsd": number  // updated balance
}
```

**Key Details:**
- Retrieves Stripe session, verifies `payment_status === "paid"`
- Atomically credits `wallets.balance_usd += amount_usd`
- Marks transaction `completed` (idempotent — skips if already processed)
- Sends deposit confirmation email

---

### POST /wallet/webhook — Stripe Webhook

**Auth:** None (raw body, `stripe-signature` header)  
**Middleware:** Raw body parsing, `payment.verifyWebhookEvent()`  
**Headers:** `stripe-signature`  
**Success Response (200):** `{ received: true }`

**Key Details:**
- Verifies Stripe webhook signature via SDK
- On `checkout.session.completed`: atomically credits wallet, marks transaction `completed`
- Idempotent — skips if `stripeSessionId` already `completed`

---

### POST /wallet/withdraw

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin`, `validate(withdrawSchema)`  
**Body (Zod):** `{ amount: number (positive), bank: string (min 1, max 255) }`  
**KYC Check:** Tier 1 (`kycLevel < 2`): $500/day limit enforced  
**Success Response (200):**
```json
{
  "message": "Withdrawal initiated",
  "balanceUsd": number  // updated balance
}
```

**Key Details:**
- Enforces KYC Tier 1 daily withdrawal limit ($500)
- Atomic: verifies sufficient balance, debits wallet, inserts `withdraw` tx with `status = "pending"`
- Admin can approve (`POST /admin/withdrawals/:id/approve`) or reject (`POST /admin/withdrawals/:id/reject` + refund)

**Errors:**
- `400` — Insufficient balance / Daily limit exceeded
- `403` — KYC limit exceeded
- `500` — Internal server error

---

### POST /wallet/transfer

**Auth:** Required + Transaction PIN (`requireAuth`, `verifyTransactionPin`)  
**Middleware:** `requireAuth`, `verifyTransactionPin`, `validate(transferSchema)`  
**Body (Zod):** `{ amount: number (positive), recipient: string (email) }`  
**Success Response (200):**
```json
{
  "message": "Sent $XX.XX to recipient@email.com",
  "balanceUsd": number  // sender's updated balance
}
```

**Key Details:**
- Recipient looked up by email → 404 if not found
- Self-transfer rejected → 400
- Atomic: debits sender wallet, credits recipient wallet (creates if missing)
- Inserts 2 transactions: sender `transfer`, recipient `deposit` (from referrer)
- Admin PIN (`123456`) bypasses bcrypt check for `config.adminId`

**Errors:**
- `400` — Insufficient balance / Self-transfer / Amount exceeds limit
- `404` — Recipient not found
- `500` — Internal server error

**Success Response (200):**
```json
{
  "status": "SUCCESS",
  "token": "JWT string",
  "user": {
    "id": "uuid",
    "name": "string",
    "email": "string",
    "role": "user",
    "emailVerified": boolean
  }
}
```

**2FA Flow Response (200):**
```json
{
  "status": "2FA_REQUIRED",
  "token": "temporary JWT (isTemp: true)",
  "message": "2FA code sent to your email."
}
```

**Admin Login:** `admin@gmail.com` / `Admin123@` → static admin token, role `admin`

**Errors:**
- `401` — Invalid email or password
- `403` — ACCOUNT_BLOCKED (with reason)
- `500` — Internal server error

---

### POST /auth/verify-otp

**Auth:** Public (rate limited: `authLimiter`)  
**Middleware:** `authLimiter`, `validate(verifyOtpSchema)`  
**Body (Zod):**
```json
{
  "email": "string (valid email)",
  "code": "string (exactly 6 chars)",
  "type": "email_verification | two_factor | pin_setup | pin_reset | password_reset"
}
```

**Success Response (200):**
```json
{
  "status": "SUCCESS",
  "token": "JWT string",
  "user": { "id": "uuid", "name": "...", "email": "...", "role": "...", "emailVerified": true, "twoFactorEnabled": false, "hasPin": boolean },
  "message": "Code verified successfully"
}
```

**Errors:**
- `404` — User not found
- `400` — Invalid or expired code
- `500` — Internal server error

---

### POST /auth/forgot

**Auth:** Public (rate limited: `emailOtpLimiter`)  
**Middleware:** `emailOtpLimiter`, `validate(forgotSchema)`  
**Body (Zod):**
```json
{
  "email": "string (valid email)"
}
```

**Success Response (200):**
```json
{
  "message": "If that email exists, a reset code has been sent."
}
```

**Note:** Always returns success to prevent email enumeration.

---

### POST /auth/reset

**Auth:** Public (rate limited: `authLimiter`)  
**Middleware:** `authLimiter`, `validate(resetSchema)`  
**Body (Zod):**
```json
{
  "email": "string (valid email)",
  "code": "string (exactly 6 chars)",
  "password": "string (6-128)"
}
```

**Success Response (200):**
```json
{
  "message": "Password updated successfully"
}
```

**Errors:**
- `400` — Invalid reset request / Invalid or expired code
- `500` — Internal server error

---

### GET /auth/me

**Auth:** Required (`requireAuth`)  
**Middleware:** `requireAuth`  
**Headers:** `Authorization: Bearer <JWT>` or `coinnova_session` cookie

**Success Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "name": "string",
    "email": "string",
    "role": "user | admin",
    "emailVerified": boolean,
    "twoFactorEnabled": boolean,
    "hasPin": boolean,
    "createdAt": "ISO string",
    "isBlocked": boolean,
    "blockReason": "string | null"
  }
}
```

**Errors:**
- `401` — Missing or invalid session
- `403` — ACCOUNT_BLOCKED
- `404` — User not found
- `500` — Internal server error

---

### POST /auth/resend-otp

**Auth:** Optional (`optionalAuth`)  
**Middleware:** `emailOtpLimiter`, `optionalAuth`  
**Body:**
```json
{
  "email": "string (optional)"
}
```

**Success Response (200):**
```json
{
  "message": "Verification code sent to your email"
}
```
or
```json
{
  "message": "Account is already verified",
  "alreadyVerified": true
}
```

---

### POST /auth/logout

**Auth:** Public  
**Middleware:** None

**Success Response (200):**
```json
{
  "message": "Signed out successfully"
}
```

**Clears:** `coinnova_session` cookie

---

### GET /auth/google

**Auth:** Public  
**Redirects** to Google OAuth consent screen. Requires `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` configured.

---

### GET /auth/google/callback

**Auth:** Public  
**Handles** Google OAuth callback, exchanges code for token, fetches Google profile, creates/updates user, issues JWT, redirects to frontend with token and user payload.