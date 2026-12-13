<div align="center">

<img src="./docs/screenshots/01-landing-hero.png" width="100%" alt="CoinNova Trading Platform Hero Banner" style="border-radius: 12px; margin-bottom: 14px; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 20px 40px -15px rgba(0,0,0,0.6);" />

<br/>

<a href="https://coinnova-trading.pages.dev/dashboard"><img src="https://img.shields.io/badge/🚀_LIVE_TERMINAL-coinnova--trading.pages.dev-00F2FE?style=for-the-badge&labelColor=030712" /></a>
<a href="https://github.com/Aniket-Meshram-dev/CoinNova-Trading-Platform/stargazers"><img src="https://img.shields.io/github/stars/Aniket-Meshram-dev/CoinNova-Trading-Platform?style=for-the-badge&color=F59E0B&labelColor=030712&logo=github" /></a>
<a href="./LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-10B981?style=for-the-badge&labelColor=030712" /></a>
<a href="https://github.com/Aniket-Meshram-dev/CoinNova-Trading-Platform/issues"><img src="https://img.shields.io/badge/PRs-welcome-6366F1?style=for-the-badge&labelColor=030712" /></a>

<br/><br/>

> **CoinNova** is an institutional-grade, full-stack cryptocurrency trading terminal and AI behavioral intelligence ecosystem. Engineered with an in-memory & persistent order matching engine (Limit/Market/Stop-Loss), sub-second Binance WebSocket streams, multi-currency ledger (USD/INR), dual fiat gateways (Stripe & Razorpay), P2P crypto transfers with 6-digit PIN vaulting, and an AI Trading DNA engine that diagnoses emotional mistakes, calibrates trader confidence, and replays executions candlestick-by-candlestick.

<br/>

![Tech Stack](https://skillicons.dev/icons?i=react,vite,tailwind,ts,nodejs,express,postgres,docker,cloudflare&theme=dark)

<br/>

**[🌐 Live Terminal](https://coinnova-trading.pages.dev/dashboard) · [✨ Key Features](#-key-features) · [🏗️ Architecture](#️-system-architecture) · [🧠 Trading DNA](#-ai-trading-dna--behavioral-intelligence-engine) · [⚡ Order Engine](#-high-performance-order-matching-engine) · [📡 API Docs](#-api-documentation) · [🚀 Local Setup](#-installation--local-setup) · [🐛 Report Bug](https://github.com/Aniket-Meshram-dev/CoinNova-Trading-Platform/issues)**

</div>

---

## 🌐 Live Demo & Testing Credentials

<div align="center">

### 🔗 [**coinnova-trading.pages.dev**](https://coinnova-trading.pages.dev/dashboard)

*Frontend deployed on Cloudflare Pages Edge Network · Express 5 API on auto-scaling backend.*

</div>

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Platform Administrator** | `admin@gmail.com` | `Admin123@` | Full Platform Oversight, User Moderation, KYC Queues, Telemetry |
| **Risk-Free Sandbox Trader** | Any email or 1-Click Demo | *Auto-authenticated* | $100,000 Paper Balance, Real Binance Market Feeds, Live Order Simulator |

> [!TIP]
> **Experience Instant Paper Trading**: Click **"Start Free Demo"** on the landing page to spin up an instant $100,000 USD virtual portfolio. Place Limit and Stop-Loss orders with zero financial risk while the **Smart Trade Guardian** monitors your emotional discipline in real-time.

---

## 🎬 Comprehensive Video Walkthrough (End-to-End Demo)

<div align="center">

https://github.com/user-attachments/assets/b7a81232-e30f-4788-bd84-985d7d019fd0

<br/>

<sub>▶️ <b>Watch the comprehensive video walkthrough</b> covering the entire platform: Landing Page exploration, Admin authentication, live order book trading terminal, multi-currency wallet deposits (USD/INR), P2P crypto transfers with PIN verification, Trade Replay simulator, Crypto Trading Journal, and AI Trading DNA.</sub>

<br/>

<sub>📁 <b>Direct Media File:</b> <a href="./docs/videos/coinnova-walkthrough.webm"><code>docs/videos/coinnova-walkthrough.webm</code></a> (1080p WebM · 13.9 MB)</sub>

</div>

---

## 📸 Product Walkthrough & Interface Gallery

<div align="center">

<img src="./docs/screenshots/03-dashboard.png" width="94%" alt="CoinNova Trading Terminal Command Center" style="border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);"/>

<sub><b>Figure 1 — Multi-Asset Command Center:</b> Real-time portfolio net worth, 24h PnL distribution, quick deposit/withdraw/transfer launcher, and live WebSocket market tickers.</sub>

<br/><br/>

<table>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/04-market-overview.png" width="100%" alt="Global Crypto Market Screener" style="border-radius: 6px;"/>
<br/>
<b>Global Crypto Market Screener</b><br/>
<sub>Real-time Binance & CoinGecko feeds, 24h gainers/losers, volume filters, sparkline graphs</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/05-trading-terminal.png" width="100%" alt="Advanced Candlestick Trading Terminal" style="border-radius: 6px;"/>
<br/>
<b>Institutional Trading Room (BTC/ETH)</b><br/>
<sub>Interactive candlestick charts, live order book, depth, Limit/Market execution & Smart Trade Guardian</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/06-portfolio-analytics.png" width="100%" alt="Portfolio Analytics & Allocation" style="border-radius: 6px;"/>
<br/>
<b>Portfolio Analytics & Asset Allocation</b><br/>
<sub>Dynamic asset allocation donut charts, realized/unrealized PnL, holdings ledger & CSV/PDF export</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/07-wallet-deposit.png" width="100%" alt="Multi-Currency Digital Wallet" style="border-radius: 6px;"/>
<br/>
<b>Multi-Currency Digital Wallet</b><br/>
<sub>USD & INR balance toggle with live forex sync, Stripe card checkout & Razorpay UPI deposit ramp</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/08-p2p-transfer.png" width="100%" alt="P2P Crypto Transfer Protocol" style="border-radius: 6px;"/>
<br/>
<b>Instant P2P Internal Transfer</b><br/>
<sub>Off-chain atomic ledger settlement, recipient user search & 6-digit cryptographic PIN vault authorization</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/09-transaction-history.png" width="100%" alt="Immutable Transaction Audit Ledger" style="border-radius: 6px;"/>
<br/>
<b>Transaction Audit Ledger</b><br/>
<sub>Complete chronological ledger of buys, sells, deposits, and transfers with multi-status filtering</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/12-trade-replay.png" width="100%" alt="Historical Trade Replay Simulator" style="border-radius: 6px;"/>
<br/>
<b>Candlestick Trade Replay Simulator</b><br/>
<sub>Step-by-step past trade playback, execution timing analysis & AI-graded post-mortem critique</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/13-trade-journal.png" width="100%" alt="Crypto Trading Journal" style="border-radius: 6px;"/>
<br/>
<b>Crypto Trading Journal</b><br/>
<sub>Psychological reflection logs, emotional sentiment tagging (FOMO/Greed/Fear), win-rate telemetry</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/14-trading-dna.png" width="100%" alt="AI Trading DNA Behavioral Intelligence" style="border-radius: 6px;"/>
<br/>
<b>AI Trading DNA Behavioral Intelligence</b><br/>
<sub>Trader persona classification, psychological radar, MistakeDetector, and ConfidenceCalibrator</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/15-admin-control-center.png" width="100%" alt="Executive Admin Control Center" style="border-radius: 6px;"/>
<br/>
<b>Executive Admin Control Center</b><br/>
<sub>Platform-wide telemetry, user directory, KYC verification queue, wallet balance adjustments & bans</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/10-watchlist.png" width="100%" alt="Custom Curated Watchlist" style="border-radius: 6px;"/>
<br/>
<b>Custom Curated Watchlist</b><br/>
<sub>Personalized coin tracking with real-time price updates and 1-click terminal deep-linking</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/11-price-alerts.png" width="100%" alt="Real-Time Price & Volatility Alerts" style="border-radius: 6px;"/>
<br/>
<b>Price & Volatility Alert Engine</b><br/>
<sub>Configurable threshold triggers (above/below) with automated notifications and trigger logs</sub>
</td>
<tr>
<td width="50%" align="center">
<img src="./docs/screenshots/02-auth-login.png" width="100%" alt="Enterprise Authentication & 2FA" style="border-radius: 6px;"/>
<br/>
<b>Enterprise Glassmorphic Auth</b><br/>
<sub>Stateless JWT sessions, Google OAuth, and optional TOTP 2-Factor Authentication</sub>
</td>
<td width="50%" align="center">
<img src="./docs/screenshots/16-settings-security.png" width="100%" alt="Security Vault & KYC Compliance" style="border-radius: 6px;"/>
<br/>
<b>Security Vault & KYC Verification</b><br/>
<sub>TOTP 2FA authenticator pairing, 6-digit Transaction PIN management, and KYC verification</sub>
</td>
</tr>
</table>

<sub><b>Figure 2 — Enterprise Security & Compliance:</b> TOTP 2-Factor Authentication, 6-digit Transaction PIN configuration with brute-force lockout, and multi-tier KYC document verification.</sub>

</div>

---

## 📑 Table of Contents

<details open>
<summary><b>Click to expand full navigation</b></summary>

- [💡 Why I Built CoinNova](#-why-i-built-coinnova)
- [✨ Key Features](#-key-features)
- [🏗️ System Architecture](#️-system-architecture)
- [⚡ High-Performance Order Matching Engine](#-high-performance-order-matching-engine)
- [🧠 AI Trading DNA & Behavioral Intelligence Engine](#-ai-trading-dna--behavioral-intelligence-engine)
- [💻 Full Tech Stack](#-full-tech-stack)
- [📂 Project Directory Structure](#-project-directory-structure)
- [🗄️ Database Schema & Storage Architecture](#️-database-schema--storage-architecture)
- [📡 API Documentation](#-api-documentation)
- [🔐 Environment Variables](#-environment-variables)
- [🚀 Installation & Local Setup](#-installation--local-setup)
- [🚢 Production Deployment Guide](#-production-deployment-guide)
- [🛡️ Security, PIN Architecture & Risk Controls](#️-security-pin-architecture--risk-controls)
- [🧠 Challenges Faced & Engineering Learnings](#-challenges-faced--engineering-learnings)
- [🗺️ Future Improvements & Roadmap](#️-future-improvements--roadmap)
- [👤 Author & Contact](#-author--contact)
- [📄 License](#-license)

</details>

---

## 💡 Why I Built CoinNova

Retail cryptocurrency traders consistently suffer from the same fatal pitfalls:
1. **Emotional Decision-Making**: Over 85% of retail losses stem from impulsive FOMO buying at market tops, panic selling into flash crashes, and revenge trading following a losing streak.
2. **Fragmented Tooling**: Traders are forced to juggle disparate apps — TradingView for charting, an exchange for execution, an Excel spreadsheet for journaling, and external apps for alerts.
3. **Lack of Objective Feedback**: Traditional brokers profit off trader churn and offer zero diagnostics to help traders understand *why* they fail.

**CoinNova** solves this by unifying institutional order execution with a proprietary **Behavioral Intelligence Suite ("Trading DNA")**. Beyond matching orders with millisecond latency, CoinNova acts as an intelligent algorithmic coach: it intercepts impulsive trades through the **Smart Trade Guardian**, identifies behavioral biases through the **MistakeDetector**, calibrates overconfidence via the **ConfidenceCalibrator**, and lets traders step backward through time with the **Trade Replay Simulator**.

---

## ✨ Key Features

<table>
<tr><th width="4%">#</th><th width="32%">Feature Module</th><th>Technical Description & Capabilities</th></tr>

<tr>
<td align="center">1️⃣</td>
<td><b>Institutional Trading Terminal</b><br/><sub>Binance WS · Candlesticks</sub></td>
<td>Real-time streaming market terminal featuring interactive candlestick charts with custom timeframes (1H, 24H, 7D, 1M, 1Y), depth visualization, real-time bids/asks order book, and millisecond ticker updates via Binance WebSockets with CoinGecko fallback cascades.</td>
</tr>

<tr>
<td align="center">2️⃣</td>
<td><b>High-Performance Order Engine</b><br/><sub>Limit · Stop-Loss · Market</sub></td>
<td>Persistent PostgreSQL + in-memory cached matching engine supporting Market orders, Limit orders, Stop-Loss triggers, and Take-Profit bounds. Automatically locks user collateral upon order placement and settles balances atomically upon threshold breach.</td>
</tr>

<tr>
<td align="center">3️⃣</td>
<td><b>AI Trading DNA</b><br/><sub>Decision Archetypes & Radar</sub></td>
<td>Deterministic behavioral classification engine mapping trading history across 6 archetypes: <i>Momentum Trader, Swing Trader, Long-Term Investor, Emotional Trader, Technical Analyst, Fundamentalist</i>. Generates a multi-axis Habit Radar chart and an overall Behavioral Discipline Grade (A+ to F).</td>
</tr>

<tr>
<td align="center">4️⃣</td>
<td><b>MistakeDetector Suite</b><br/><sub>Heuristic Pattern Analysis</sub></td>
<td>Algorithmic scanner detecting chronic trading errors: <b>FOMO Buying</b> (buying pumps >5% without technical foundation), <b>Panic Selling</b> (dumping at troughs), <b>Bag Holding</b> (holding deep losses >7 days), <b>Premature Profit Taking</b>, and <b>Revenge Trading</b> (re-entering within minutes of a loss).</td>
</tr>

<tr>
<td align="center">5️⃣</td>
<td><b>Smart Trade Guardian</b><br/><sub>Pre-Execution Interception</sub></td>
<td>Client and server-side risk middleware that intercepts high-risk or impulsive trade submissions. Warns users when position size exceeds recommended portfolio risk tolerances or when order parameters indicate revenge trading tendencies.</td>
</tr>

<tr>
<td align="center">6️⃣</td>
<td><b>Historical Trade Replay Simulator</b><br/><sub>Step-by-Step Playback</sub></td>
<td>Time-travel simulation engine that replays past trades candle-by-candle. Displays portfolio cash, asset valuation, and drawdown at each timestamp, accompanied by an automated AI critique and grade evaluating trade timing and execution discipline.</td>
</tr>

<tr>
<td align="center">7️⃣</td>
<td><b>Crypto Trading Journal</b><br/><sub>Psychological Tagging</sub></td>
<td>Dedicated trading journal linked directly to executed transactions. Allows traders to tag emotional mindsets (FOMO, Greed, Fear, Calm, Revenge), record entry rationale, attach reflections, and compute emotional win-rate correlations.</td>
</tr>

<tr>
<td align="center">8️⃣</td>
<td><b>Multi-Currency Ledger & Wallet</b><br/><sub>USD / INR Forex Engine</sub></td>
<td>Unified asset ledger with real-time USD/INR toggle. Automatically recalculates all portfolio values, coin prices, and transaction histories using live exchange rate feeds. Supports segregated cash balances and crypto asset holdings.</td>
</tr>

<tr>
<td align="center">9️⃣</td>
<td><b>Dual Fiat Ramp Integration</b><br/><sub>Stripe & Razorpay Gateways</sub></td>
<td>Production-ready fiat payment infrastructure: Stripe Checkout integration for global credit/debit card processing (USD) and Razorpay integration for Indian UPI, Netbanking, and domestic cards (INR), verified with cryptographic webhook signatures.</td>
</tr>

<tr>
<td align="center">🔟</td>
<td><b>Instant P2P Crypto Transfer</b><br/><sub>Off-Chain Ledger Protocol</sub></td>
<td>Instant peer-to-peer crypto transfers between CoinNova accounts with zero gas fees. Settles atomically via internal balance transfers, protected by recipient email lookup and mandatory 6-digit cryptographic Transaction PIN authorization.</td>
</tr>

<tr>
<td align="center">1️⃣1️⃣</td>
<td><b>Transaction Audit Ledger & Export</b><br/><sub>CSV / PDF Report Generator</sub></td>
<td>Comprehensive chronological transaction log categorizing Buys, Sells, Deposits, Withdrawals, and P2P Transfers. Supports date-range filtering, transaction status badges, and one-click export to CSV and formatted PDF reports.</td>
</tr>

<tr>
<td align="center">1️⃣2️⃣</td>
<td><b>Real-Time Price Alerts</b><br/><sub>Threshold & Direction Triggers</sub></td>
<td>High-frequency background monitoring service evaluating live prices against user-defined conditions (`price > target` or `price < target`). Emits instant in-app push notifications and updates the alert audit trail upon triggering.</td>
</tr>

<tr>
<td align="center">1️⃣3️⃣</td>
<td><b>Tiered KYC Compliance System</b><br/><sub>Document Verification Pipeline</sub></td>
<td>Regulatory identity verification pipeline supporting Passport, National ID, Driving License, and PAN. Enforces Tier 1 (Basic: $500/day withdrawal limit) and Tier 2 (Verified: unlimited trading & withdrawals), managed via the Admin verification queue.</td>
</tr>

<tr>
<td align="center">1️⃣4️⃣</td>
<td><b>Executive Admin Control Center</b><br/><sub>Platform Telemetry & Moderation</sub></td>
<td>Role-gated administrative suite providing platform-wide telemetry: total registered users, aggregate platform trading volume, active orders, pending KYC submissions, user suspension/blocking controls, and manual wallet balance adjustments.</td>
</tr>

</table>

<details>
<summary><b>📂 View Complete Endpoint Mapping & Route Architecture</b></summary>

| Module | Route Prefix | Key Endpoints | Auth Level |
|---|---|---|---|
| **Authentication** | `/api/auth` | `POST /register`, `POST /login`, `POST /verify-otp`, `POST /2fa/verify`, `GET /me` | Public / Guest |
| **Trading & Orders** | `/api/orders` | `POST /orders`, `GET /orders`, `DELETE /orders/:id`, `GET /orders/open` | JWT Required |
| **Coins & Market** | `/api/coins` | `GET /coins`, `GET /coins/:id`, `GET /coins/trending`, `GET /coins/gainers` | Public |
| **Wallet & Ramp** | `/api/wallet` | `GET /wallet`, `POST /wallet/deposit`, `POST /wallet/withdraw`, `POST /wallet/transfer` | JWT + 6-digit PIN |
| **Payments** | `/api/razorpay` | `POST /create-order`, `POST /verify`, `POST /webhook` | JWT / HMAC Signed |
| **Behavioral DNA** | `/api/behavior` | `GET /analysis`, `POST /calculate`, `GET /history`, `GET /dna` | JWT Required |
| **Trade Journal** | `/api/journal` | `GET /journal`, `POST /journal`, `PUT /journal/:id`, `DELETE /journal/:id` | JWT Required |
| **Trade Replay** | `/api/replay` | `POST /replay/start`, `POST /replay/step`, `GET /replay/:id/critique` | JWT Required |
| **Price Alerts** | `/api/alerts` | `GET /alerts`, `POST /alerts`, `DELETE /alerts/:id`, `PATCH /alerts/:id/toggle` | JWT Required |
| **Admin Portal** | `/api/admin` | `GET /status`, `GET /users`, `POST /user/block`, `POST /kyc/review`, `GET /metrics` | Admin Email Gated |

</details>

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph ClientEdge ["🌐 Client Layer — Cloudflare Pages Edge"]
        SPA["React 19 + Vite 7 SPA"]
        Tailwind["Tailwind CSS + Glassmorphism UI"]
        Zustand["State Stores (DemoStore / AuthStore / CurrencyStore)"]
        WSClient["Binance WebSocket Client (sub-second tickers)"]
    end

    subgraph EdgeGateway ["🛡️ Network Security & Edge Routing"]
        CFCDN["Cloudflare CDN & DDoS Shield"]
        CorsGuard["CORS Whitelist & Security Headers"]
        RateLimit["Sliding Window Rate Limiter"]
    end

    subgraph APIServer ["⚙️ Express 5 REST & Middleware Pipeline"]
        JWTAuth["JWT Authentication Middleware"]
        PinGuard["6-Digit PIN Vault Guard (Bcrypt + Lockout)"]
        InputVal["Zod Schema Validation Middleware"]
        CurrencyMid["Multi-Currency Converter (USD/INR)"]
    end

    subgraph CoreEngines ["⚡ Core Financial & AI Engines"]
        OrderEngine["High-Speed Order Matching Engine"]
        TradeGuardian["Smart Trade Guardian (Impulse Check)"]
        DNAPerf["Behavioral DNA & Personality Profiler"]
        MistakeDet["MistakeDetector (FOMO & Panic Engine)"]
        ReplaySim["Historical Trade Replay Engine"]
    end

    subgraph DataStorage ["🗄️ Persistence Layer"]
        Postgres[("PostgreSQL Database (Neon / Supabase)")]
        Drizzle["Drizzle ORM Engine & Schema Migrations"]
        PriceCache[("In-Memory Price & Depth Cache")]
    end

    subgraph ExternalServices ["🔌 External Integrations"]
        BinanceAPI["Binance WebSockets & REST API"]
        CoinGecko["CoinGecko Market Data Fallback"]
        StripeGW["Stripe Checkout API (USD)"]
        RazorpayGW["Razorpay Payment Gateway (INR)"]
        BrevoEmail["Brevo / Nodemailer OTP Service"]
    end

    SPA --> CFCDN --> CorsGuard --> RateLimit
    RateLimit --> JWTAuth --> PinGuard --> InputVal --> CurrencyMid
    CurrencyMid --> CoreEngines

    OrderEngine <--> PriceCache
    OrderEngine --> Postgres
    DNAPerf --> Postgres
    MistakeDet --> Postgres
    ReplaySim --> Postgres

    CoreEngines <--> Drizzle <--> Postgres
    WSClient <--> BinanceAPI
    OrderEngine <--> BinanceAPI
    OrderEngine -.-> CoinGecko
    APIServer <--> StripeGW
    APIServer <--> RazorpayGW
    APIServer <--> BrevoEmail
```

---

## ⚡ High-Performance Order Matching Engine

The CoinNova order matching engine is designed to bridge the gap between traditional retail trading terminals and institutional execution logic:

```
+------------------+      +-------------------+      +----------------------+
|  User Submits    | ---> | Collateral Check  | ---> | Open Order Inserted  |
|  Limit / SL / TP |      | & Balance Locked  |      | into PostgreSQL Pool |
+------------------+      +-------------------+      +----------------------+
                                                                 |
                                                                 v
+------------------+      +-------------------+      +----------------------+
| Balances Settled | <--- | Trigger Evaluated | <--- | High-Frequency Price |
| & Status = FILLED|      | (Target Reached)  |      | Poller (10s Cache)   |
+------------------+      +-------------------+      +----------------------+
```

### 1. Collateral Locking & Invariant Checks
When a trader submits a **Buy Limit** order, the engine immediately verifies:
$$\text{Required USD} = \text{Amount} \times \text{Target Price}$$
This exact amount is deducted from `wallets.balanceUsd` and locked. If the user cancels the order before it fills, the locked collateral is refunded atomically within a single SQL transaction.

### 2. Execution Triggers
- **Limit Buy**: Executes when $\text{Live Price} \le \text{Target Price}$.
- **Limit Sell**: Executes when $\text{Live Price} \ge \text{Target Price}$.
- **Stop Loss**: Executes when $\text{Live Price} \le \text{Stop Price}$ to mitigate further downside risk.
- **Take Profit**: Executes when $\text{Live Price} \ge \text{Take Profit Price}$ to lock in accrued gains.

### 3. Price Caching & Polling Pipeline
The matching engine utilizes an in-memory dual-layer cache (`priceCache = new Map<symbol, { price, timestamp }>()`) with a 10-second TTL. If cached data expires, it queries Binance live tickers; if Binance is unreachable, it seamlessly cascades to CoinGecko's REST endpoints, ensuring zero order drops during high-volatility events.

---

## 🧠 AI Trading DNA & Behavioral Intelligence Engine

CoinNova introduces the industry's first full-stack behavioral intelligence pipeline for cryptocurrency traders:

### 🔬 1. MistakeDetector
The `MistakeDetector` parses chronological trade pairs and scores decision quality against statistical thresholds:
* **FOMO Buying Signal**: Triggered when a buy occurs after an asset has pumped $>5\%$ within 24 hours without an established support base.
* **Panic Selling Signal**: Triggered when a position is liquidated during an intraday drop $>5\%$ followed by a quick rebound.
* **Bag Holding**: Flagged when an unprofitable position ($<-15\%$) is held for over 7 days without stop-loss intervention.
* **Revenge Trading**: Flagged when a new position with $>2\times$ average position size is executed within 30 minutes of a losing trade.

### 🧬 2. Decision DNA & Personality Profiler
Trades are classified into one of 6 behavioral archetypes:
```typescript
type TraitKey = "momentum" | "long_term" | "swing" | "emotional" | "technical" | "fundamental";
```
The engine evaluates holding duration, reasoning tags, and execution velocity to compute a weighted percentage distribution for the trader's profile.

### 🎯 3. ConfidenceCalibrator
Measures the alignment between the trader's subjective confidence (1–100%) and actual realized win rate:
$$\text{Calibration Error} = \frac{1}{N} \sum_{i=1}^N \left( \text{Confidence}_i - \text{Outcome}_i \right)^2$$
Traders receive dynamic coaching recommendations when overconfidence bias is detected.

---

## 💻 Full Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | **React 19 + Vite 7** | High-performance reactive Single Page Application |
| **Language** | **TypeScript 5.8** | Strict type safety across client state, API contracts, and database models |
| **Styling & Design System** | **Tailwind CSS + Glassmorphism** | Custom dark neon palette, glass cards, and Aurora canvas backgrounds |
| **State Management** | **Zustand + TanStack Query v5** | Decoupled client stores (Demo, Auth, Currency) & async server cache |
| **Data Visualization** | **Recharts** | Interactive candlestick charts, area charts, and behavioral radar plots |
| **Real-Time Data** | **Binance WebSockets (Native)** | Sub-second order book and price tickers (`<symbol>@ticker`) |
| **Market Data Fallback** | **CoinGecko REST API** | Historical candlestick OHLCV data and coin metadata |
| **Backend Runtime** | **Node.js 25 + Express 5** | High-throughput asynchronous REST API and service engine |
| **Database & ORM** | **PostgreSQL + Drizzle ORM** | ACID-compliant relational persistence, enum types, and schema migrations |
| **Security & Auth** | **JWT + Bcrypt.js + TOTP** | Stateless JWT tokens, salted password hashing, and 2FA secrets |
| **Transaction Security** | **6-Digit PIN Vault Middleware** | Argon2/Bcrypt PIN protection with 5-attempt rate limit and lockout |
| **Fiat Payments** | **Stripe & Razorpay** | Global credit cards (USD) + Indian UPI / Netbanking (INR) |
| **Email & OTP Delivery** | **Nodemailer / Brevo API** | Transactional verification codes and security notifications |
| **Cloud Hosting** | **Cloudflare Pages + Render** | Global edge static CDN delivery + auto-scaling API backend |

---

## 📂 Project Directory Structure

```plaintext
CoinNova/
├── client/                               # Frontend Single Page Application
│   ├── public/
│   │   ├── favicon.svg                   # Brand vector icon
│   │   ├── manifest.webmanifest          # PWA Progressive Web App configuration
│   │   └── sw.js                         # Service Worker for offline asset caching
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                     # Suspension modals, 2FA verification dialogs
│   │   │   ├── glass/                    # AuroraBg, GlassCard, GlassModal primitives
│   │   │   ├── layout/                   # AppLayout, Sidebar, Navbar, MobileBottomNav
│   │   │   ├── news/                     # Real-time Crypto News Feed widget
│   │   │   ├── trade/                    # TradeDialog, OrderBook, CandlestickChart
│   │   │   └── ui/                       # Radix UI primitives (Dialog, Tabs, Toast, Sonner)
│   │   ├── hooks/                        # useMarketDepth, useMobile, useToast
│   │   ├── lib/
│   │   │   ├── api.ts                    # Axios/Fetch client with JWT auto-injection
│   │   │   ├── binance.ts                # WebSocket live ticker connection pool
│   │   │   ├── coingecko.ts              # Historical OHLCV market data parser
│   │   │   └── exportUtils.ts            # CSV & PDF transaction statement generation
│   │   ├── pages/
│   │   │   ├── auth/                     # Login, Register, VerifyAccount, ForgotPassword, Verify2FA
│   │   │   ├── Admin.tsx                 # Executive Admin Portal & Telemetry
│   │   │   ├── Alerts.tsx                # Price & Volatility Alert Triggers
│   │   │   ├── CoinDetail.tsx            # Trading Terminal with Candlesticks & Depth
│   │   │   ├── Dashboard.tsx             # Main Terminal Command Center
│   │   │   ├── Journal.tsx               # Crypto Trading Journal & Psychological Tags
│   │   │   ├── Landing.tsx               # Public Landing Page & Interactive Simulator
│   │   │   ├── Market.tsx                # Global Crypto Screener & Category Filters
│   │   │   ├── Portfolio.tsx             # Portfolio Analytics & Asset Allocation
│   │   │   ├── Replay.tsx                # Candlestick Trade Replay Simulator
│   │   │   ├── Settings.tsx              # 2FA, PIN setup, KYC verification, Currency Pref
│   │   │   ├── TradingDNA.tsx            # AI Behavioral Radar & Personality Profiler
│   │   │   ├── Transactions.tsx          # Transaction Audit Ledger
│   │   │   ├── Transfer.tsx              # P2P Internal Crypto Transfer
│   │   │   ├── Wallet.tsx                # Multi-Currency Wallet (Stripe / Razorpay)
│   │   │   └── Watchlist.tsx             # Custom User Watchlist
│   │   ├── store/
│   │   │   ├── authStore.ts              # Live authenticated state & backend sync
│   │   │   ├── currencyStore.ts          # USD/INR currency toggle & live forex rate
│   │   │   ├── demo.ts                   # Unified facade switching Live vs Paper Mode
│   │   │   └── demoStore.ts              # Isolated client-side $100k sandbox store
│   │   ├── App.tsx                       # React Router v7 layout & route definitions
│   │   └── main.tsx                      # Vite React root mount
│   ├── tailwind.config.ts                # Glassmorphic themes & custom typography
│   └── vite.config.ts                    # Vite build configuration with proxy rules
│
├── server/                               # Express 5 Backend REST Engine
│   ├── src/
│   │   ├── db/
│   │   │   ├── index.ts                  # PostgreSQL connection pool (pg / drizzle)
│   │   │   ├── schema.ts                 # Full Drizzle ORM relational schema & enums
│   │   │   └── dbBootstrap.ts            # Auto-migration & seed initialization
│   │   ├── middleware/
│   │   │   ├── auth.ts                   # JWT token extraction & optionalAuth guard
│   │   │   ├── currency.ts               # Currency conversion middleware
│   │   │   ├── pin.ts                    # 6-digit PIN vault verification & lockouts
│   │   │   └── validate.ts               # Zod input validation pipeline
│   │   ├── routes/
│   │   │   ├── admin.ts                  # Admin metrics, user bans, KYC approvals
│   │   │   ├── ai.ts                     # AI Chat Assistant & Prompting
│   │   │   ├── alerts.ts                 # Price alert creation & trigger monitoring
│   │   │   ├── auth.ts                   # Registration, login, 2FA, Google OAuth
│   │   │   ├── behavior.ts               # Behavioral analysis & DNA calculations
│   │   │   ├── coins.ts                  # Coin metadata, search, and prices
│   │   │   ├── journal.ts                # Trade journal entries & reflections
│   │   │   ├── kyc.ts                    # KYC document uploads & level checks
│   │   │   ├── notifications.ts          # In-app push & system alerts
│   │   │   ├── orders.ts                 # Limit/Market/Stop-Loss order execution
│   │   │   ├── razorpay.ts               # Razorpay order generation & HMAC webhooks
│   │   │   ├── replay.ts                 # Replay sessions, step states & AI critique
│   │   │   ├── trades.ts                 # Trade execution and holdings calculation
│   │   │   ├── user.ts                   # User profiles & currency preferences
│   │   │   ├── wallet.ts                 # Wallet deposits, withdrawals, P2P transfers
│   │   │   └── watchlist.ts              # User watchlist persistence
│   │   ├── services/
│   │   │   ├── behavior/                 # Behavioral Intelligence Engine
│   │   │   │   ├── ConfidenceCalibrator.ts # Brier score confidence calibration
│   │   │   │   ├── MistakeDetector.ts    # FOMO, Panic, Revenge, Bag-holding rules
│   │   │   │   ├── PatternRecognizer.ts  # Volatility execution habits
│   │   │   │   ├── PersonalityProfiler.ts# 6-archetype Decision DNA classification
│   │   │   │   ├── PredictionEngine.ts   # Outcome probability modeling
│   │   │   │   ├── ReplayEngine.ts       # Trade step calculation & AI critique
│   │   │   │   ├── ScoreEngine.ts        # Discipline and performance grading
│   │   │   │   └── SmartTradeGuardian.ts # Pre-trade risk interception gates
│   │   │   ├── cron.ts                   # Background alert poller & cleanup jobs
│   │   │   ├── email.ts                  # Brevo / SMTP email dispatcher
│   │   │   ├── orderEngine.ts            # Persistent Limit & Stop-Loss matching engine
│   │   │   └── payment.ts                # Stripe payment intents and webhooks
│   │   ├── config.ts                     # Environment variable validation
│   │   └── index.ts                      # Express 5 server initialization & listener
│
├── docs/
│   ├── screenshots/                      # 16 High-Resolution 1920x1080 full-screen captures
│   └── videos/                           # End-to-end interactive demo walkthrough recordings
└── README.md                             # Comprehensive project documentation
```

---

## 🗄️ Database Schema & Storage Architecture

CoinNova uses an ACID-compliant PostgreSQL schema managed via Drizzle ORM:

```
+-----------------------------------------------------------------------------------+
|                                      users                                        |
| id (PK) | email | password_hash | role | two_factor_enabled | transaction_pin     |
| kyc_status | kyc_level | currency_preference | xp | level | is_blocked            |
+-----------------------------------------------------------------------------------+
       |                 |               |                |               |
       | 1:1             | 1:N           | 1:N            | 1:N           | 1:N
       v                 v               v                v               v
  +---------+      +----------+    +--------------+  +---------+   +---------------+
  | wallets |      | holdings |    | transactions |  | orders  |   | trade_journals|
  | balance |      | amount   |    | type, total  |  | limit   |   | notes         |
  | _usd    |      | avgPrice |    | status       |  | stopLoss|   | sentiment     |
  +---------+      +----------+    +--------------+  +---------+   +---------------+
```

### Key Relational Entities:
1. **`users`**: Central account identity with role (`user` | `admin`), 2FA secret, 6-digit hashed transaction PIN, failed PIN attempt counter, and temporary lockout timestamp (`pin_locked_until`).
2. **`wallets`**: Stores liquid collateral (`balance_usd`, numeric 18,8 precision) with user cascade deletes.
3. **`holdings`**: User crypto assets indexed on `(user_id, coin_id)` unique compound key.
4. **`orders`**: Active and historic Limit, Stop-Loss, and Take-Profit orders with target price, filled price, execution status (`open` | `filled` | `cancelled` | `expired`), and trading reason.
5. **`transactions`**: Immutable financial ledger capturing `buy`, `sell`, `deposit`, `withdraw`, and `transfer` events.
6. **`behavior_insights` & `behavior_history_daily`**: Stores computed FOMO scores, panic scores, discipline scores, habit radar dimensions, and personality archetype weights.
7. **`trading_replays` & `replay_transactions`**: Historical playback sessions storing timestamped cash balances, asset values, and AI grades.

---

## 📡 API Documentation

### 1. Market & Coin Data
* `GET /api/coins` — Fetches top cryptocurrency tickers, 24h price movements, volume, and market cap.
* `GET /api/coins/:id` — Retrieves comprehensive coin metadata, historical candlestick data, and technical indicators.
* `GET /api/coins/search?q=:query` — Searches coins by name or symbol.

### 2. Orders & Execution
* `POST /api/orders` — Submits a new Limit, Stop-Loss, or Take-Profit order. Collateral is verified and locked immediately.
  * *Body*: `{ coinId, symbol, type: "limit"|"stop_loss"|"take_profit", side: "buy"|"sell", targetPrice, amount, reason?, confidence? }`
* `GET /api/orders` — Returns all active orders for the authenticated user.
* `DELETE /api/orders/:id` — Cancels an open order and unlocks associated collateral.

### 3. Wallet, Deposits & P2P Transfers
* `GET /api/wallet` — Retrieves current wallet USD balance, converted INR balance, and total portfolio valuation.
* `POST /api/wallet/deposit` — Initializes a fiat deposit session via Stripe or Razorpay.
* `POST /api/wallet/transfer` — Executes an instant off-chain P2P crypto transfer to another user.
  * *Headers*: `x-transaction-pin: <6-digit-pin>`
  * *Body*: `{ recipientEmail, coinId, amount }`

### 4. AI Trading DNA & Diagnostics
* `GET /api/behavior/dna` — Computes the user's latest Decision DNA archetype distribution and Habit Radar metrics.
* `GET /api/behavior/mistakes` — Scans recent transactions for FOMO, panic selling, and revenge trading tendencies.
* `GET /api/replay/:id/critique` — Returns automated AI performance grading and critique for a completed trade replay.

### 5. Administration & Moderation
* `GET /api/admin/metrics` — Returns total platform users, aggregate 24h trading volume, and active orders.
* `GET /api/admin/users` — Paginated directory of platform users with KYC status, account status, and balances.
* `POST /api/admin/users/:id/block` — Suspends or reactivates a user account with a designated reason.
* `POST /api/admin/kyc/:id/review` — Approves or rejects a submitted KYC identity verification application.

---

## 🔐 Environment Variables

### Frontend (`client/.env`)
| Variable | Description | Example / Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the Express backend API | `http://localhost:3001` or `/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Public Stripe key for client-side card checkout | `pk_test_...` |

### Backend (`server/.env`)
| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Local port for Express API server | `3001` |
| `DATABASE_URL` | PostgreSQL connection URI (Neon / Supabase / Local) | `postgres://user:pass@ep-host.pooler.neon.tech/coinnova` |
| `JWT_SECRET` | Cryptographic secret for signing session tokens | `your-256-bit-secret` |
| `ADMIN_EMAIL` | Designated platform master administrator email | `admin@gmail.com` |
| `STRIPE_SECRET_KEY` | Secret key for Stripe payment intent creation | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | HMAC webhook secret for verifying Stripe events | `whsec_...` |
| `RAZORPAY_KEY_ID` | Razorpay API key identifier | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay API secret key for signature verification | `your_razorpay_secret` |
| `SMTP_HOST` | Host for transactional OTP email delivery (Brevo) | `smtp-relay.brevo.com` |
| `SMTP_USER` | SMTP username | `your-brevo-login` |
| `SMTP_PASS` | SMTP password / API master key | `your-brevo-smtp-key` |

---

## 🚀 Installation & Local Setup

Follow these steps to run the complete full-stack platform locally:

### 1. Clone Repository
```bash
git clone https://github.com/Aniket-Meshram-dev/CoinNova-Trading-Platform.git
cd CoinNova-Trading-Platform
```

### 2. Configure Backend Server
```bash
cd server
npm install

# Copy sample environment configuration
cp .env.example .env

# Edit .env and supply your DATABASE_URL and JWT_SECRET
# Run database schema bootstrap & seed admin user:
npm run dev
```
*The backend automatically runs `ensureOrdersTable()` and schema synchronization on startup at `http://localhost:3001`.*

### 3. Configure Frontend Client (New Terminal)
```bash
cd ../client
npm install

# Start Vite development server
npm run dev
```
*The terminal will be accessible at `http://localhost:8080` with proxy routing to port 3001.*

---

## 🚢 Production Deployment Guide

### ☁️ Frontend — Cloudflare Pages
1. Connect your GitHub repository to **Cloudflare Pages**.
2. **Build Settings**:
   * **Framework Preset**: `Vite`
   * **Build Command**: `npm run build`
   * **Build Output Directory**: `dist`
   * **Root Directory**: `client`
3. **Single Page Application Routing**: Ensure `200.html` or `404.html` fallback is present in `public/` (pre-configured) to allow client-side React Router navigation across `/dashboard`, `/coin/:id`, `/trading-dna`, etc.
4. **Environment Variables**: Set `VITE_API_URL` to your production backend URL.

### 🖥️ Backend — Render / Railway / Fly.io
1. Create a new **Web Service** pointing to the `server/` directory.
2. **Build Command**: `npm install && npm run build` (or `tsx src/index.ts` for direct execution).
3. **Start Command**: `npm start`
4. **Environment Variables**: Add `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `STRIPE_SECRET_KEY`, and `RAZORPAY_KEY_SECRET`.

---

## 🛡️ Security, PIN Architecture & Risk Controls

CoinNova implements a defense-in-depth security model:

```
[ Incoming Sensitive Action (Withdraw / P2P Transfer) ]
                         |
                         v
             [ Verify JWT Bearer Token ]
                         |
                         v
        [ Check User Lockout: pin_locked_until ]
                         |
      +------------------+------------------+
      | (If Locked)                         | (If Active)
      v                                     v
[ HTTP 423 Locked ]               [ Compare Bcrypt Hash ]
                                            |
                         +------------------+------------------+
                         | (Invalid PIN)                       | (Valid PIN)
                         v                                     v
            [ Increment Failed Attempts ]          [ Reset Attempts = 0 ]
            [ If Attempts >= 5 -> Lock 15m ]       [ Execute Atomic Settlement ]
```

1. **Cryptographic Transaction PIN**: High-risk financial operations (withdrawals and P2P transfers) require a secondary 6-digit Transaction PIN. The PIN is hashed using Bcrypt with a work factor of 10.
2. **Brute-Force Rate Limiting**: If an incorrect PIN is entered 5 times, the account is temporarily locked for 15 minutes (`pin_locked_until`), preventing automated credential stuffing.
3. **Time-Based One-Time Password (TOTP 2FA)**: Two-factor authentication can be enabled via standard authenticator apps (Google Authenticator, Authy) using RFC 6238-compliant TOTP secrets.
4. **SSRF & Input Guard**: All financial quantities and prices are validated with Zod schema guards to prevent negative value injections or integer overflows.

---

## 🧠 Challenges Faced & Engineering Learnings

### 1. Order Book Slippage & Balance Concurrency
* **Challenge**: When multiple limit orders execute simultaneously during high-volatility price spikes, race conditions could lead to double-spending or negative cash balances.
* **Solution**: Implemented transactional locking in PostgreSQL. Required collateral is deducted immediately upon order submission and marked as locked. Order execution runs inside an isolated SQL transaction that verifies collateral availability before balance debiting.

### 2. High-Frequency Market Data Synchronization
* **Challenge**: Binance WebSocket connections occasionally drop or hit rate limits when subscribed to dozens of ticker streams simultaneously.
* **Solution**: Engineered a connection pool manager in `binance.ts` that tracks active symbol subscriptions, batches updates with requestAnimationFrame debouncing, and automatically falls back to CoinGecko's REST polling if the WebSocket enters a disconnected state.

### 3. Real-Time Multi-Currency Valuation (USD vs INR)
* **Challenge**: Recalculating an entire portfolio (cash, holdings, past orders, and transaction history) across USD and INR without introducing floating-point arithmetic errors.
* **Solution**: Standardized all internal database storage in USD using high-precision `NUMERIC(18, 8)`. Created a centralized reactive `CurrencyStore` that dynamically calculates converted values using live forex rates, rounding exclusively at the presentation layer.

### 4. Deterministic Behavioral Bias Detection
* **Challenge**: Identifying subjective behavioral patterns like "FOMO" and "Revenge Trading" without relying solely on slow, non-deterministic LLM calls for every trade.
* **Solution**: Built a high-speed deterministic heuristic pipeline (`MistakeDetector.ts` and `PersonalityProfiler.ts`) that executes in `<5ms`. It evaluates mathematical thresholds (pump percentage, holding time, trade frequency) and reserves LLM inference for rich post-mortem coaching text.

---

## 🗺️ Future Improvements & Roadmap

- [x] Full-Stack Trading Terminal with live Binance WebSockets
- [x] Limit, Stop-Loss, Take-Profit, and Market Order Matching Engine
- [x] AI Trading DNA & Behavioral Habit Radar
- [x] Candlestick Trade Replay Simulator with AI Critique
- [x] Dual-Currency Digital Wallet (USD & INR) with Stripe & Razorpay
- [x] Instant P2P Internal Transfers with 6-Digit PIN Security
- [x] Executive Admin Control Center & Telemetry
- [ ] **Cross-Margin & Leverage Trading Engine** (Simulated 5x / 10x isolated margin)
- [ ] **Social Copy Trading Marketplace** (Follow top-graded AI Trading DNA profiles)
- [ ] **Native Mobile Application** (React Native iOS & Android companion)
- [ ] **TradingView Advanced Charting Library Integration** (Custom technical indicators)

---

## 📚 Documentation Index

| Document | Description |
|---|---|
| [LICENSE](./LICENSE) | MIT License — standard open-source license for the project |
| [docs/PRD.md](./docs/PRD.md) | Product Requirements — vision, scope, user stories, acceptance criteria, flowcharts |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | High-Level & Low-Level Design — system architecture, sequence diagrams, ERD, mini-ADRs |
| [docs/API.md](./docs/API.md) | Complete REST API Reference — all endpoints with schemas, responses, error codes |
| [docs/SECURITY.md](./docs/SECURITY.md) | Security Architecture — auth, PIN vault, RBAC matrix, threat model, responsible disclosure |
| [docs/TESTING.md](./docs/TESTING.md) | Test Plan & Edge Cases — testing strategy, edge-case matrix, how to run tests |
| [CHANGELOG.md](./CHANGELOG.md) | Version history — `[1.0.0]` production feature set + `[Unreleased]` roadmap items |

---

## 👤 Author & Contact

### **Aniket Meshram**
*Full-Stack Engineer & AI Systems Architect*

* **LinkedIn**: [linkedin.com/in/aniket-meshram-dev](https://www.linkedin.com/in/aniket-meshram-dev/)
* **GitHub**: [@Aniket-Meshram-dev](https://github.com/Aniket-Meshram-dev)
* **Project Repository**: [CoinNova-Trading-Platform](https://github.com/Aniket-Meshram-dev/CoinNova-Trading-Platform)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

<div align="center">

### ⭐ If this project helped you understand institutional trading or AI behavioral finance, consider giving it a star!

</div>
