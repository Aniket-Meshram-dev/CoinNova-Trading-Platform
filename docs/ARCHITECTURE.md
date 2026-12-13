# CoinNova — Architecture Document (HLD, LLD, DFD, ERD & Schema)

> **Product:** CoinNova — Cryptocurrency Trading Terminal & AI Behavioral Intelligence Ecosystem  
> **Version:** 1.0.0  
> **Source of Truth:** All diagrams and schema documentation are derived directly from the source code. No invented or unimplemented components are included.

---

## Table of Contents

1. [High-Level Design (HLD)](#1-high-level-design-hld)
2. [Low-Level Design (LLD) & Critical Flows](#2-low-level-design-lld--critical-flows)
3. [Data Flow Diagrams (DFD)](#3-data-flow-diagrams-dfd)
4. [Database ERD & Schema Documentation](#4-database-erd--schema-documentation)
5. [Key Architectural Decisions & Trade-offs (Mini-ADRs)](#5-key-architectural-decisions--trade-offs-mini-adrs)

---

## 1. High-Level Design (HLD)

### System Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientEdge["🌐 Client Layer — Cloudflare Pages Edge"]
        SPA["React 18 + Vite SPA"]
        Tailwind["Tailwind CSS + Glassmorphism UI"]
        Zustand["State Stores (DemoStore / AuthStore / CurrencyStore)"]
        WSClient["Binance WebSocket Client (price tickers)"]
    end

    subgraph EdgeGateway["🛡️ Network Security & Edge Routing"]
        CFCDN["Cloudflare CDN & DDoS Shield"]
        CorsGuard["CORS Whitelist & Security Headers"]
        RateLimit["Sliding Window Rate Limiter"]
    end

    subgraph APIServer["⚙️ Express REST & Middleware Pipeline"]
        JWTAuth["JWT Authentication Middleware"]
        PinGuard["6-Digit PIN Vault Guard (bcryptjs + lockout)"]
        InputVal["Zod Schema Validation Middleware"]
        CurrencyMid["Multi-Currency Converter Middleware (USD/INR)"]
    end

    subgraph CoreEngines["⚡ Core Financial & AI Engines"]
        OrderEngine["Order Matching Engine (Limit / Stop-Loss / Take-Profit)"]
        TradeGuardian["Smart Trade Guardian (Pre-trade Risk Check)"]
        DNAEngine["Behavioral DNA Engine (MistakeDetector / PersonalityProfiler / ConfidenceCalibrator / ScoreEngine)"]
        ReplayEngine["Trade Replay Engine"]
        CronEngine["Background Cron (Price Alert Poller)"]
    end

    subgraph DataStorage["🗄️ Persistence Layer"]
        Postgres[("(PostgreSQL Database)")]
        Drizzle["Drizzle ORM Engine & Schema"]
        PriceCache[("(In-Memory Price Cache, 10s TTL)")]
    end

    subgraph ExternalServices["🔌 External Integrations"]
        BinanceAPI["Binance REST API (prices, depth, trades)"]
        BinanceWS["Binance WebSocket (live tickers)"]
        CoinGecko["CoinGecko REST (price fallback)"]
        StripeGW["Stripe Checkout API (USD deposits)"]
        RazorpayGW["Razorpay API (INR deposits)"]
        BrevoEmail["Brevo / Nodemailer (OTP & transactional email)"]
        GroqAI["Groq LLM (AI chat, replay critique, behavior explanation)"]
    end

    SPA --> CFCDN --> CorsGuard --> RateLimit
    RateLimit --> JWTAuth --> PinGuard --> InputVal --> CurrencyMid
    CurrencyMid --> CoreEngines

    OrderEngine <--> PriceCache
    OrderEngine --> Postgres
    DNAEngine --> Postgres
    ReplayEngine --> Postgres
    CronEngine --> Postgres

    CoreEngines <--> Drizzle <--> Postgres
    WSClient <--> BinanceWS
    OrderEngine <--> BinanceAPI
    OrderEngine -.-> CoinGecko
    APIServer <--> StripeGW
    APIServer <--> RazorpayGW
    APIServer <--> BrevoEmail
    APIServer <--> GroqAI
```

### Technology Stack

| Domain | Technology | Purpose |
|--------|-----------|---------|
| **Frontend Framework** | React 18 + Vite | Single Page Application |
| **Language** | TypeScript | Strict type safety across client, API, and database |
| **Styling** | Tailwind CSS + Glassmorphism | Dark neon palette, glass cards |
| **State Management** | Zustand + TanStack Query v5 | Demo/Auth/Currency stores + async server cache |
| **Data Visualization** | Recharts | Candlestick charts, behavioral radar plots |
| **Real-Time Data** | Binance WebSockets | Sub-second price tickers |
| **Market Data Fallback** | CoinGecko REST | Price fallback for order engine |
| **Backend Runtime** | Node.js + Express | REST API and service engine |
| **Database & ORM** | PostgreSQL + Drizzle ORM | ACID-compliant relational persistence |
| **Security & Auth** | JWT + bcryptjs | Stateless JWT tokens, salted password hashing |
| **Transaction Security** | 6-Digit PIN Vault | bcrypt PIN, 5 attempts → 15min lockout |
| **Fiat Payments** | Stripe + Razorpay | USD cards + Indian UPI/Netbanking |
| **Email & OTP** | Brevo / Nodemailer | Transactional verification codes |
| **AI** | Groq SDK | AI chat, replay critique, behavior explanation |
| **Hosting** | Cloudflare Pages + Render | Static CDN + auto-scaling backend |

---

## 2. Low-Level Design (LLD) & Critical Flows

### 2.1 Order Matching & Collateral Locking Lifecycle

**Sequence Diagram:**

```mermaid
sequenceDiagram
    participant U as Trader (User)
    participant API as Express API
    participant Auth as JWT Auth Middleware
    participant Pin as PIN Guard Middleware
    participant DB as PostgreSQL (Drizzle)
    participant OE as Order Engine Service
    participant Price as Price Cache (Binance/CoinGecko)

    U->>API: POST /orders {type, side, targetPrice, amount}
    API->>Auth: Verify JWT (cookie or Bearer)
    Auth-->>API: Valid user + role
    API->>Pin: Verify 6-digit Transaction PIN
    Pin->>DB: Check pin_locked_until, attempts
    DB-->>Pin: PIN valid / not locked
    Pin-->>API: Authorized
    API->>DB: BEGIN TRANSACTION
    DB-->>API: Transaction started
    
    alt Side == buy
        API->>DB: SELECT wallet.balance_usd FOR UPDATE
        DB-->>API: Current balance
        alt balance >= amount × targetPrice
            API->>DB: UPDATE wallet SET balance_usd = balance_usd - total
            DB-->>API: Collateral locked
        else
            API->>DB: ROLLBACK
            DB-->>API: Rolled back
            API-->>U: 400 Insufficient wallet balance
        end
    else Side == sell
        API->>DB: SELECT holdings.amount FOR UPDATE
        DB-->>API: Current holdings
        alt holdings >= amount
            API->>DB: UPDATE holdings SET amount = amount - X
            DB-->>API: Crypto escrowed
        else
            API->>DB: ROLLBACK
            DB-->>API: Rolled back
            API-->>U: 400 Insufficient holdings
        end
    end
    
    API->>DB: INSERT orders (status = 'open')
    DB-->>API: Order created (orderId)
    API->>DB: COMMIT
    DB-->>API: Committed
    
    API-->>U: 200 {message, orderId}
    
    API->>OE: checkAndExecuteOrders() (async, 10s loop)
    loop Every 10 seconds
        OE->>Price: fetchLivePrice(symbol, coinId)
        Price-->>OE: Current price (cache → Binance → CoinGecko)
        OE->>DB: SELECT orders WHERE status = 'open'
        DB-->>OE: Open orders
        
        alt Price triggers order condition
            OE->>DB: BEGIN TRANSACTION
            OE->>DB: UPDATE orders SET status='filled', filled_at=now()
            OE->>DB: UPDATE wallet OR holdings (settle)
            OE->>DB: INSERT transactions (type=buy/sell, status='completed')
            OE->>DB: COMMIT
            DB-->>OE: Order filled atomically
        else
            Note over OE, DB: Order remains open
        end
    end
```

**Key Race Condition Prevention:**
- All balance/holding checks and mutations occur within a single `db.transaction()` block
- Buy orders lock USD collateral at placement time; sell orders lock crypto holdings at placement time
- Cancellation refunds the exact locked amount atomically
- Order execution re-verifies the order is still `open` before filling (prevents double-fill)

### 2.2 Real-Time Price Feed & Caching/Fallback Pipeline

**Sequence Diagram:**

```mermaid
sequenceDiagram
    participant Client as Frontend (Binance WS)
    participant API as Express Backend
    participant Cache as In-Memory Map (10s TTL)
    participant Binance as Binance REST API
    participant CoinGecko as CoinGecko REST API
    participant OE as Order Engine

    Client->>Binance: wss://stream.binance.com:9443/stream?streams=...
    Binance-->>Client: Live ticker stream (<symbol>@ticker)
    Client->>Client: usePrices.setPrice(symbol, price)
    
    OE->>Cache: Check priceCache[symbol] (timestamp < 10s?)
    alt Cache hit
        Cache-->>OE: Return cached price
    else Cache miss / expired
        OE->>Binance: GET /api/v3/ticker/price?symbol=SYMBOLUSDT
        alt Binance OK
            Binance-->>OE: Price
            OE->>Cache: Store price + timestamp
        else Binance fail / timeout
            OE->>CoinGecko: GET /api/v3/simple/price?ids=coinId&vs_currencies=usd
            alt CoinGecko OK
                CoinGecko-->>OE: Price
                OE->>Cache: Store price + timestamp
            else Both fail
                OE-->>OE: Return null (order skipped this cycle)
            end
        end
    end
```

**Cache TTL:** 10 seconds (`priceCache = new Map<symbol, { price, timestamp }>()`)

### 2.3 Dual-Mode Frontend State (Demo vs Live)

**Flowchart:**

```mermaid
flowchart TD
    AppInit["App Initialization<br/>AuthInitializer component"]
    
    AppInit --> CheckAuth{"isAuthenticated()<br/>(JWT in localStorage)"}
    
    CheckAuth -->|No| ResetDemo["resetDemo()<br/>Reset client-side demo store<br/>$100,000 virtual USD"]
    CheckAuth -->|Yes| FetchMe["fetchMe() → syncAll()<br/>Load live user state from backend"]
    
    ResetDemo --> ConnectWS["connectPrices([btc, eth, sol, ...])<br/>Binance WebSocket ticker"]
    FetchMe --> ConnectWS
    
    ConnectWS --> DemoStore["demoStore (Zustand)<br/>persisted: coinnova-demo-storage"]
    ConnectWS --> AuthStore["authStore (Zustand, persisted)<br/>persisted: coinnova-auth-storage<br/>stores: user, mode"]
    
    DemoStore --> Facade["useDemo() facade<br/>delegates to demoStore OR authStore<br/>based on auth.mode"]
    AuthStore --> Facade
    
    Facade --> ModeSwitch{"auth.mode ==='live'?"}
    
    ModeSwitch -->|Yes| LivePath["Live operations<br/>→ Backend API calls<br/>→ JWT auth headers<br/>→ Persistent server state"]
    ModeSwitch -->|No| DemoPath["Demo operations<br/>→ Client-side Zustand<br/>→ $100k virtual balance<br/>→ Order simulation via checkOrders()"]
    
    LivePath --> UI["React Components<br/>(Dashboard, Wallet, Trading, etc.)"]
    DemoPath --> UI
    
    CurrencyStore["currencyStore (Zustand)<br/>USD / INR toggle<br/>rate from exchangerate-api.com<br/>presentation-layer conversion only"] --> UI
    
    style Facade fill:#8b5cf6,color:#fff
    style LivePath fill:#3b82f6,color:#fff
    style DemoPath fill:#10b981,color:#fff
```

**USD/INR Conversion Strategy:**
- All monetary values stored in PostgreSQL as `NUMERIC(18, 8)` in **USD canonical**
- `currencyStore` maintains `rate` (1 USD = X INR, fetched from `exchangerate-api.com`)
- Conversion happens at the **presentation layer only**: `convert(amount) = amount × rate` (INR) or `amount` (USD)
- No INR column in database; `currency_preference` stored on `users` table


### 2.4 AI Trading DNA Behavioral Pipeline

**Sequence Diagram:**

```mermaid
sequenceDiagram
    participant U as Trader
    participant API as Express API
    participant BA as Behavior Scan Route
    participant MD as MistakeDetector
    participant PR as PatternRecognizer
    participant CC as ConfidenceCalibrator
    participant PP as PersonalityProfiler
    participant SE as ScoreEngine
    participant PE as PredictionEngine
    participant STG as SmartTradeGuardian
    participant RE as ReplayEngine
    participant DB as PostgreSQL
    participant Groq as Groq LLM

    U->>API: POST /behavior/scan
    API->>DB: SELECT transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 200
    DB-->>API: Raw transactions (max 200)
    
    alt tradeCount < 2
        API-->>U: 400 "Make at least 2 buy/sell trades"
    else tradeCount >= 2
        BA->>MD: detectMistakes(txs)
        MD-->>BA: Mistake results (fomo_buy, panic_sell, etc.)
        
        BA->>PR: recognizePatterns(txs)
        PR-->>BA: Win rates, hourly activity, best/worst assets
        
        BA->>CC: calibrateConfidence(txs)
        CC-->>BA: Calibration buckets, overconfidence index
        
        BA->>PP: profilePersonality(txs)
        PP-->>BA: 6-archetype trait distribution (momentum, swing, etc.)
        
        BA->>SE: generateTradingDNA(txs, mistakes, patterns)
        SE-->>BA: behaviorScore, radarValues, grade (A+ to F)
        
        BA->>PE: generatePredictions(txs, mistakes)
        PE-->>BA: Behavior probability predictions
        
        BA->>DB: INSERT behavior_history_daily (score, grade, personality, radarValues)
        DB-->>BA: Saved snapshot
        
        API-->>U: 200 {scoreData, grade, personality, mistakes, patterns, calibration, predictions, tradeCount}
    end
    
    U->>API: POST /behavior/guardian {type, coinId, amount, price, confidence}
    API->>DB: SELECT transactions WHERE user_id = ?
    DB-->>API: Historical transactions
    API->>STG: validateTrade(proposed, txs)
    STG-->>API: GuardianResult (passed, isSafe, riskScore, warnings)
    API-->>U: 200 GuardianResult
    
    U->>API: POST /ai/explain-behavior {scoreData, grade, personality, mistakes, ...}
    API->>Groq: LLM prompt (deterministic payload + question)
    Groq-->>API: Plain-English explanation
    API-->>U: 200 {explanation}
    
    U->>API: POST /replay/save {coinId, difficulty, trades[], ...}
    API->>DB: INSERT trading_replays + replay_transactions [+ replay_reviews]
    DB-->>API: Saved replay session
    API-->>U: 201 {replay, review}
```

**6 Behavioral Archetypes:**
`momentum` | `long_term` | `swing` | `emotional` | `technical` | `fundamental`

**Mistake Categories:**
`fomo_buy` | `panic_sell` | `early_exit` | `long_hold_loser` | `overtrading` | `high_confidence_loss` | `consecutive_same_coin`

---

## 3. Data Flow Diagrams (DFD)

### Level 0 DFD — System Context

```mermaid
flowchart TD
    Trader[("Retail / Paper Trader")]
    Admin[("Platform Administrator")]
    Guest[("Guest / Demo User")]
    
    subgraph CoinNova["CoinNova Trading Platform"]
        direction TB
        Client["Client SPA (React + Zustand)"]
        API["Express REST API"]
        DB[("(PostgreSQL)")]
    end
    
    Trader --> Client
    Guest --> Client
    Admin --> Client
    
    Client <--> API
    API <--> DB
    
    API -.-> Binance[("Binance API / WebSocket")]
    API -.-> CoinGecko[("CoinGecko API")]
    API -.-> Stripe[("Stripe")]
    API -.-> Razorpay[("Razorpay")]
    API -.-> Brevo[("Brevo Email")]
    API -.-> Groq[("Groq AI")]
```

### Level 1 DFD — Process Decomposition

```mermaid
flowchart TD
    subgraph External["External Entities"]
        T[Trader]
        A[Admin]
        G[Guest]
        B[Binance]
        C[CoinGecko]
        S[Stripe]
        R[Razorpay]
        E[Brevo Email]
        Q[Groq AI]
    end
    
    subgraph Processes["Processes"]
        P1["P1: Authentication & Session"]
        P2["P2: Market Data & Terminal"]
        P3["P3: Order Matching Engine"]
        P4["P4: Wallet & Fiat Payments"]
        P5["P5: P2P Transfer (PIN Vault)"]
        P6["P6: AI Trading DNA & Replay"]
        P7["P7: Admin Portal & Moderation"]
        P8["P8: Price Alerts (Cron)"]
    end
    
    subgraph DataStores["Data Stores"]
        DS1[("(users)")]
        DS2[("(wallets)")]
        DS3[("(holdings)")]
        DS4[("(transactions)")]
        DS5[("(orders)")]
        DS6[("(behavior_* tables)")]
        DS7[("(trading_replays)")]
        DS8[("(alerts, watchlist, notifications)")]
    end
    
    T --> P1
    G --> P1
    A --> P1
    P1 <--> DS1
    
    T --> P2
    G --> P2
    P2 -.-> B
    P2 -.-> C
    P2 <--> DS8
    
    T --> P3
    G --> P3
    P3 -.-> B
    P3 -.-> C
    P3 <--> DS5
    P3 <--> DS2
    P3 <--> DS3
    P3 <--> DS4
    
    T --> P4
    G --> P4
    P4 -.-> S
    P4 -.-> R
    P4 <--> DS2
    P4 <--> DS4
    P4 -.-> E
    
    T --> P5
    G --> P5
    P5 <--> DS2
    P5 <--> DS4
    
    T --> P6
    P6 <--> DS6
    P6 <--> DS7
    P6 -.-> Q
    
    A --> P7
    P7 <--> DS1
    P7 <--> DS2
    P7 <--> DS4
    P7 <--> DS5
    
    P8 -.-> B
    P8 <--> DS8
    P8 -.-> E
    
    style External fill:#e2e8f0,color:#1e293b
    style Processes fill:#dbeafe,color:#1e40af
    style DataStores fill:#fef3c7,color:#92400e
```

**Data Flow Descriptions:**

| Process | Inputs | Outputs | Data Stores |
|---------|--------|---------|-------------|
| **P1: Authentication** | Register/Login credentials, OTP codes, Google OAuth | JWT session, `coinnova_session` cookie | `users` |
| **P2: Market Data** | Coin queries, OHLCV requests, chart intervals | Price data, order book, news | `watchlist`, `alerts` |
| **P3: Order Matching** | Order placement (limit/SL/TP), cancellation requests | Filled orders, settled balances | `orders`, `wallets`, `holdings`, `transactions` |
| **P4: Wallet & Payments** | Deposit amounts, withdrawal requests, webhook events | Balance updates, transaction records | `wallets`, `transactions` |
| **P5: P2P Transfer** | Sender, recipient email, amount, 6-digit PIN | Transferred funds, dual transaction records | `wallets`, `transactions` |
| **P6: AI DNA & Replay** | Trade history, replay sessions, journal entries | Behavior scores, grades, AI critiques | `behavior_*`, `trading_replays`, `replay_reviews` |
| **P7: Admin Portal** | User management, KYC reviews, withdrawal approvals | Blocked/unblocked users, approved/rejected withdrawals | All tables (read) |
| **P8: Price Alerts** | Cron trigger (1 min), user alerts | Triggered alerts, email notifications | `alerts` |

---

## 4. Database ERD & Schema Documentation

### 4.1 Entity-Relationship Diagram (Mermaid erDiagram)

```mermaid
erDiagram
    users ||--o{ wallets : owns
    users ||--o{ holdings : holds
    users ||--o{ transactions : initiates
    users ||--o{ watchlist : watches
    users ||--o{ alerts : creates
    users ||--o{ aiChats : starts
    users ||--o{ otpCodes : receives
    users ||--o{ tradingReplays : runs
    users ||--o{ tradeJournals : writes
    users ||--o{ behaviorAnalysis : generates
    users ||--o{ portfolioHealthHistory : generates
    users ||--o{ behaviorInsights : produces
    users ||--o{ achievements : earns
    users ||--o{ behaviorHistoryDaily : records
    users ||--o{ notifications : receives
    users ||--o{ orders : places
    users ||--o{ referrals : refers
    users ||--o{ referrals : referred_by
    

    users {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        boolean email_verified
        boolean two_factor_enabled
        text two_factor_secret
        text transaction_pin
        numeric transaction_pin_attempts
        timestamp pin_locked_until
        varchar currency_preference
        numeric xp
        numeric level
        kyc_status_enum kyc_status
        integer kyc_level
        varchar kyc_document_type
        text kyc_document_number
        varchar kyc_full_name
        varchar kyc_dob
        varchar kyc_country
        timestamp kyc_submitted_at
        timestamp kyc_reviewed_at
        text kyc_rejection_reason
        varchar referral_code UK
        uuid referred_by FK
        boolean is_blocked
        text block_reason
        timestamp blocked_at
        role_enum role
        timestamp created_at
    }
    
    wallets {
        uuid id PK
        uuid user_id FK
        numeric balance_usd "NUMERIC(18,8)"
    }
    
    holdings {
        uuid id PK
        uuid user_id FK
        varchar coin_id
        varchar symbol
        varchar name
        text image
        numeric amount "NUMERIC(18,8)"
        numeric avg_price "NUMERIC(18,8)"
    }

    transactions {
        uuid id PK
        uuid user_id FK
        tx_type_enum type
        varchar coin_id
        varchar symbol
        numeric amount "NUMERIC(18,8)"
        numeric price "NUMERIC(18,8)"
        numeric total "NUMERIC(18,8)"
        tx_status_enum status
        text to_dest
        text stripe_session_id
        varchar reason
        integer confidence
        timestamp created_at
    }

    orders {
        uuid id PK
        uuid user_id FK
        varchar coin_id
        varchar symbol
        order_type_enum type
        order_side_enum side
        numeric target_price "NUMERIC(18,8)"
        numeric amount "NUMERIC(18,8)"
        numeric total "NUMERIC(18,8)"
        order_status_enum status
        numeric filled_price "NUMERIC(18,8)"
        varchar reason
        integer confidence
        timestamp created_at
        timestamp filled_at
        timestamp cancelled_at
    }

    tradingReplays {
        uuid id PK
        uuid user_id FK
        varchar coin_id
        varchar symbol
        varchar difficulty
        numeric start_capital "NUMERIC(18,8)"
        numeric final_balance "NUMERIC(18,8)"
        numeric user_return "NUMERIC(18,8)"
        numeric buy_and_hold_return "NUMERIC(18,8)"
        integer total_trades
        numeric win_rate "NUMERIC(18,8)"
        numeric max_drawdown "NUMERIC(18,8)"
        numeric average_holding_time "NUMERIC(18,8)"
        integer replay_duration
        timestamp created_at
    }
    
    replayTransactions {
        uuid id PK
        uuid replay_id FK
        bigint timestamp
        varchar action
        numeric price "NUMERIC(18,8)"
        numeric quantity "NUMERIC(18,8)"
        numeric cash_balance "NUMERIC(18,8)"
        numeric portfolio_value "NUMERIC(18,8)"
    }
    
    replayReviews {
        uuid id PK
        uuid replay_id FK
        text critique
        varchar ai_grade "VARCHAR(5)"
        varchar prompt_version
        timestamp created_at
    }
    
    tradeJournals {
        uuid id PK
        uuid user_id FK
        uuid transaction_id FK
        text notes
        varchar sentiment "VARCHAR(50)"
        timestamp created_at
    }
    
    behaviorAnalysis {
        uuid id PK
        uuid user_id FK
        text summary
        integer fomo_score
        integer panic_score
        integer discipline_score
        text fomo_explanation
        text panic_explanation
        text discipline_explanation
        text top_strength
        text top_weakness
        json advice
        varchar prompt_version
        timestamp created_at
    }
    
    portfolioHealthHistory {
        uuid id PK
        uuid user_id FK
        integer overall_score
        integer diversification_score
        integer stability_score
        integer quality_score
        integer concentration_score
        json strengths
        json weaknesses
        json recommendations
        json metrics
        timestamp created_at
    }
    
    behaviorInsights {
        uuid id PK
        uuid user_id FK
        integer behavior_score
        integer fomo_score
        integer panic_score
        integer discipline_score
        integer confidence_accuracy
        json patterns
        json mistakes
        json calibration
        json personality
        json ai_coaching
        varchar ai_version
        integer trade_count
        timestamp created_at
    }

    achievements {
        uuid id PK
        uuid user_id FK
        varchar title
        text description
        varchar unlock_rule
        boolean unlocked
        timestamp unlocked_at
        integer progress_percentage
        timestamp created_at
    }

    behaviorHistoryDaily {
        uuid id PK
        uuid user_id FK
        integer behavior_score
        json radar_values
        varchar personality "VARCHAR(50)"
        varchar grade "VARCHAR(5)"
        json strengths
        json weaknesses
        integer trend
        timestamp timestamp
    }

    notifications {
        uuid id PK
        uuid user_id FK
        notification_type_enum type
        varchar title "VARCHAR(255)"
        text message
        boolean read
        text link
        json data
        timestamp created_at
    }

    otpCodes {
        uuid id PK
        uuid user_id FK
        varchar code "VARCHAR(6)"
        otp_type_enum type
        timestamp expires_at
        boolean used
        timestamp created_at
    }

    aiChats {
        uuid id PK
        uuid user_id FK
        varchar role "VARCHAR(20)"
        text content
        timestamp created_at
    }

    watchlist {
        uuid id PK
        uuid user_id FK
        varchar coin_id
    }

    alerts {
        uuid id PK
        uuid user_id FK
        varchar coin_id
        varchar symbol
        alert_direction_enum direction
        numeric price "NUMERIC(18,8)"
        boolean active
        timestamp created_at
    }

    referrals {
        uuid id PK
        uuid referrer_id FK
        uuid referred_user_id FK
        referral_status_enum status
        numeric reward_amount "NUMERIC(18,8)"
        boolean claimed
        timestamp created_at
    }

    tradingReplays ||--o{ replayTransactions : contains
    tradingReplays ||--o{ replayReviews : reviewed_by
    transactions ||--o{ tradeJournals : journaled
```

### 4.2 Table-by-Table Documentation

| Table | Description | Key Columns | PK | FKs | Indexes / Constraints |
|-------|-------------|-------------|-----|-----|----------------------|
| `users` | Central account identity with auth, PIN, KYC, role, and referral data | `id`, `email`, `password_hash`, `role`, `transaction_pin`, `kyc_status`, `kyc_level`, `is_blocked` | `id` (UUID) | `referred_by → users.id` | `email` unique; `referral_code` unique |
| `wallets` | Liquid USD collateral balance (NUMERIC 18,8) | `user_id`, `balance_usd` | `id` (UUID) | `user_id → users.id` (cascade) | `user_id` unique |
| `holdings` | User crypto asset positions with average cost basis | `user_id`, `coin_id`, `symbol`, `amount`, `avg_price` | `id` (UUID) | `user_id → users.id` (cascade) | Unique `(user_id, coin_id)` |
| `transactions` | Immutable financial ledger (buy/sell/deposit/withdraw/transfer) | `user_id`, `type`, `coin_id`, `amount`, `price`, `total`, `status` | `id` (UUID) | `user_id → users.id` (cascade) | `type` enum; `status` enum |
| `orders` | Limit / stop-loss / take-profit orders with collateral lock | `user_id`, `coin_id`, `type`, `side`, `target_price`, `amount`, `total`, `status` | `id` (UUID) | `user_id → users.id` (cascade) | Indexes on `user_id`, `status`, `coin_id` |
| `trading_replays` | Saved trade replay sessions with performance metrics | `user_id`, `coin_id`, `difficulty`, `start_capital`, `win_rate`, `max_drawdown` | `id` (UUID) | `user_id → users.id` (cascade) | |
| `replay_transactions` | Step-by-step replay execution states | `replay_id`, `timestamp`, `action`, `price`, `quantity`, `cash_balance`, `portfolio_value` | `id` (UUID) | `replay_id → trading_replays.id` (cascade) | |
| `replay_reviews` | AI-generated critique and grade for a replay | `replay_id`, `critique`, `ai_grade`, `prompt_version` | `id` (UUID) | `replay_id → trading_replays.id` (cascade) | |
| `trade_journals` | Psychological trade journal entries linked to transactions | `user_id`, `transaction_id`, `notes`, `sentiment` | `id` (UUID) | `user_id → users.id` (cascade); `transaction_id → transactions.id` (cascade) | |
| `behaviorAnalysis` | AI journal analysis results (FOMO/panic/discipline scores) | `user_id`, `fomo_score`, `panic_score`, `discipline_score`, `advice` (JSON) | `id` (UUID) | `user_id → users.id` (cascade) | |
| `portfolioHealthHistory` | Portfolio health snapshots (diversification, stability, quality, concentration) | `user_id`, `overall_score`, `diversification_score`, `metrics` (JSON) | `id` (UUID) | `user_id → users.id` (cascade) | |
| `behaviorInsights` | Full behavioral intelligence results (patterns, mistakes, personality) | `user_id`, `behavior_score`, `patterns` (JSON), `personality` (JSON) | `id` (UUID) | `user_id → users.id` (cascade) | |
| `achievements` | User achievement/unlock tracking | `user_id`, `title`, `unlock_rule`, `unlocked`, `progress_percentage` | `id` (UUID) | `user_id → users.id` (cascade) | |
| `behaviorHistoryDaily` | Daily behavioral snapshot with grade and radar values | `user_id`, `behavior_score`, `radar_values` (JSON), `personality`, `grade`, `trend` | `id` (UUID) | `user_id → users.id` (cascade) | |
| `notifications` | In-app user notifications (trade, alert, deposit, withdraw, security, system) | `user_id`, `type`, `title`, `message`, `read` | `id` (UUID) | `user_id → users.id` (cascade) | Index on `user_id`, `read` |
| `otpCodes` | 6-digit OTP codes for email verification, 2FA, PIN setup/reset | `user_id`, `code`, `type`, `expires_at`, `used` | `id` (UUID) | `user_id → users.id` (cascade) | `type` enum |
| `aiChats` | AI chat message history | `user_id`, `role`, `content` | `id` (UUID) | `user_id → users.id` (cascade) | |
| `watchlist` | User-curated coin watchlist | `user_id`, `coin_id` | `id` (UUID) | `user_id → users.id` (cascade) | Unique `(user_id, coin_id)` |
| `alerts` | User price alerts (above/below threshold) | `user_id`, `coin_id`, `direction`, `price`, `active` | `id` (UUID) | `user_id → users.id` (cascade) | Indexes on `user_id`, `coin_id`, `active` |
| `referrals` | Referral program tracking with rewards | `referrer_id`, `referred_user_id`, `status`, `reward_amount`, `claimed` | `id` (UUID) | `referrer_id → users.id`; `referred_user_id → users.id` | Indexes on `referrer_id`, `referred_user_id` |

**Enums:**
- `role`: `user`, `admin`
- `tx_type`: `buy`, `sell`, `deposit`, `withdraw`, `transfer`
- `tx_status`: `completed`, `pending`, `failed`
- `alert_direction`: `above`, `below`
- `otp_type`: `email_verification`, `password_reset`, `two_factor`, `pin_setup`, `pin_reset`, `email_change`
- `kyc_status`: `unverified`, `pending`, `verified`, `rejected`
- `referral_status`: `pending`, `completed`, `expired`
- `notification_type`: `trade`, `alert`, `deposit`, `withdraw`, `security`, `system`
- `order_type`: `limit`, `stop_loss`, `take_profit`
- `order_side`: `buy`, `sell`
- `order_status`: `open`, `filled`, `cancelled`, `expired`

**Note:** Two enum types are commented out in `schema.ts` (lines 55-56): `currency_pref` (USD/INR) and `difficulty` (beginner/intermediate/advanced). They are defined in code but not active in the database.

---

## 5. Key Architectural Decisions & Trade-offs (Mini-ADRs)

### ADR-01: Deterministic Heuristics + LLM vs Pure LLM for Trading DNA

**Decision:** Use deterministic heuristics (MistakeDetector, PatternRecognizer, ConfidenceCalibrator, PersonalityProfiler, ScoreEngine) for all calculations, with Groq LLM used **only** for explanation/critique generation (not calculation).

**Rationale:**
- Behavioral scores, grades, and mistake detection must be reproducible and auditable
- Pure LLM outputs are non-deterministic and cannot be trusted for financial scoring
- LLM is used for natural language explanations of deterministic data (`/ai/explain-behavior`, `/ai/replay-review`)

**Trade-off:** Less "magic" AI feel, but higher reliability, debuggability, and regulatory defensibility.

---

### ADR-02: PostgreSQL Transactions vs In-Memory Balances

**Decision:** All financial mutations (wallet debits/credits, holding escrow, order placement/execution) use `db.transaction()` with row-level locking via `SELECT ... FOR UPDATE` patterns.

**Rationale:**
- Prevents double-spend and negative balances under concurrent requests
- ACID compliance ensures atomic collateral lock/refund
- In-memory balances would be lost on restart and unscalable across instances

**Trade-off:** Higher database load and latency vs in-memory caching; mitigated by 10-second order engine polling and connection pooling via Neon serverless.

---

### ADR-03: USD Canonical Storage vs Multi-Currency Columns

**Decision:** All monetary values stored as `NUMERIC(18, 8)` in **USD only**. USD/INR conversion happens at the presentation layer via `currencyStore`.

**Rationale:**
- Single source of truth eliminates currency conversion drift
- `NUMERIC(18, 8)` provides sufficient precision for crypto (8 decimal places) and fiat
- Presentation-layer conversion allows instant USD/INR toggle without DB migrations

**Trade-off:** Every read requires conversion; exchange rate fetched from external API with fallback to 83.5.

---

### ADR-04: Dual-Mode State (demoStore vs authStore)

**Decision:** Client-side Zustand store facade (`demo.ts`) delegates to either `demoStore` (isolated, $100k virtual, client-persisted) or `authStore` (backend-synced, JWT-authenticated).

**Rationale:**
- Zero-risk paper trading without backend accounts
- Seamless switching between demo and live modes
- Demo state resets on page refresh (`resetDemo()` in `AuthInitializer`)

**Trade-off:** State duplication between stores; demo trades don't persist to backend.

---

### ADR-05: Stripe Webhook vs Razorpay Client-Side Verify

**Decision:** Stripe uses server-side webhook verification at `/wallet/webhook` (`stripe-signature` HMAC). Razorpay uses client-side signature verification only (`/razorpay/verify`), with no server-side webhook route.

**Rationale:**
- Stripe webhooks provide reliable async payment confirmation
- Razorpay integration simplified for demo/local development (accepts verification if secret not configured)

**Trade-off:** Razorpay deposits are vulnerable to client-side tampering if secret not configured; production should implement server-side Razorpay webhooks.

---

### ADR-06: Email OTP vs TOTP Authenticator App

**Decision:** Two-factor authentication uses email-delivered 6-digit OTP (`two_factor` otp type). The `two_factor_secret` column exists in `users` schema but no TOTP generation/verification logic was found in audited routes.

**Rationale:**
- Email OTP is simpler to implement and doesn't require users to install authenticator apps
- Reuses existing OTP infrastructure (`otpCodes` table, Brevo email service)

**Trade-off:** Less secure than TOTP (email can be compromised); `two_factor_secret` column is unused dead schema.

---

### ADR-07: In-Memory Price Cache with External Fallback

**Decision:** Order engine uses `Map<symbol, { price, timestamp }>` with 10s TTL, falling back to Binance REST then CoinGecko REST.

**Rationale:**
- Sub-second price checks without external API calls on every cycle
- Fallback chain ensures order execution continues during exchange outages

**Trade-off:** Cache is per-instance (not shared); 10s polling interval means orders may fill up to 10s after trigger.