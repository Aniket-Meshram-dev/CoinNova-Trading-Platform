# CoinNova — Security Documentation

> **Version:** 1.0.0  
> **Source of Truth:** All authentication, authorization, and security controls verified against source code in `server/src/middleware/`, `server/src/routes/`, and `server/src/services/`.

---

## 1. Authentication Architecture

---

## 2. Multi-Factor & Transaction Security

### 2.1 Transaction PIN Vault

- **Header/Body:** `x-transaction-pin` OR `req.body.transactionPin` OR `req.body.pin`
- **Format:** Exactly 6 digits, numeric only

---

## 3. Authorization / RBAC Matrix

| Role / Permission | Auth & KYC | Market Data | Order Execution | Wallet & Payments | P2P Transfer | AI & Behavior | Admin Portal |
|-------------------|-----------|-------------|-----------------|-------------------|--------------|---------------|-------------|
| **Guest** | Can view landing; register/login | ✅ Public endpoints | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Demo Trader** | Auto-authenticated demo mode | ✅ Public market data | ✅ Demo orders (client-side) | ✅ Demo deposits/withdrawals | ✅ Demo P2P (client-side) | ✅ Behavior scan (requires 2+ trades) | ❌ |
| **Authenticated User** | JWT + optional 2FA | ✅ Public + user-specific | ✅ Limit/SL/TP orders (+ PIN) | ✅ Stripe deposit, Razorpay deposit, withdraw (KYC-gated) | ✅ P2P transfer (+ PIN) | ✅ Behavior scan, AI chat, portfolio health | ❌ |
| **KYC-Verified User** | Same as authenticated + KYC Tier 2 | ✅ Same | ✅ Same | ✅ Unlimited withdrawals (Tier 2) | ✅ Same | ✅ Same | ❌ |
| **Admin** | JWT + `requireAdmin` (email gate) | ✅ Same | ✅ Same | ✅ Same + withdrawal approve/reject | ✅ Same + user block/unblock | ✅ Same | ✅ All admin endpoints |

---

## 3. Input Validation, Rate Limiting & Webhook Security

### 3.1 Zod Validation Middleware

- **Endpoint:** `validate(schema)` middleware on all mutating routes
- **Error Format (400):**
```json
{
  "error": "Validation failed",
  "details": [
    { "field": "path.join(".")", "message": "Zod error message" }

---

## 4. Threat Model & Mitigations Table

| Threat | Mitigation | File Reference |
|--------|------------|----------------|
| **Brute-force PIN** | 5 attempts → 15min lockout (`pin_locked_until`); HTTP 423; bcrypt comparison | `server/src/middleware/pin.ts` |
| **Double-spend race** | All financial mutations in `db.transaction()` with `SELECT ... FOR UPDATE`; order cancellation refunds atomically | `server/src/services/orderEngine.ts` |
| **Negative quantity injection** | Zod schema validation: `z.number().positive()` on all amounts/prices; `z.number().min(1)` | `server/src/middleware/validate.ts` |
| **Forged webhook** | Stripe: `stripe.webhooks.constructEvent` HMAC verification; Razorpay: HMAC-SHA256 signature check | `server/src/services/payment.ts` |
| **XSS/CSRF** | Jinja2-style HTML templates in emails avoid script injection; JWT in HTTP-only cookie prevents XSS token theft; CORS configured per origin | `server/src/index.ts`, `server/src/services/email.ts` |
| **Session fixation** | `coinnova_session` cookie regenerated on login; JWT verified on each request; `requireAuth` checks block status | `server/src/middleware/auth.ts` |
| **PIN brute-force (offline)** | PIN hashed with bcrypt (work factor 12); each comparison is computational expensive | `server/src/middleware/pin.ts` |
| **KYC document exposure** | Document numbers stored encrypted/inaccessible via API; only visible in admin detail endpoint with admin gate | `server/src/routes/kyc.ts` |
| **Referral fraud** | Unique `referral_code` per user; claimed rewards credited once; conversion rate tracked | `server/src/routes/referrals.ts` |

---

## 5. Responsible Disclosure / Security Policy

### Reporting Vulnerabilities

- **Email:** security@coinnova.io (or abuse@coinnova.io)
- **Preferred:** Report via GitHub Security Advisories (if applicable) or direct email
- **What to include:** Vulnerability description, steps to reproduce, affected endpoints, potential impact, suggested fix
- **Timeline:** Acknowledgment within 48 hours; critical issues prioritized

### Leaked Secrets

- **If `.env` or API keys are leaked:** Rotate immediately via Neon console, Render dashboard, or Stripe/Razorpay dashboards
- **Temporary mitigation:** Add `env` variables to `.gitignore`; rotate all affected secrets
- **Code audit:** Review git history for accidentally committed secrets; use `git filter-repo` or `git filter-branch` if needed

### Security Hardening Checklist (for Production)

- [ ] `CORS_ORIGIN` set to specific frontend domain (not `*`)
- [ ] `STRIPE_WEBHOOK_SECRET` configured in `.env`
- [ ] `RAZORPAY_KEY_SECRET` configured in `.env` (or ensure server-side webhook implemented)
- [ ] `BREVO_API_KEY` / `BREVO_SMTP_USER` / `BREVO_SMTP_KEY` set for production email
- [ ] `GROQ_API_KEY` set; model fallback chain configured
- [ ] `JWT_SECRET` set to strong random value (not `your-256-bit-secret`)
- [ ] `ADMIN_EMAIL` = `admin@gmail.com`; `ADMIN_PASSWORD` changed from default
- [ ] Frontend `VITE_API_URL` points to production backend
- [ ] Health endpoint `GET /health` not exposed to unnecessary parties
- [ ] Rate limiters appropriate for traffic volume
- [ ] Database backups enabled in Neon/Supabase
- [ ] Audit logs reviewed periodically (not yet implemented in v1)

---

> **Note:** This documentation reflects the security model as implemented in the current codebase. New features or changes should be reviewed against this threat model to prevent regression.
  ]
}
```
- Schemas defined in each route file (e.g., `createOrderSchema`, `loginSchema`, `registerSchema`)

### 3.2 Express Rate Limiters

| Limiter | Window | Max Requests | Purpose |
|---------|--------|------------|---------|
| `authLimiter` | 15 min | 20 | General auth endpoints (login, me, etc.) |
| `emailOtpLimiter` | 10 min | 6 | Email verification / password reset / PIN OTP |
| `aiLimiter` | 1 min | 15 | AI chat/risk/suggest endpoints |

### 3.3 CORS Policy

- **Config:** `config.corsOrigin` from `.env`
- **Default:** `["*"]` if `CORS_ORIGIN` not set
- **Production:** Should be configured with specific origins (e.g., `https://coinnova-trading.pages.dev`)
- **Credentials:** `credentials: true` on all responses (enables `coinnova_session` cookie)

### 3.4 Webhook Security

- **Stripe:** `POST /wallet/webhook` → `stripe.webhooks.constructEvent(body, stripe-signature, webhookSecret)`
  - Verifies HMAC-SHA256 signature
  - Idempotent: skips if `stripeSessionId` already `completed`
- **Razorpay:** `POST /razorpay/verify` → `verifyRazorpaySignature(orderId, paymentId, signature)`
  - HMAC-SHA256: `hex(hmac_sha256(keySecret, orderId + "|" + paymentId))`
  - If `config.razorpay.keySecret` not configured: accepts in demo/local mode
  - **No server-side webhook route** exists for Razorpay (client-side verification only)

**RBAC Summary:**
- `Guest`: Landing page only
- `Demo Trader`: Paper trading with $100k virtual USD
- `Authenticated User`: Full live trading with KYC-dependent limits
- `KYC-Verified User`: Unlimited withdrawals, full access
- `Admin`: Platform oversight (`admin@gmail.com` gate)
- **Hashing:** bcrypt with work factor 12; stored in `users.transaction_pin`
- **Lockout Logic:**
  - `users.transactionPinAttempts` incremented on each failed comparison
  - If `newAttempts >= 5`: set `users.pinLockedUntil = now() + 15 minutes`
  - While `pinLockedUntil` is in the future: return HTTP 423 "Too many failed attempts. Transaction PIN locked."
  - On successful verification: reset `transactionPinAttempts = "0"`, `pinLockedUntil = null`
- **Admin Bypass:** `config.adminId` uses static PIN `123456` (bypasses bcrypt comparison)
- **Missing PIN:** `400` "Transaction PIN is required"; invalid → `403` "Invalid Transaction PIN"; locked → `423` with `attemptsRemaining`

### 2.2 PIN Operations

| Operation | Endpoint | Requirements |
|-----------|----------|-------------|
| **Set PIN** | `POST /user/pin/set` | Validates `pin_setup` OTP; bcrypt hash; stores PIN |
| **Change PIN** | `POST /user/pin/change` | Validates old PIN + `pin_reset` OTP; new bcrypt hash |
| **Forgot PIN** | `POST /user/pin/forgot` | Validates `pin_reset` OTP; new bcrypt hash |
| **Request OTP** | `POST /user/pin/request-otp` | Action: `setup` or `reset`; sends OTP via email |

### 2.3 P2P Transfer Security

- **Endpoint:** `POST /wallet/transfer`
- **Requirements:**
  - Recipient looked up by email → `404` if not found
  - Self-transfer rejected → `400`
  - 6-digit Transaction PIN verified (`verifyTransactionPin` middleware)
  - Atomic transaction: debits sender, credits recipient (creates wallet if missing)
  - Two transaction records: sender `transfer`, recipient `deposit`
- **Admin PIN:** Static `123456` bypasses bcrypt check for `config.adminId`