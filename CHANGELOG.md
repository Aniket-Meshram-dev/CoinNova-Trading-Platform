# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelard.com/).

## [1.0.0] - 2026-01-13

### Added
- **Trading Terminal**: Institutional-grade cryptocurrency trading terminal with Limit, Stop-Loss, and Market orders
- **Order Matching Engine**: Persistent PostgreSQL + in-memory cached matching engine with atomic collateral lock/refund
- **AI Trading DNA**: Behavioral intelligence suite (MistakeDetector, PatternRecognizer, ConfidenceCalibrator, PersonalityProfiler, ScoreEngine, SmartTradeGuardian, PredictionEngine, ReplayEngine)
- **Multi-Currency Wallet**: USD canonical ledger (NUMERIC 18,8) with USD/INR toggle at presentation layer
- **Dual Fiat Gateways**: Stripe (USD) + Razorpay (INR) with HMAC signature verification
- **P2P Crypto Transfer**: Instant off-chain atomic ledger settlement with 6-digit Transaction PIN vault
- **Trade Journal**: Psychological journal entries with sentiment tagging (FOMO, Greed, Fear, Calm, Revenge)
- **Price Alerts**: Configurable threshold triggers (above/below) with 1-minute cron poller and email notification
- **Tiered KYC**: Tier 1 ($500/day withdrawal limit) + Tier 2 (unlimited) with admin verification queue
- **Admin Portal**: Platform telemetry, user moderation, KYC approval/reject, withdrawal approve/reject, referral analytics
- **Referral Program**: Referral code generation, reward claiming, analytics (total referrals, conversion rate, top referrers)
- **Trade Replay Simulator**: Candle-by-candle historical playback with AI-graded critique
- **AI Chat Assistant**: Groq LLM-powered chat with model fallback chain; chat history persistence
- **Portfolio Health Analysis**: HHI diversification, stablecoin ratio, blue-chip ratio, concentration risk metrics
- **Frontend**: React 18 + Vite, Zustand stores (Demo/Auth/Currency), TanStack Query, Binance WebSocket, Radix UI, Tailwind CSS, Recharts
- **Authentication**: JWT + bcrypt.js, email OTP verification, optional 2FA (email OTP), transaction PIN vault (bcrypt, 5-attempt → 15min lockout), Google OAuth
- **Environment Variables**: DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, STRIPE_SECRET_KEY, RAZORPAY_KEY_SECRET, GROQ_API_KEY, CORS_ORIGIN
- **Database Schema**: 20 tables via Drizzle ORM; enums for role, tx_type, tx_status, order_type, order_side, order_status, kyc_status, referral_status, notification_type, otp_type
- **Security**: bcrypt password hashing, JWT sessions with HTTP-only Secure cookies, PIN vault with lockout, Zod input validation, rate limiting, CORS, webhook HMAC verification
- **Documentation**: Comprehensive README.md with live demo credentials, architecture diagrams, API reference, and walkthrough videos

### Changed
- Initial production release

### Deprecated
- None

### Fixed
- None

### Security
- Brute-force PIN lockout (5 attempts → 15 min)
- JWT session with HTTP-only Secure cookies
- Transaction PIN vault with bcrypt hashing
- Zod schema validation on all mutating endpoints
- Webhook HMAC signature verification (Stripe)
- Rate limiting on auth, email OTP, and AI endpoints

## [Unreleased]

### Added (planned / not yet implemented)
- **TOTP 2FA via authenticator app**: `two_factor_secret` and `two_factor_enabled` columns exist in `users` table; no TOTP generation/verification logic found in audited routes; email OTP currently used for 2FA
- **CSV / PDF transaction export**: Referenced in README directory structure; no export route or controller found in server routes
- **WebSocket order book / live trades feed**: Frontend `binance.ts` implements price ticker WebSocket only; order book depth and recent trades fetched via REST polling
- **CoinGecko as primary market feed**: Code uses CoinPaprika as primary source with Bybit/Binance for charts and depth; CoinGecko only as fallback in orderEngine.ts
- **Stripe webhook route**: Only Razorpay has dedicated route file; Stripe webhook handled at `/wallet/webhook` (`stripe-signature` header); no separate `/stripe/webhook` route
- **Automated backend tests**: No `*.test.ts` / `*.spec.ts` files found in server/; only frontend `vitest` configured
- **`.env.example` at project root**: Referenced in README setup (`cp .env.example .env`) but absent at root; `server/.env.example` and `client/.env.example` may exist separately
- **Demo account auto-login**: README references demo credentials but `login` route has comment "(Demo account logic removed as requested)"
- **WebSocket order book**: Real-time order book updates via WebSocket (currently REST polling only)
- **Advanced AI features**: Additional LLM-powered features beyond chat/replay critique/journal analysis (behavioral coaching, predictive position sizing, etc.)
- **CSV/PDF export of transaction history**: Full export functionality with date filtering and formatting
- **Advanced KYC verification**: Video verification, liveness detection, document authenticity checking
- **Margin trading**: Leveraged position trading with liquidation engine
- **Social trading**: Copy trading and follower functionality
- **Mobile applications**: iOS and Android native apps for the trading terminal
