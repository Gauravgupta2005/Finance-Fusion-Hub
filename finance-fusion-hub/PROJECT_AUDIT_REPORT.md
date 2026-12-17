# Finance Fusion Hub — Project Audit Report

**Audit Date:** 2026-12-16  
**Scope:** Full-stack code inspection, security review, financial logic verification, UI/UX audit, automated testing, and bug fixing across `client/`, `server/`, `postman/`, `README.md`, and `ARCHITECTURE.md`.

---

## 1. Problems Discovered & Fixes Implemented

No **Critical** runtime failures or cross-user authorization leaks were found; however, **High**, **Medium**, and **Low** severity defects were identified and resolved:

| # | Severity | Area | Affected File(s) | Root Cause | Fix Implemented |
|---|----------|------|------------------|------------|-----------------|
| 1 | **High** | Security / Env | `server/controllers/authController.js`, `server/middleware/authMiddleware.js`, `server/config/env.js` | JWT signing and verification duplicated a hardcoded fallback secret string without guarding production startup if `JWT_SECRET` was omitted. | Extracted centralized `getJwtSecret()` in `server/config/env.js` that throws a startup/runtime error when `NODE_ENV === 'production'` and `JWT_SECRET` is unset, and updated both auth modules to use it. |
| 2 | **Medium** | Financial Data / API | `server/controllers/transactionController.js` | `updateTransaction` only cleared `tx.source` when `source !== undefined`. Switching an existing `income` transaction to `expense` via `PUT /api/transactions/:id` without sending `source` left stale income source text on the expense record. | Updated `updateTransaction` to always clear `tx.source = ''` whenever `tx.type !== 'income'`. |
| 3 | **Medium** | Auth / Input Normalization | `server/routes/authRoutes.js` | `express-validator`'s default `normalizeEmail()` stripped dots (`first.last@gmail.com` -> `firstlast@gmail.com`) and subaddresses, causing unexpected email string mutation compared to user input. | Configured `normalizeEmail()` options with `gmail_remove_dots: false` and `*_remove_subaddress: false` on both `/register` and `/login`. |
| 4 | **Medium** | Date & Timezone Logic | `client/src/utils/formatters.js`, `client/src/pages/reports/ReportsPage.jsx` | `toInputDate()` and `getDefaultDateRange()` used `.toISOString().split('T')[0]` (UTC date instead of local calendar date), causing off-by-one-day defaults before 05:30 IST, while `formatDate()` formatted UTC-midnight DB dates in local timezone (shifting `-1 day` in negative UTC offsets). | Added `formatLocalDateInput()` for local `YYYY-MM-DD` defaults, preserved `YYYY-MM-DD` slices for stored ISO date strings, and updated `formatDate()` to format with `timeZone: 'UTC'`. |
| 5 | **Medium** | Frontend Async State | `client/src/hooks/useFetch.js`, `client/src/pages/income/IncomePage.jsx`, `client/src/pages/expenses/ExpensesPage.jsx`, `client/src/pages/transactions/TransactionsPage.jsx` | `useFetch` lacked request-ID / unmount guards against stale out-of-order responses, and list pages replaced the entire table with a full-card spinner during debounced search typing. | Added `requestIdRef` + `mountedRef` cancellation guards in `useFetch.js` and switched list pages to `loading && !data` for initial load with subtle opacity dimming during background filter updates. |
| 6 | **Medium** | Profile State & Label | `client/src/pages/profile/ProfilePage.jsx` | `profileForm` initialized once from `user` without syncing on future `user` updates, and the field bound to `monthlyIncomeTarget` was mislabeled `"Monthly savings target (optional)"`. | Added `useEffect` synchronization when `user` changes and aligned the label to `"Monthly income target (optional)"`. |
| 7 | **Low** | API Validation | `server/routes/budgetRoutes.js` | `GET /api/budgets` did not validate `month` (1–12) and `year` (2000–2100) query parameters, allowing out-of-range months like `month=15` to roll into subsequent years silently. | Added `express-validator` `query('month')` and `query('year')` validation middleware to `GET /api/budgets`. |
| 8 | **Low** | UX / Filter Validation | `client/src/pages/income/IncomePage.jsx`, `client/src/pages/expenses/ExpensesPage.jsx`, `client/src/pages/transactions/TransactionsPage.jsx`, `client/src/pages/reports/ReportsPage.jsx` | Selecting a `From date` later than `To date` returned empty results silently with no user guidance. | Added inline validation alerts across all 4 filtered views whenever `startDate > endDate`. |
| 9 | **Low** | UI / Bootstrap Forms & Modals | `client/src/pages/auth/LoginPage.jsx`, `client/src/pages/auth/RegisterPage.jsx`, `client/src/components/common/ModalDialog.jsx` | Password `.input-group` wrappers lacked Bootstrap 5 `.has-validation` for `.invalid-feedback`, and `ModalDialog` did not lock background body scrolling when open. | Added `.has-validation` to auth password input groups and body `overflow: hidden` lock/restore in `ModalDialog.jsx`. |
| 10 | **Low** | CORS & Build Chunking | `server/app.js`, `client/vite.config.js` | Default CORS only allowed `localhost:5173` (excluding `127.0.0.1:5173`), and Vite produced a single `533.03 kB` JS bundle warning (>500 kB). | Added `127.0.0.1:5173` / comma-separated `CLIENT_URL` support in `server/app.js` and `manualChunks` (`react-vendor`, `charts`) in `client/vite.config.js`. |

---

## 2. Tests Performed & Results

### A. Backend API & Financial Logic Integration Suite (`server/`: `npm test`)
- **Runner:** `node --test tests/api.test.js` (Supertest + Mongoose + `mongodb-memory-server`)
- **Result:** **6/6 tests passed, 0 failed, 0 skipped** (duration: `3427ms` suite / `12.45s` total)
- **Verified Coverage:**
  1. `GET /api/health` returns `200` healthy status.
  2. User registration, bcrypt password hashing (stored hash != plaintext), duplicate email rejection (`409`), wrong password rejection (`401`), and valid login JWT issuance.
  3. Unauthenticated route blocking (`401`), profile fetch/update (`GET/PUT /api/users/profile`), and password change (`PUT /api/users/password`).
  4. Full Income, Expense, and Unified Transaction CRUD with search/category filtering and strict cross-user isolation (`404` when User B attempts to delete User A's records; User B list isolated).
  5. Monthly budget creation, spent/remaining calculations from `Transaction`, `isExceeded` alert flagging, budget update/delete, savings goal creation, incremental contribution (`PATCH /api/savings/:id/progress`) with automatic `completed` transition, dashboard totals (`totalIncome`, `totalExpenses`, `availableBalance`, `monthlySavings`, `expenseBreakdown`, `budgetSummary`), and reports overview.
  6. Regression checks: Gmail dot-preserving registration/login, clearing `source` when switching transaction `type` from `income` to `expense`, invalid ObjectId `400`, invalid budget month query `400`, negative expense `400`, and dashboard balance recalculation after deletion.

### B. Frontend Production Build (`client/`: `npm run build`)
- **Result:** **Passed** (`vite v6.4.6`, `1703 modules transformed`, built in `7.03s`, 0 errors, 0 chunk-size warnings).
- **Output Chunks:** `index-CL8OKB2z.css` (`243.10 kB`), `react-vendor-DJ_wXVC8.js` (`164.97 kB`), `index-HJr1XiXR.js` (`168.85 kB`), `charts-DBCmhA9p.js` (`200.14 kB`).

### C. Live Dev HTTP Smoke Verification
- Booted `server/app.js` (with `MongoMemoryServer` via temporary QA runner on port `5055`) and Vite dev server (`port 5175`):
  - `GET http://localhost:5175/` -> `200 OK` (React root HTML served).
  - `GET http://localhost:5055/api/health` -> `200 OK` (`{"success":true,"service":"Finance Fusion Hub API","status":"healthy"}`), with clean backend log `GET /api/health 200 3.533 ms`.

---

## 3. Remaining Issues & Environment Blockers

1. **Local MongoDB Daemon & `.env` Configuration (Environment Blocker):**
   - `mongod` / `mongosh` and Docker are not installed on this workstation, and `server/.env` / `client/.env` are intentionally excluded (`.env.example` templates are provided).
   - To run the live application outside `npm test`, create `server/.env` from `server/.env.example` with a valid `MONGO_URI` (local MongoDB or MongoDB Atlas) and `JWT_SECRET`, and copy `client/.env.example` to `client/.env`.
2. **Automated Headless/DevTools Browser Walkthrough (Environment Blocker):**
   - Chrome remote debugging (`DevToolsActivePort` at `C:\Users\hp\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`) was unavailable on this machine, so the `chrome_devtools` browser agent could not attach to a live Chrome window to inspect interactive DOM rendering, mobile viewport overflow, or live browser console logs.
3. **ESLint Not Configured:**
   - No `eslint` script is configured in `client/package.json` or `server/package.json` (kept minimal per project stack); verification relied on Vite bundling and Node's test runner.

---

## 4. Final Real-World Verification Checklist

| # | Verification Item | Status | Verification Details & Exact Blockers |
|---|-------------------|--------|---------------------------------------|
| 1 | Configure and verify the actual MongoDB connection | **BLOCKED** | No local MongoDB (`mongod` / `mongosh` / MongoDB Windows service / Docker) is installed, TCP `127.0.0.1:27017` is closed, and neither `server/.env` nor an external MongoDB Atlas `MONGO_URI` is configured on this machine. |
| 2 | Start the frontend and backend together | **BLOCKED** *(live `server.js` + `mongod`)* / **PASSED** *(temporary QA harness)* | Starting `server/server.js` directly is blocked by Check #1 (and default ports `5000`/`5173` are occupied by host PIDs `20396` and `19248`). Running Express `server/app.js` on port `5055` (backed by `MongoMemoryServer`) alongside Vite on port `5175` succeeded with `200 OK` on `/` and `/api/health`. |
| 3 | Test registration, login and logout in a real browser | **BLOCKED** | Chrome remote debugging (`C:\Users\hp\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`) is missing (`False`), preventing the `chrome_devtools` browser agent from attaching to Chrome. (API-level register/login verified via `POST /api/auth/register` -> `201` and `POST /api/auth/login` -> `200`.) |
| 4 | Test all seven modules through the UI | **BLOCKED** | Interactive UI walkthrough in a real browser is blocked by missing Chrome `DevToolsActivePort`. Backend APIs for all 7 modules verified via `npm test` (`6/6`) and live HTTP calls. |
| 5 | Verify all buttons, forms, modals, filters and navigation | **BLOCKED** | Browser DOM click-through is blocked by missing Chrome `DevToolsActivePort`. |
| 6 | Check dashboard calculations against actual database records | **PASSED** *(MongoMemoryServer DB)* / **BLOCKED** *(external `mongod`)* | Against live `MongoMemoryServer` records (`90,000` income, `7,200` food expense, `6,000` food budget, `15,000/50,000` savings goal), `GET /api/dashboard` returned `totalIncome: 90000`, `totalExpenses: 7200`, `availableBalance: 82800`, `monthlySavings: 82800`, `savingsRate: 92`, and `GET /api/budgets` returned `isExceeded: true`. |
| 7 | Test two different user accounts | **PASSED** *(API + MongoMemoryServer DB)* / **BLOCKED** *(real browser)* | Registered User 1 (`priya.nair@gmail.com`) and User 2 (`rohan.mehta@example.com`) against the live QA backend (`5055`). User 2's `/api/dashboard` returned all `0`s (`totalIncome: 0`, `totalExpenses: 0`), confirming strict per-user isolation; UI check remains blocked by Chrome `DevToolsActivePort`. |
| 8 | Test desktop, tablet and mobile responsive layouts | **BLOCKED** | Viewport resizing and DOM overflow checks in Chrome are blocked by missing Chrome `DevToolsActivePort`. |
| 9 | Inspect browser console and backend terminal errors | **BLOCKED** *(browser console)* / **PASSED** *(backend & Vite terminals)* | Backend terminal log (`5055`) recorded 14 clean `200`/`201` requests with 0 errors and Vite terminal log (`5175`) showed 0 errors. Browser DevTools console remains blocked by missing `DevToolsActivePort`. |
| 10 | Verify data persistence after page refresh and logout/login | **BLOCKED** *(browser refresh)* / **PASSED** *(re-login API persistence)* | Re-authenticating User 1 via `POST /api/auth/login` persisted all dashboard totals (`82,800`), exceeded budget status (`true`), savings goal (`1`), and reports net savings (`82,800`); browser F5 reload persistence remains blocked by missing `DevToolsActivePort`. |

---

## 5. Follow-Up Verification Check (MongoDB Atlas `.env` & Port Conflict Audit)

Re-checked environment prerequisites on 2026-12-16:

| # | Follow-Up Check | Status | Observed Evidence |
|---|-----------------|--------|-------------------|
| 1 | Verify MongoDB Atlas connection via configured `server/.env` | **BLOCKED** | Recursive workspace scan confirmed only `client/.env.example` and `server/.env.example` exist (`server/.env` does not exist). `MONGO_URI` is also unset in Process, User, and Machine Windows environment variables. |
| 2 | Start actual Express backend (`server/server.js`) and React frontend together | **BLOCKED** | Blocked by missing `server/.env` / `MONGO_URI` required by `server/config/db.js`. |
| 3 | Resolve port conflicts safely without terminating unrelated processes | **PASSED** | `Get-NetTCPConnection` confirmed `5000` (PID `20396`) and `5173` (PID `19248`) are occupied by unrelated host processes while `5050`, `5174`, and `5175` are free and usable without killing existing processes. |
| 4–8 | Real browser session, UI CRUD/forms/modals/filters, Atlas DB persistence, 2-account UI isolation, desktop/tablet/mobile layout | **BLOCKED** | `Test-Path "$env:LOCALAPPDATA\Google\Chrome\User Data\DevToolsActivePort"` returned `False` (Chrome remote debugging not enabled), and `server/.env` is missing. |
| 9 | Inspect browser console & backend logs | **BLOCKED** | Browser DevTools console blocked by missing `DevToolsActivePort`; live `server/server.js` Atlas logs blocked by missing `server/.env`. |
| 10 | Fix reproducible bugs & retest | **PASSED (No new code changes needed)** | No new reproducible code defects were encountered; existing automated checks (`6/6` tests, `vite build`) remain intact without unnecessary edits. |

---

## 6. Playwright Managed Chromium E2E Verification & Final Fixes

Performed real-browser automated testing using **Playwright** (`playwright` devDependency in `client/package.json`) with its managed Chromium binary (`chromium-1259`), running Vite on `http://localhost:5175` and Express (`server/app.js` on port `5050` backed by `MongoMemoryServer` because `server/.env` / Atlas credentials were not present).

### Playwright E2E Bugs Found & Fixed
1. **Medium — Explicit Logout Redirected Next User to Previous User's Subpage** (`client/src/context/AuthContext.jsx`, `client/src/components/common/ProtectedRoute.jsx`):
   - *Cause:* Clicking **Sign out** while on `/transactions` cleared `user`, causing `ProtectedRoute` to navigate to `/login` with `state: { from: '/transactions' }`. When a second user (or re-login) signed in on the same tab, `LoginPage` redirected to `/transactions` instead of `/dashboard`.
   - *Fix:* Added `wasExplicitLogout` tracking in `AuthContext` so explicit `logout()` suppresses `{ from: location }` in `ProtectedRoute`, sending subsequent logins cleanly to `/dashboard` while preserving deep-link return for unauthenticated direct visits.
2. **Low — Native `<select>` Chevron Overlapped Text on `.form-select-sm`** (`client/src/styles/global.css`):
   - *Cause:* Custom `.form-control, .form-select { padding: 0.56rem 0.82rem; }` overrode Bootstrap 5's right padding reserved for the select dropdown arrow on `BudgetsPage` (`December` / `2026`).
   - *Fix:* Restored `padding-right: 2.25rem` on `.form-select` and `padding: 0.35rem 2rem 0.35rem 0.65rem` on `.form-select-sm`.
3. **Low — Toast Stack Overflow During Rapid Multi-Step Actions** (`client/src/context/ToastContext.jsx`):
   - *Cause:* Unbounded toast array allowed 5–6 sequential notifications to stack over bottom-right dashboard widgets.
   - *Fix:* Capped visible toasts to the latest 3 (`prev.slice(-2)`) with a `3200ms` auto-dismiss.

### 12-Point Playwright & Atlas Verification Matrix

| # | Check Item | Status | Observed Evidence |
|---|------------|--------|-------------------|
| 1 | Check/install Playwright as dev dependency | **PASSED** | Installed `playwright` in `client/package.json` (`devDependencies`). |
| 2 | Run Playwright with managed Chromium | **PASSED** | Installed `chromium-1259` via `npx playwright install chromium` and executed headless Chromium E2E flow. |
| 3 | Start backend (`5050`) and frontend (`5175`) | **PASSED** *(QA harness)* / **BLOCKED** *(Atlas `server.js`)* | Express ran on `http://localhost:5050` (using `MongoMemoryServer`) and Vite ran on `http://localhost:5175` without touching occupied ports `5000`/`5173`. |
| 4 | Verify MongoDB Atlas connectivity via `server/.env` | **BLOCKED** | `server/.env` does not exist on disk and `MONGO_URI` is unset, so live Atlas connectivity could not be tested. |
| 5 | Test registration, login, and logout in real browser | **PASSED** | Verified empty-field validation, registration (`aarav.sharma@gmail.com`), explicit logout (`Sign out`), and re-login landing on `/dashboard`. |
| 6 | Test all 7 modules, CRUD, forms, modals, filters, navigation | **PASSED** | Exercised Dashboard, Income (add/search/reset/edit/delete), Expenses (add/edit), Unified Transactions, Budgets (create + `"Limit exceeded"` alert), Savings Goals (create + `Add funds` -> `Completed`), Reports, Profile, and 404 page. |
| 7 | Verify dashboard calculations & persistence | **PASSED** *(MongoMemoryServer)* / **BLOCKED** *(MongoDB Atlas)* | Verified `₹80,000` income, `₹9,000` expenses, `₹71,000` balance/savings (`89%` savings rate), 2 Chart.js canvases on Dashboard, 1 on Reports, page reload (`page.reload()`), and logout/re-login persistence against `MongoMemoryServer`. |
| 8 | Test two separate accounts for data isolation | **PASSED** | Registered User 2 (`meera.joshi@example.com`, `USD`) after logout; User 2 Dashboard showed `$0` and `/transactions` showed `"No matching transactions"`. |
| 9 | Test desktop (`1440×900`), tablet (`768×1024`), and mobile (`390×844`) layouts | **PASSED** | Zero horizontal overflow (`scrollWidth <= innerWidth`), mobile hamburger drawer open/close verified, and 5 screenshots captured (`dashboard-desktop.png`, `budgets-desktop.png`, `reports-desktop.png`, `dashboard-tablet.png`, `dashboard-mobile-drawer.png`). |
| 10 | Capture browser console errors, failed network requests, screenshots | **PASSED** | `consoleErrors: []`, `pageErrors: []`, `failedRequests: []`; backend terminal logged 56 clean `200`/`201`/`304` responses with 0 errors. |
| 11 | Fix reproducible bugs & rerun tests | **PASSED** | Fixed all 3 reproducible bugs above; re-ran Playwright suite (`ALL_PLAYWRIGHT_FLOWS_PASSED`), `client` `npm run build` (`6.70s`, 0 errors), and `server` `npm test` (`6/6` passed). |
| 12 | Update `PROJECT_AUDIT_REPORT.md` | **PASSED** | Documented all results, screenshots, fixes, and the remaining MongoDB Atlas `.env` blocker. |

---

## 7. Final Project Health Summary

**Overall Status:** All browser E2E flows (`ALL_PLAYWRIGHT_FLOWS_PASSED`), backend API integration tests (`6/6` passed), and frontend production build (`vite build` in `6.70s`) are **PASSED** with zero console, page, or network errors. **Live MongoDB Atlas verification (#4 and Atlas persistence in #7) remains BLOCKED** solely because `finance-fusion-hub/server/.env` (with Atlas `MONGO_URI` and `JWT_SECRET`) is not present on disk.
