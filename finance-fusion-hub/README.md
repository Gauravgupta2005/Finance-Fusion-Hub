# Finance Fusion Hub

A modular MERN personal finance management platform featuring an editorial Warm Ivory & Deep Forest Green SaaS interface, JWT authentication, live MongoDB aggregations, category budgets, savings goals, and financial reports.

## Tech Stack
- **Frontend:** React.js (JSX), Vite, Bootstrap 5 + custom CSS, React Router DOM, Axios, Chart.js (`react-chartjs-2`), Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator
- **Database:** MongoDB
- **API Testing:** Postman collection included in `postman/Finance_Fusion_Hub.postman_collection.json`

## Project Structure
- `client/` — Modular React frontend (11 pages, 7 functional modules)
- `server/` — Express REST API with module-wise routes, controllers, middleware, and Mongoose models
- `postman/` — Ready-to-import Postman API collection
- `ARCHITECTURE.md` — Detailed modular architecture overview

## Running Locally

### 1. Configure & Start Backend (`server/`)
```bash
cd server
cp .env.example .env
# Uses local persistent MongoDB by default, or replace MONGO_URI with your MongoDB Atlas URI
npm install
npm run db     # Terminal 1: starts persistent local MongoDB (WiredTiger in server/data/db)
npm run seed   # Optional: inserts demo@financefusion.com / Demo@1234 with sample INR data
npm run dev    # Terminal 2: starts Express API
```

### 2. Configure Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
The frontend dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### 3. Run Backend Integration Tests
```bash
cd server
npm test
```
Tests run against an isolated in-memory MongoDB server (`mongodb-memory-server`) and verify authentication, cross-user isolation, CRUD, budget calculations, savings progress, dashboard totals, and reports.
