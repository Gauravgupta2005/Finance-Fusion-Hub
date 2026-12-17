# Finance Fusion Hub — Modular Architecture & Development Plan

## 1. System Overview
Finance Fusion Hub is a full-stack MERN personal finance management web application designed with a strict modular architecture, Warm Ivory & Deep Forest Green editorial fintech aesthetic, and clean separation of concerns between `client/` and `server/`.

## 2. Folder Structure
```text
finance-fusion-hub/
├── client/
│   └── src/
│       ├── assets/          # Brand mark & static assets
│       ├── components/      # Modular & shared UI components
│       │   ├── common/      # Reusable UI primitives (StatCard, ConfirmModal, etc.)
│       │   ├── dashboard/   # Dashboard KPIs, charts, summary panels
│       │   ├── income/      # Income filters, form modal, table
│       │   ├── expenses/    # Expense filters, form modal, table
│       │   ├── transactions/# Unified ledger components
│       │   ├── budgets/     # Budget cards, progress bars, modal
│       │   ├── savings/     # Goal cards, contribution modal, form modal
│       │   └── reports/     # Report charts, category breakdown, date filters
│       ├── context/         # AuthContext, ToastContext
│       ├── hooks/           # useFetch, useDebounce, useModal
│       ├── layouts/         # AppLayout (sidebar + header), AuthLayout
│       ├── pages/           # Route-level module pages (11 pages)
│       ├── services/        # Axios instance + module-wise API services
│       ├── styles/          # Design tokens, typography, Bootstrap overrides
│       └── utils/           # Currency/date formatters, validation, constants
├── server/
│   ├── config/              # MongoDB connection & environment config
│   ├── controllers/         # Module-wise request handlers
│   ├── middleware/          # JWT auth, request validation, central error handler
│   ├── models/              # Mongoose schemas (User, Transaction, Budget, SavingsGoal)
│   ├── routes/              # Module-wise Express routers
│   ├── tests/               # Integration tests (Mongoose + Supertest)
│   └── utils/               # AppError, asyncHandler, date & query helpers
└── postman/                 # Ready-to-import Postman collection
```

## 3. Seven Functional Modules
1. **User Management & Authentication Module**: Registration, login, bcrypt password hashing, JWT auth middleware, protected routes, profile & preferences management.
2. **Dashboard Module**: Real-time DB aggregations for total income, total expenses, available balance, monthly savings, cashflow trend, category breakdown, budget summary, and recent activity.
3. **Income Management Module**: Income CRUD, source & category tracking, date/amount/description, search & filters, plus shared unified Transactions ledger.
4. **Expense Management Module**: Expense CRUD across Food, Shopping, Travel, Education, Bills, Healthcare, and Others; search, category & date range filters.
5. **Budget Management Module**: Monthly category-wise spending limits, live spend calculation from `Transaction`, remaining amount, and over-budget alerts.
6. **Savings Management Module**: Goal creation, target & saved amounts, deadline tracking, incremental contribution updates, automatic pending/completed status.
7. **Reports & Analytics Module**: Monthly income vs. expense comparisons, category analysis, savings rate overview, interactive charts, and date-based filtering.

## 4. Incremental Development Phases
- **Phase 1**: Project setup, directory structure, Bootstrap 5 + custom editorial design system (`tokens.css`, typography, responsive shell).
- **Phase 2**: React Router (11 pages), reusable UI components, form validation, custom hooks, and responsive module views.
- **Phase 3**: Node.js & Express server, middleware, validation, and module-wise routes & controllers.
- **Phase 4**: MongoDB connection, Mongoose schemas with user ownership, and JWT authentication.
- **Phase 5**: Axios API client, interceptors, `AuthContext`, and full frontend-backend CRUD integration.
- **Phase 6**: Live DB-driven dashboard metrics, Chart.js visualizations, budget spend tracking, savings progress, and analytics reports.
- **Phase 7**: End-to-end verification, automated integration tests, Postman collection, build checks, and bug fixes.
