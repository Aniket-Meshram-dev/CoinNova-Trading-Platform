# CoinNova — Product Requirements Document (PRD)

> **Product:** CoinNova — Institutional-Grade Cryptocurrency Trading Terminal & AI Behavioral Intelligence Ecosystem  
> **Version:** 1.0.0  
> **Status:** Production (Implemented)  
> **Author:** Aniket Meshram (Aniket-Meshram-dev)  
> **License:** MIT  
> **Source of Truth:** This PRD documents only features verified in the source code. Anything labeled `[Roadmap / Not Yet Implemented]` is aspirational and not present in the repository.

---

## 1. Problem Statement & Product Vision

### Why CoinNova Exists

Retail cryptocurrency traders consistently suffer from the same fatal pitfalls:

1. **Emotional Decision-Making**: Over 85% of retail losses stem from impulsive FOMO buying at market tops, panic selling into flash crashes, and revenge trading following a losing streak.
2. **Fragmented Tooling**: Traders are forced to juggle disparate apps — TradingView for charting, an exchange for execution, an Excel spreadsheet for journaling, and external apps for alerts.
3. **Lack of Objective Feedback**: Traditional brokers profit off trader churn and offer zero diagnostics to help traders understand *why* they fail.

### Product Vision

CoinNova unifies institutional order execution with a proprietary **Behavioral Intelligence Suite ("Trading DNA")**. Beyond matching orders with sub-second latency, CoinNova acts as an intelligent algorithmic coach:

- **Smart Trade Guardian** intercepts impulsive trades before execution
- **MistakeDetector** identifies behavioral biases (FOMO, panic selling, bag holding, revenge trading)
- **ConfidenceCalibrator** measures alignment between subjective confidence and realized win rate
- **Trade Replay Simulator** lets traders step backward through time, candle-by-candle

The platform provides a **paper trading (demo) mode** with $100,000 virtual USD, real Binance market feeds, multi-currency ledger (USD/INR), dual fiat gateways (Stripe & Razorpay), P2P crypto transfers with 6-digit PIN vaulting, and an executive Admin Portal.

---

## 2. Target Personas

| Persona | Description | Primary Needs | Access Mode |
|---------|-------------|---------------|-------------|
| **Retail / Paper Trader** | New or cautious trader wanting risk-free practice | $100k demo wallet, real market data, limit/stop-loss orders, trade replay | Demo mode (auto-authenticated, $100,000 paper balance) |
| **Disciplined / Active Trader** | Regular trader executing live orders, managing wallet, tracking behavior | JWT-authenticated live trading, USD/INR wallet, Stripe/Razorpay deposits, P2P transfers, journal, alerts, KYC | Live mode (email/password + optional 2FA) |
| **Platform Administrator** | Platform ops overseeing users, KYC, withdrawals, and moderation | User directory, KYC approval/reject queue, account block/unblock, withdrawal approve/reject, platform telemetry, referral analytics | Admin email-gated (`admin@gmail.com`) |

---

## 3. Project Scope

### In-Scope (Implemented — Verified in Source Code)

| Domain | Features | Source Files |
|--------|----------|--------------|
| **Auth & KYC** | Register, login, email OTP verification, forgot/reset password, Google OAuth, 2FA (email OTP), transaction PIN setup/change/reset, email change, KYC submit/status (Tier 1 $500/day / Tier 2 unlimited), admin KYC approve/reject | `server/src/routes/auth.ts`, `server/src/routes/user.ts`, `server/src/routes/kyc.ts`, `server/src/middleware/auth.ts`, `server/src/middleware/pin.ts`, `server/src/services/email.ts` |
| **Market & Live Terminal** | Coin markets (CoinPaprika), trending, global stats, fear & greed, news with sentiment, search, OHLCV candles (Bybit + Binance fallback), chart, history-range (replay), order book depth, recent trades | `server/src/routes/coins.ts`, `client/src/lib/coingecko.ts`, `client/src/lib/binance.ts` |
| **Order Matching Engine** | Limit buy/sell, stop-loss, take-profit; collateral lock on placement; atomic execution on price trigger; cancellation + collateral refund; 10s polling loop; Binance → CoinGecko price fallback | `server/src/routes/orders.ts`, `server/src/services/orderEngine.ts` |
| **Market Trading (Instant)** | Market buy/sell executions, holdings management, P&L summary, transaction history | `server/src/routes/trades.ts` |
| **Multi-Currency Wallet & P2P** | Wallet balance (USD canonical, NUMERIC(18,8)), Stripe deposit (Checkout + webhook), Razorpay deposit (order + client verify), withdraw (KYC-gated $500/day Tier 1), P2P transfer (6-digit PIN vault, atomic ledger) | `server/src/routes/wallet.ts`, `server/src/routes/razorpay.ts`, `server/src/services/payment.ts` |
| **AI Trading DNA & Replay** | Behavior scan (MistakeDetector, PatternRecognizer, ConfidenceCalibrator, PersonalityProfiler, ScoreEngine, SmartTradeGuardian, PredictionEngine, ReplayEngine), trade replay save/history/critique, AI chat, portfolio health, journal analysis | `server/src/routes/behavior.ts`, `server/src/routes/replay.ts`, `server/src/routes/ai.ts`, `server/src/services/behavior/*` |
| **Trade Journal** | Create/read/delete journal entries linked to transactions, sentiment tagging | `server/src/routes/journal.ts` |
| **Price Alerts** | Create/list/delete alerts (above/below), 1-minute cron poller via Binance REST, email notification on trigger | `server/src/routes/alerts.ts`, `server/src/services/cron.ts` |
| **Watchlist** | Add/remove coins from user watchlist | `server/src/routes/watchlist.ts` |
| **Notifications** | In-app notification list, mark read/delete/clear all | `server/src/routes/notifications.ts` |
| **Admin Portal** | Platform stats, user directory, transaction list, withdrawal approve/reject, user block/unblock, user detail, KYC pending/verified, referral analytics | `server/src/routes/admin.ts` |
| **Referrals** | Referral code generation, referral stats, claim rewards | `server/src/routes/referrals.ts` |
| **Frontend** | React 18 + Vite, Zustand stores (demo/auth/currency), TanStack Query, Binance WebSocket ticker, React Router v7, Radix UI, Tailwind, Recharts | `client/src/` |

### Out-of-Scope / Future Roadmap `[Roadmap / Not Yet Implemented]`

The following features are mentioned in `README.md` roadmap or feature tables but **not verified as implemented** in the source code:

- **TOTP 2FA via authenticator app** — `two_factor_secret` and `two_factor_enabled` columns exist in `users` table, and README mentions "TOTP 2-Factor Authentication," but the actual TOTP generation/verification logic was not found in audited routes. Email-based OTP is used for 2FA instead.
- **CSV / PDF transaction export** — Referenced in README (`exportUtils.ts` listed in directory structure) but no export route or controller found in server routes.
- **Withdrawal to external bank/crypto address** — Withdrawal endpoint records a `withdraw` transaction with a `bank` destination string but does not integrate with any external payout rail.
- **WebSocket order book / live trades feed** — Frontend `binance.ts` implements price ticker WebSocket only; order book depth and recent trades are fetched via REST polling, not WebSocket streams.
- **CoinGecko as primary market feed** — Code uses CoinPaprika as primary market data source with Bybit/Binance for charts and depth; CoinGecko appears only as a fallback in `orderEngine.ts`.
- **Stripe webhook route** — Only Razorpay has a dedicated route file (`/razorpay`); Stripe webhook is handled at `/wallet/webhook` (`stripe-signature` header). There is no separate `/stripe/webhook` route.
- **Automated backend tests** — No `*.test.ts` / `*.spec.ts` files found in `server/`. Only frontend `vitest` is configured.
- **`.env.example` at project root** — Referenced in README setup (`cp .env.example .env`) but does not exist at root. `server/.env.example` and `client/.env.example` may exist separately.
- **Demo account auto-login** — README references demo credentials but `login` route has a comment "(Demo account logic removed as requested)."

---

## 4. Core Features & User Stories

Each user story follows the format: **As a <role>, I want <feature>, so that <value>.** Acceptance criteria are grounded in actual code behavior.

### 4.1 Auth & KYC

#### Story 1.1 — User Registration

> **As a** new retail trader, **I want** to register with name, email, and password, **so that** I can create a live trading account.

**Acceptance Criteria:**
- `POST /auth/register` validates body with Zod schema: `name` (1–255 chars), `email` (valid email), `password` (6–128 chars), optional `referralCode` (max 20 chars)
- Duplicate email returns `409` "Email already registered"
- Password is hashed with bcrypt (work factor 12)
- A wallet is created with balance `0` (or `$10` welcome bonus if referred)
- A 6-digit email verification OTP is generated (5-minute expiry) and sent via Brevo/SMTP
- Response returns `201` with JWT token, user object, and `status: "VERIFICATION_REQUIRED"`
- Rate limited: max 6 verification requests per 10 minutes per IP (`emailOtpLimiter`)

#### Story 1.2 — Email OTP Verification

> **As a** registered user, **I want** to verify my email with a 6-digit OTP, **so that** my account is activated and I can access full features.

**Acceptance Criteria:**
- `POST /auth/verify-otp` accepts `email`, `code` (exactly 6 chars), and `type` (enum: `email_verification`, `two_factor`, `pin_setup`, `pin_reset`, `password_reset`)
- Invalid or expired code returns `400` "Invalid or expired code"
- On `email_verification` type, sets `emailVerified = true` on the user record
- Issues a fresh JWT and sets the `coinnova_session` HTTP-only cookie
- Returns `200` with `status: "SUCCESS"`, token, and full user profile

#### Story 1.3 — Login (with optional 2FA)

> **As a** registered user, **I want** to log in with email and password, **so that** I can access my live portfolio and trading terminal.

**Acceptance Criteria:**
- `POST /auth/login` validates `email` and `password`
- Hardcoded admin account (`admin@gmail.com` / `Admin123@`) is authenticated statically and issued a JWT with role `admin`
- Password compared with bcrypt; invalid credentials return `401`
- Blocked accounts return `403` `ACCOUNT_BLOCKED` with reason
- If `twoFactorEnabled` is true, a 6-digit 2FA OTP is emailed, a temporary JWT (`isTemp: true`) is issued, and response returns `status: "2FA_REQUIRED"`
- Otherwise, full JWT issued and `coinnova_session` cookie set; response returns `status: "SUCCESS"`
- Rate limited: max 20 attempts per 15 minutes (`authLimiter`)

#### Story 1.4 — Transaction PIN Setup

> **As a** live trader, **I want** to set a 6-digit Transaction PIN, **so that** high-risk actions (withdrawals, P2P transfers) are protected by a second factor.

**Acceptance Criteria:**
- `POST /user/pin/request-otp` (action: `setup`) sends a `pin_setup` OTP to email (5-minute expiry), rate limited to 5 requests per 10 minutes
- `POST /user/pin/set` validates `pin` (exactly 6 digits) and `otp` (exactly 6 chars)
- PIN is hashed with bcrypt (work factor 12) and stored in `users.transaction_pin`
- `transactionPinAttempts` reset to `"0"`, `pinLockedUntil` set to `null`
- Returns `200` "Transaction PIN set successfully"
- Admin PIN (static `123456`) bypasses bcrypt check for `config.adminId`

#### Story 1.5 — KYC Submission & Tier Upgrade

> **As a** trader, **I want** to submit KYC documents, **so that** I can upgrade from Tier 1 ($500/day withdrawal) to Tier 2 (unlimited withdrawals).

**Acceptance Criteria:**
- `POST /kyc/submit` accepts `fullName`, `dob`, `country`, `documentType` (passport/national_id/driving_license/pan), `documentNumber`
- Invalid document type returns `400`
- Already verified or pending returns `400`
- Sets `kycStatus = "pending"`, `kycSubmittedAt = now()`, creates a security notification
- Admin reviews via `POST /admin/kyc/:userId/approve` (sets `kycStatus = "verified"`, `kycLevel = 2`) or `POST /admin/kyc/:userId/reject` (sets `kycStatus = "rejected"`)
- `GET /kyc/status` returns limits: Tier 1 = `$500/day`, Tier 2 = `Infinity` (unlimited)

### 4.2 Market & Live Terminal

#### Story 2.1 — Browse Cryptocurrency Markets

> **As a** trader, **I want** to view real-time cryptocurrency prices and 24h movements, **so that** I can identify trading opportunities.

**Acceptance Criteria:**
- `GET /coins/markets` returns paginated coin list (default 50, max 250 per page) sourced from CoinPaprika
- Supports `?ids=` filter and `?page=` / `?per_page=` pagination
- Falls back to hardcoded top-10 coins if CoinPaprika is unreachable
- Each coin includes: id, symbol, name, image, current_price, market_cap, rank, volume, 24h/7d price change, sparkline
- Public endpoint (no authentication required)

#### Story 2.2 — View Candlestick Chart & Order Book

> **As a** trader, **I want** to view OHLCV candlestick data and order book depth for a coin, **so that** I can perform technical analysis.

**Acceptance Criteria:**
- `GET /coins/:id/ohlc` returns OHLC candles from Bybit (intervals 1m–1M) with Binance fallback
- `GET /coins/:id/chart` returns historical price points (Binance/Bybit)
- `GET /coins/:id/depth` returns bids/asks from Binance with Bybit fallback
- `GET /coins/:id/trades` returns recent public trades from Binance with Bybit fallback
- `GET /coins/:id/history-range` supports `from`/`to` timestamps for trade replay mode

### 4.3 Order Matching Engine

#### Story 3.1 — Place a Limit Order

> **As a** trader, **I want** to place a Limit Buy or Sell order at a target price, **so that** I can execute automatically when the market reaches my price.

**Acceptance Criteria:**
- `POST /orders` requires JWT auth + 6-digit Transaction PIN (`verifyTransactionPin` middleware)
- Zod schema: `coinId`, `symbol`, `type` (limit/stop_loss/take_profit), `side` (buy/sell), `targetPrice` (>0), `amount` (>0), optional `reason`, `confidence` (0–100)
- For buy orders: verifies `wallet.balanceUsd >= amount × targetPrice`, deducts total from wallet (collateral lock) within a SQL transaction
- For sell orders: verifies `holdings.amount >= amount`, deducts from holdings (escrow) within a SQL transaction
- Inserts order record with `status = "open"`
- Returns `200` with `orderId`
- Triggers `checkAndExecuteOrders()` asynchronously in case immediately fillable
- Insufficient balance returns `400` with detailed error message

#### Story 3.2 — Order Auto-Execution on Price Trigger

> **As a** trader, **I want** my open orders to auto-execute when the live price hits my target, **so that** I don't need to monitor constantly.

**Acceptance Criteria:**
- Background engine (`startOrderEngine`) polls every 10 seconds via `checkAndExecuteOrders()`
- Price fetched from in-memory cache (10s TTL), then Binance REST, then CoinGecko fallback
- Execution logic:
  - **Limit Buy**: fills when `currentPrice <= targetPrice`
  - **Limit Sell**: fills when `currentPrice >= targetPrice`
  - **Stop-Loss (sell)**: fills when `currentPrice <= targetPrice`
  - **Take-Profit (sell)**: fills when `currentPrice >= targetPrice`
- Atomic execution within `db.transaction()`: verifies order still open, marks `status = "filled"`, records `filledPrice` and `filledAt`, credits wallet/holdings, inserts `transactions` record, sends notification
- Buy orders refund any price-improvement surplus (locked total minus actual cost) to wallet
- Returns count of filled orders

### 4.4 Multi-Currency Wallet & P2P Transfer

#### Story 4.1 — View Wallet Balance

> **As a** trader, **I want** to view my wallet USD balance, **so that** I know my available trading capital.

**Acceptance Criteria:**
- `GET /wallet` requires JWT auth
- Returns `balanceUsd` (converted from NUMERIC(18,8) to number)
- Returns `404` if wallet not found

#### Story 4.2 — Deposit Fiat via Stripe

> **As a** trader, **I want** to deposit USD via Stripe Checkout, **so that** I can fund my live trading wallet.

**Acceptance Criteria:**
- `POST /wallet/deposit` requires JWT auth + Transaction PIN + Zod validation (`amount` positive, max 1,000,000)
- Creates Stripe Checkout session with `payment_method_types: ["card"]`, `mode: "payment"`, `currency: "usd"`, metadata `userId`
- Inserts a `transactions` record with `type = "deposit"`, `status = "pending"`, `stripeSessionId`
- Returns `url` (Checkout redirect) and `sessionId`
- Webhook `POST /wallet/webhook` verifies `stripe-signature` header via Stripe SDK; on `checkout.session.completed`, atomically credits wallet and marks transaction `completed` (idempotent — skips if already completed)
- Manual confirm endpoint `POST /wallet/deposit/confirm` for dev/test

#### Story 4.3 — Deposit Fiat via Razorpay (INR)

> **As a** trader in India, **I want** to deposit via Razorpay (UPI/Netbanking/cards), **so that** I can fund my wallet in INR.

**Acceptance Criteria:**
- `POST /razorpay/order` requires JWT auth + Transaction PIN
- Accepts `amount` (INR) and `rate` (USD conversion); creates Razorpay order (amount in paise, currency INR)
- Returns `orderId`, Razorpay `keyId`, `amount` (paise), `currency: "INR"`
- Inserts pending `transactions` record with `stripeSessionId = result.orderId` (reuses column for Razorpay order ID)
- `POST /razorpay/verify` requires JWT + verifies Razorpay HMAC-SHA256 signature (`order_id|payment_id`); if secret not configured, accepts in demo/local mode

#### Story 4.4 — Withdraw Funds (KYC-Gated)

> **As a** trader, **I want** to withdraw USD to my bank account, **so that** I can realize profits.

**Acceptance Criteria:**
- `POST /wallet/withdraw` requires JWT auth + Transaction PIN + Zod validation (`amount` positive, `bank` string)
- KYC Tier 1 (`kycLevel < 2`): enforces $500/day withdrawal limit by summing `withdraw` transactions in last 24 hours; exceeding returns `403`
- KYC Tier 2: unlimited
- Atomic transaction: verifies sufficient balance, debits wallet, inserts `withdraw` transaction with `status = "pending"`
- Admin can approve (`POST /admin/withdrawals/:id/approve` → `status = "completed"`) or reject (`POST /admin/withdrawals/:id/reject` → `status = "failed"` + refund wallet atomically)
- Sends withdrawal alert email

#### Story 4.5 — P2P Crypto Transfer (PIN-Protected)

> **As a** trader, **I want** to instantly transfer crypto to another CoinNova user, **so that** I can send funds peer-to-peer with zero gas fees.

**Acceptance Criteria:**
- `POST /wallet/transfer` requires JWT auth + Transaction PIN + Zod validation (`amount` positive, `recipient` valid email)
- Recipient looked up by email; returns `404` if not found; self-transfer returns `400`
- Atomic transaction: debits sender wallet, credits recipient wallet (creates recipient wallet if missing), inserts two `transactions` records (sender: `transfer`; recipient: `deposit`)
- Returns `200` with confirmation message and updated balance

#### Story 3.3 — Cancel an Open Order

> **As a** trader, **I want** to cancel an open order, **so that** my locked collateral is refunded.

**Acceptance Criteria:**
- `DELETE /orders/:id` requires JWT auth
- Verifies order belongs to user and is `status = "open"`; otherwise returns `400`
- Marks order `status = "cancelled"`, sets `cancelledAt`
- For buy orders: refunds locked `total` USD to wallet
- For sell orders: refunds escrowed crypto amount to holdings
- All changes committed atomically in a single SQL transaction
- Returns `200` "Order cancelled and funds returned successfully"

### 4.5 AI Trading DNA & Behavioral Intelligence

#### Story 5.1 — Run Behavioral Analysis (Trading DNA)

> **As a** trader with at least 2 trades, **I want** to receive a behavioral analysis of my trading patterns, **so that** I can understand my emotional biases and improve discipline.

**Acceptance Criteria:**
- `POST /behavior/scan` requires JWT auth; requires at least 2 buy/sell trades (else `400`)
- Runs deterministic engines: `detectMistakes`, `recognizePatterns`, `calibrateConfidence`, `profilePersonality`, `generateTradingDNA`, `generatePredictions`, `findMostExpensiveHabit`
- Mistake categories: `fomo_buy`, `panic_sell`, `early_exit`, `long_hold_loser`, `overtrading`, `high_confidence_loss`, `consecutive_same_coin`
- Saves daily snapshot to `behavior_history_daily` with grade (A+ to F based on behaviorScore)
- Returns `scoreData`, `grade`, `personality`, `mistakes`, `mostExpensiveHabit`, `patterns`, `calibration`, `predictions`, `tradeCount`
- Client can call `POST /ai/explain-behavior` for an LLM-generated plain-English explanation of the deterministic payload

#### Story 5.2 — Smart Trade Guardian (Pre-Execution Check)

> **As a** trader about to place a trade, **I want** the Guardian to evaluate my proposed trade, **so that** I'm warned about impulsive or high-risk behavior.

**Acceptance Criteria:**
- `POST /behavior/guardian` requires JWT auth; accepts `type`, `coinId`, `amount`, `price`, `confidence`
- Missing parameters return `400`
- Runs `validateTrade()` against user's historical transactions
- Returns `GuardianResult`: `passed`, `isSafe`, `riskScore` (0–100), `warnings`, `warning`

#### Story 5.3 — Trade Replay Simulator

> **As a** trader, **I want** to replay a historical trading session candle-by-candle, **so that** I can analyze my execution timing and get an AI-graded critique.

**Acceptance Criteria:**
- `POST /replay/save` requires JWT auth + Zod schema (coinId, symbol, difficulty, startCapital, finalBalance, userReturn, buyAndHoldReturn, totalTrades, winRate, maxDrawdown, averageHoldingTime, replayDuration, trades array, optional review)
- Inserts into `trading_replays` and `replay_transactions`; optionally inserts `replay_reviews`
- `GET /replay/history` returns user's replay sessions with associated reviews
- `GET /replay/:id/trades` returns step-by-step replay transactions (cash balance, portfolio value at each timestamp)
- `POST /ai/replay-review` computes deterministic grade (A+ to F) from winRate, buy-and-hold comparison, maxDrawdown; generates AI critique via Groq
- Deterministic grade formula: `score = (winRate × 0.35) + (beatBuyAndHold ? 20 : 0) + (max(0, 100 - maxDrawdown × 3) × 0.45)`

#### Story 5.4 — AI Chat Assistant

> **As a** trader, **I want** to chat with an AI assistant about crypto and CoinNova features, **so that** I can get quick educational answers.

**Acceptance Criteria:**
- `POST /ai/chat` accepts `messages` array and optional `context`; optional auth (works for guests and authenticated users)
- Uses Groq SDK with model fallback chain: `openai/gpt-oss-120b` → `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `groq/compound`
- System prompt instructs: short answers, no financial advice, disclaimer on investment topics
- Authenticated users: chat history saved to `ai_chats` table
- `POST /ai/chat/stream` returns Server-Sent Events (SSE) stream

#### Story 5.5 — Portfolio Health Analysis

> **As a** trader, **I want** a portfolio health score with diversification, stability, quality, and concentration metrics, **so that** I can optimize my asset allocation.

**Acceptance Criteria:**
- `POST /ai/portfolio-health` requires JWT auth + Zod schema (holdings array, walletBalance)
- Deterministic calculations: HHI diversification score, stablecoin ratio, blue-chip ratio, concentration risk
- Configurable thresholds from `config.portfolioHealth`: `HHI_LIMIT` (2500), `IDEAL_STABLE_RATIO_MIN` (0.15), `IDEAL_STABLE_RATIO_MAX` (0.30), `MAX_CONCENTRATION` (0.50)
- Overall score = weighted average (diversification 30%, stability 25%, quality 20%, concentration 25%)
- AI explains results via Groq (does not calculate — only explains)
- Saved to `portfolio_health_history`; history retrievable via `GET /ai/portfolio-health/history`


### 4.6 Trade Journal

#### Story 6.1 — Record a Trade Journal Entry

> **As a** trader, **I want** to journal my trades with emotional sentiment tags, **so that** I can correlate psychology with performance.

**Acceptance Criteria:**
- `GET /journal` returns user's journal entries left-joined with transaction details (type, coin, symbol, amount, price, total, reason, confidence)
- `POST /journal` accepts `transactionId` (optional UUID) and `notes` (1–2000 chars); upserts if entry exists for that transaction
- `DELETE /journal/:id` removes entry if owned by user
- Sentiment field stored on `trade_journals.sentiment` (e.g., FOMO, Greed, Fear, Calm, Revenge)

### 4.7 Price Alerts

#### Story 7.1 — Create a Price Alert

> **As a** trader, **I want** to set an alert when a coin price goes above or below a threshold, **so that** I'm notified of market movements.

**Acceptance Criteria:**
- `GET /alerts` lists user's active alerts
- `POST /alerts` accepts `coinId`, `symbol`, `direction` (above/below), `price` (positive)
- `DELETE /alerts/:id` removes alert if owned by user
- Background cron (`startCronJobs`) runs every 1 minute, fetches Binance prices, triggers matching alerts, sends email via `sendPriceAlert`, marks alert `active = false`

### 4.8 Watchlist

#### Story 8.1 — Manage Watchlist

> **As a** trader, **I want** to add coins to my watchlist, **so that** I can track my favorite assets.

**Acceptance Criteria:**
- `GET /watchlist` returns array of coinIds
- `POST /watchlist/:coinId` adds coin (idempotent — returns "Already in watchlist" if duplicate)
- `DELETE /watchlist/:coinId` removes coin
- Compound unique index on `(userId, coinId)` in `watchlist` table

### 4.9 Admin Portal

#### Story 9.1 — View Platform Telemetry

> **As an** administrator, **I want** to view platform-wide stats, **so that** I can monitor platform health.

**Acceptance Criteria:**
- `GET /admin/stats` requires JWT + `requireAdmin` (admin email gate)
- Returns `users` count, `transactions` count, `totalVolume` (sum of all transaction totals)
- Admin identified by `config.adminEmail` (`admin@gmail.com`)

#### Story 9.2 — Manage Users & Moderation

> **As an** administrator, **I want** to block/unblock users and view user details, **so that** I can enforce platform policies.

**Acceptance Criteria:**
- `GET /admin/users` returns paginated user directory with balances (left-joined wallets)
- `POST /admin/users/:id/block` requires `reason`; cancels open orders, sends suspension email, creates security notification; cannot block self or other admins
- `POST /admin/users/:id/unblock` restores access, sends reactivation email
- `GET /admin/users/:id/detail` returns full profile: KYC status, holdings, recent transactions, referrals, open orders

#### Story 9.3 — KYC Review Queue

> **As an** administrator, **I want** to review pending KYC applications, **so that** I can approve or reject identity verification.

**Acceptance Criteria:**
- `GET /admin/kyc/pending` returns users with `kycStatus = "pending"` with document details
- `POST /admin/kyc/:userId/approve` sets `kycStatus = "verified"`, `kycLevel = 2`
- `POST /admin/kyc/:userId/reject` sets `kycStatus = "rejected"` with reason
- `GET /admin/kyc/verified` returns all verified users with balances

#### Story 9.4 — Withdrawal Approval

> **As an** administrator, **I want** to approve or reject pending withdrawals, **so that** I can control fund outflows.

**Acceptance Criteria:**
- `POST /admin/withdrawals/:id/approve` sets `withdraw` transaction `status = "completed"`
- `POST /admin/withdrawals/:id/reject` sets `status = "failed"` and atomically refunds the wallet

#### Story 9.5 — Referral Analytics

> **As an** administrator, **I want** referral program analytics, **so that** I can measure referral program effectiveness.

**Acceptance Criteria:**
- `GET /admin/referrals/analytics` returns total referrals, claimed/unclaimed rewards, distributed/pending amounts, welcome bonus stats, top referrers leaderboard, referrals over time (30 days), referral vs organic conversion rate


---

## 5. User Flow Diagrams (Mermaid)

### Flow 1 — New User Onboarding → Demo Mode vs Authenticated Live/Paper Trading

```mermaid
flowchart TD
    Start(["User visits CoinNova"]) --> Landing["Landing Page"]
    Landing --> Choice{"Choose Mode"}
    
    Choice -->|"Start Free Demo"| DemoMode["Demo Mode Activated"]
    Choice -->|"Sign Up / Log In"| AuthFlow["Auth Flow"]
    
    DemoMode --> DemoStore["demoStore: $100,000 virtual USD<br/>client-side Zustand store<br/>no backend calls"]
    DemoStore --> DemoTrade["Place Limit/Market/Stop-Loss orders<br/>against real Binance price feed"]
    DemoTrade --> DemoOrders["Orders auto-execute via demoStore.checkOrders()<br/>every price tick"]
    
    AuthFlow --> Register["POST /auth/register<br/>+ email OTP verification"]
    Register --> Login["POST /auth/login<br/>JWT + coinnova_session cookie"]
    Login --> TwoFA{"2FA Enabled?"}
    TwoFA -->|Yes| OTP["2FA OTP via email<br/>temporary JWT (isTemp: true)"]
    TwoFA -->|No| LiveMode["Live Mode: JWT auth"]
    OTP --> POST2FA["POST /auth/verify-otp<br/>full JWT issued"]
    POST2FA --> LiveMode
    
    LiveMode --> AuthStore["authStore: backend-synced state<br/>wallet, holdings, transactions"]
    AuthStore --> Wallet["GET /wallet — view balance"]
    Wallet --> Trade["POST /trades/buy or POST /orders<br/>+ 6-digit Transaction PIN"]
    
    DemoMode -.->|"Switch to Live"| LiveMode
    LiveMode -.->|"Switch to Demo"| DemoMode

    style Start fill:#0f172a,color:#fff
    style DemoStore fill:#10b981,color:#fff
    style AuthStore fill:#3b82f6,color:#fff
```

### Flow 2 — Order Placement → Collateral Lock → Execution / Cancellation

```mermaid
flowchart TD
    User["Trader"] --> Submit["POST /orders<br/>Body: {coinId, symbol, type, side,<br/>targetPrice, amount, reason?, confidence?}"]
    
    Submit --> JWT["Middleware: requireAuth<br/>(JWT from cookie or Bearer header)"]
    JWT --> PIN["Middleware: verifyTransactionPin<br/>(6-digit PIN, bcrypt check,<br/>5 failures → 15min lockout)"]
    PIN --> Zod["Middleware: validate(createOrderSchema)"]
    
    Zod --> TX["db.transaction() — atomic block"]
    
    TX --> Side{"Order Side?"}
    
    Side -->|Buy| BuyCheck["Check wallet.balanceUsd<br/>>= amount × targetPrice"]
    BuyCheck -->|Insufficient| FailBuy["Throw: Insufficient wallet balance<br/>→ 400 response"]
    BuyCheck -->|Sufficient| BuyDeduct["Deduct total from wallet<br/>balance_usd (collateral lock)"]
    
    Side -->|Sell| SellCheck["Check holdings.amount >= amount"]
    SellCheck -->|Insufficient| FailSell["Throw: Insufficient holdings<br/>→ 400 response"]
    SellCheck -->|Sufficient| SellDeduct["Deduct amount from holdings<br/>(crypto escrow)"]
    
    BuyDeduct --> InsertOrder["INSERT orders (status='open')"]
    SellDeduct --> InsertOrder
    
    InsertOrder --> Notify["Insert trade notification"]
    Notify --> Resp["Return 200: {message, orderId}"]
    
    Resp --> Engine["Background Order Engine<br/>(setInterval 10s)"]
    Engine --> FetchPrice["fetchLivePrice(symbol, coinId)<br/>Cache (10s TTL) → Binance → CoinGecko"]
    
    FetchPrice --> Evaluate{"Trigger Met?"}
    
    Evaluate -->|Limit Buy: price <= target| FillBuy["db.transaction():<br/>1. Mark order filled<br/>2. Refund price-improvement surplus<br/>3. Credit holdings (weighted avg)<br/>4. Insert completed transaction<br/>5. Send notification"]
    Evaluate -->|Limit Sell: price >= target| FillSell["db.transaction():<br/>1. Mark order filled<br/>2. Credit wallet with proceeds<br/>3. Insert completed transaction<br/>4. Send notification"]
    Evaluate -->|Stop-Loss / Take-Profit| FillSLTP["Same as FillSell<br/>(side-specific notification title)"]
    Evaluate -->|Not met| Continue["Remain open; re-check next cycle"]
    
    FillBuy --> Count["filledCount++"]
    FillSell --> Count
    FillSLTP --> Count
    
    Continue -.-> Engine
    
    User --> Cancel["DELETE /orders/:id<br/>Cancel open order"]
    Cancel --> CancelTX["db.transaction():<br/>1. Mark status='cancelled'<br/>2. Refund collateral (buy: USD;<br/>sell: crypto to holdings)<br/>3. Send notification"]
    CancelTX --> CancelResp["Return 200: Order cancelled"]
    
    style FailBuy fill:#ef4444,color:#fff
    style FailSell fill:#ef4444,color:#fff
    style FillBuy fill:#10b981,color:#fff
    style FillSell fill:#10b981,color:#fff
    style Engine fill:#8b5cf6,color:#fff
```

### Flow 3 — Deposit (Stripe / Razorpay) & PIN-Protected P2P Transfer

```mermaid
flowchart TD
    Start(["User in Wallet Page"]) --> Choice{"Select Action"}
    
    Choice -->|"Deposit (Stripe)"| StripeDeposit["POST /wallet/deposit<br/>JWT + Transaction PIN + amount"]
    Choice -->|"Deposit (Razorpay)"| RazorOrder["POST /razorpay/order<br/>JWT + Transaction PIN + amount + rate"]
    Choice -->|"P2P Transfer"| P2PTransfer["POST /wallet/transfer<br/>JWT + Transaction PIN + recipientEmail + amount"]
    
    StripeDeposit --> StripeSession["Stripe Checkout Session created<br/>(currency: usd, metadata.userId)"]
    StripeSession --> PendingTx["INSERT transactions: type=deposit,<br/>status=pending, stripeSessionId"]
    PendingTx --> Redirect["Return {url, sessionId}<br/>Client redirects to Stripe Checkout"]
    Redirect --> Webhook["Stripe Webhook: POST /wallet/webhook<br/>Header: stripe-signature"]
    Webhook --> VerifySig["stripe.webhooks.constructEvent<br/>(verifies HMAC signature)"]
    VerifySig -->|Invalid| WebhookFail["Return 400: Webhook verification failed"]
    VerifySig -->|Valid| EventType{"Event Type?"}
    EventType -->|checkout.session.completed| IdempotencyCheck["Check if stripeSessionId<br/>already completed"]
    IdempotencyCheck -->|Already processed| Skip["Skip (idempotent)"]
    IdempotencyCheck -->|Not processed| CreditWallet["db.transaction():<br/>1. wallet.balance_usd += amount_usd<br/>2. Mark transaction completed<br/>3. Send deposit confirmation email"]
    CreditWallet --> WebhookOK["Return 200: {received: true}"]
    
    RazorOrder --> RazorCreate["Razorpay order created<br/>(amount in paise, currency: INR)"]
    RazorCreate --> RazorResp["Return {orderId, key, amount,<br/>currency: INR}"]
    RazorResp --> ClientPay["Client completes Razorpay payment"]
    ClientPay --> RazorVerify["POST /razorpay/verify<br/>JWT + razorpay_order_id +<br/>razorpay_payment_id + razorpay_signature + amountUsd"]
    RazorVerify --> VerifyHMAC["verifyRazorpaySignature()<br/>HMAC-SHA256 (order_id|payment_id)"]
    VerifyHMAC -->|Invalid & secret configured| RazorFail["Return 400: Invalid payment signature"]
    VerifyHMAC -->|Valid| RazorTx["db.transaction():<br/>1. Mark transaction completed<br/>2. wallet.balance_usd += amount_usd<br/>3. Send deposit confirmation"]
    RazorTx --> RazorOK["Return 200: Payment verified"]
    
    P2PTransfer --> PinCheck["Middleware: verifyTransactionPin<br/>(6-digit PIN, lockout check)"]
    PinCheck --> RecipientLookup["Look up recipient by email<br/>→ 404 if not found"]
    RecipientLookup --> SelfCheck["Reject self-transfer → 400"]
    SelfCheck --> P2PTX["db.transaction():<br/>1. Debit sender wallet<br/>2. Credit recipient wallet<br/>(create if missing)<br/>3. Insert 2 transactions:<br/>   sender: transfer / recipient: deposit"]
    P2PTX --> P2PResp["Return 200: {message, balanceUsd}"]
    
    style WebhookFail fill:#ef4444,color:#fff
    style RazorFail fill:#ef4444,color:#fff
    style CreditWallet fill:#10b981,color:#fff
    style P2PTX fill:#10b981,color:#fff
    style Skip fill:#6b7280,color:#fff
```

---

## 6. Non-Functional Requirements

| Category | Requirement | Implementation Detail |
|----------|-------------|----------------------|
| **Performance** | Sub-second price ticker updates | Binance WebSocket client (`client/src/lib/binance.ts`); in-memory price cache (10s TTL) |
| **Performance** | Order engine polling cycle | 10-second interval via `setInterval` (`startOrderEngine`) |
| **Performance** | Market data caching | 60-second TTL in-memory cache (`server/src/routes/coins.ts`); stale-cache fallback on network errors |
| **Concurrency / Atomicity** | All wallet mutations in SQL transactions | `db.transaction()` used for: order placement, order cancellation, order execution, withdrawals, P2P transfers, deposit confirmation |
| **Concurrency / Atomicity** | Collateral lock prevents double-spend | Buy orders deduct USD at placement; sell orders deduct crypto holdings at placement; refunded on cancellation |
| **Security** | Password hashing | bcrypt with work factor 12 |
| **Security** | JWT session | `coinnova_session` HTTP-only, Secure, SameSite=None cookie; 30-day expiry |
| **Security** | Transaction PIN vault | bcrypt-hashed 6-digit PIN; 5 failed attempts → 15-minute lockout (`pin_locked_until`); HTTP 423 on locked; admin static PIN `123456` |
| **Security** | Webhook signature verification | Stripe: `stripe.webhooks.constructEvent`; Razorpay: HMAC-SHA256 (`order_id|payment_id`) |
| **Security** | Rate limiting | Auth: 20 req/15min; Email OTP: 6 req/10min; PIN OTP: 5 req/10min; AI: 15 req/min |
| **Security** | CORS | Configurable origin whitelist; defaults to `*` if `CORS_ORIGIN` unset |
| **Security** | Input validation | Zod schemas on all mutating endpoints; 400 with structured field errors |
| **Reliability** | Price feed fallback chain | In-memory cache → Binance REST → CoinGecko REST |
| **Reliability** | Idempotent webhooks | Stripe webhook checks `stripeSessionId` already completed before crediting |
| **Reliability** | Email fallback chain | Brevo REST API → Brevo SMTP relay → Dev console logger |
| **Reliability** | Session cache headers | `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate` on all responses |
| **Observability** | Console logging | Structured console logs for engine start, order fills, errors, webhook events |
| **Scalability** | Horizontal API scaling | Stateless JWT auth; PostgreSQL as single source of truth; in-memory caches are per-instance |
| **Data Precision** | Monetary values | `NUMERIC(18, 8)` for all currency/amount/price fields; USD canonical storage; USD/INR conversion at presentation layer only |

---

> **Note on discrepancies discovered during codebase audit** (for interview prep / future hardening):
> 1. Routes are mounted **without `/api/` prefix** (e.g., `/auth`, `/wallet`, `/orders`) despite `README.md` referencing `/api/` endpoints.
> 2. `two_factor_secret` / `two_factor_enabled` columns exist but TOTP authenticator-app logic was not found; email OTP is used for 2FA instead.
> 3. Razorpay has **no server-side webhook route**; verification is client-side only.
> 4. `.env.example` is **absent at project root** (referenced in README setup), though `server/.env.example` and `client/.env.example` exist.
> 5. **No backend automated tests** exist (only frontend `vitest` configured).
> 6. CORS defaults to `*` if `CORS_ORIGIN` is not set.