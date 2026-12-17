const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_integration_suite';

const app = require('../app');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { seedDatabase } = require('../seed');

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Transaction.deleteMany({}),
    Budget.deleteMany({}),
    SavingsGoal.deleteMany({}),
  ]);
});

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    password: 'password123',
    currency: 'INR',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { res, payload };
}

describe('Finance Fusion Hub API Integration Suite', () => {
  it('returns healthy status on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('registers, hashes password, enforces unique email, and logs in', async () => {
    const { res: regRes, payload } = await registerUser();
    assert.equal(regRes.status, 201);
    assert.ok(regRes.body.token);
    assert.equal(regRes.body.user.email, payload.email);
    assert.equal(regRes.body.user.password, undefined);

    const dbUser = await User.findOne({ email: payload.email }).select('+password');
    assert.notEqual(dbUser.password, payload.password);

    const dupRes = await request(app).post('/api/auth/register').send(payload);
    assert.equal(dupRes.status, 409);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: payload.email, password: 'wrongpassword' });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: payload.email, password: payload.password });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.body.token);
  });

  it('blocks unauthenticated requests and supports profile & password updates', async () => {
    const unauth = await request(app).get('/api/dashboard');
    assert.equal(unauth.status, 401);

    const { res: regRes } = await registerUser();
    const token = regRes.body.token;

    const profileRes = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.user.name, 'Aarav Sharma');

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Aarav S.', currency: 'USD', monthlyIncomeTarget: 5000 });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.user.currency, 'USD');

    const pwRes = await request(app)
      .put('/api/users/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'password123', newPassword: 'newpassword456' });
    assert.equal(pwRes.status, 200);

    const relogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@example.com', password: 'newpassword456' });
    assert.equal(relogin.status, 200);
  });

  it('supports full Income, Expense, and Transaction CRUD with strict user isolation', async () => {
    const { res: userARes } = await registerUser({ email: 'usera@example.com' });
    const { res: userBRes } = await registerUser({ email: 'userb@example.com' });
    const tokenA = userARes.body.token;
    const tokenB = userBRes.body.token;

    const today = new Date().toISOString().split('T')[0];

    const incRes = await request(app)
      .post('/api/income')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        amount: 60000,
        category: 'Salary',
        source: 'Acme Corp',
        description: 'Monthly salary',
        date: today,
      });
    assert.equal(incRes.status, 201);
    const incomeId = incRes.body.item._id;

    const expRes = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        amount: 4500,
        category: 'Food',
        description: 'Groceries and dining',
        date: today,
      });
    assert.equal(expRes.status, 201);
    const expenseId = expRes.body.item._id;

    // User B cannot view or mutate User A's records
    const userBList = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(userBList.status, 200);
    assert.equal(userBList.body.items.length, 0);

    const crossDelete = await request(app)
      .delete(`/api/expenses/${expenseId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(crossDelete.status, 404);

    // Filter check for User A
    const filtered = await request(app)
      .get('/api/expenses?category=Food&search=Groceries')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.items.length, 1);

    // Update income
    const updInc = await request(app)
      .put(`/api/income/${incomeId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        amount: 65000,
        category: 'Salary',
        source: 'Acme Corp',
        description: 'Revised monthly salary',
        date: today,
      });
    assert.equal(updInc.status, 200);
    assert.equal(updInc.body.item.amount, 65000);
  });

  it('tracks budgets against real expenses, flags exceeded limits, and computes dashboard & reports', async () => {
    const { res: userRes } = await registerUser({ email: 'analytics@example.com' });
    const token = userRes.body.token;

    const now = new Date();
    const month = now.getUTCMonth() + 1;
    const year = now.getUTCFullYear();
    const today = now.toISOString().split('T')[0];

    await request(app)
      .post('/api/income')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 50000,
        category: 'Salary',
        source: 'Tech Lab',
        description: 'Salary',
        date: today,
      });

    await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 6500,
        category: 'Food',
        description: 'Monthly groceries',
        date: today,
      });

    const budgetCreate = await request(app)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'Food', limit: 5000, month, year });
    assert.equal(budgetCreate.status, 201);

    const budgetsList = await request(app)
      .get(`/api/budgets?month=${month}&year=${year}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(budgetsList.status, 200);
    assert.equal(budgetsList.body.items[0].spent, 6500);
    assert.equal(budgetsList.body.items[0].remaining, -1500);
    assert.equal(budgetsList.body.items[0].isExceeded, true);

    // Savings goal & contribution auto-completion
    const goalCreate = await request(app)
      .post('/api/savings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        goalName: 'Laptop Upgrade',
        targetAmount: 40000,
        currentAmount: 30000,
        deadline: '2027-01-15',
      });
    assert.equal(goalCreate.status, 201);
    const goalId = goalCreate.body.item._id;
    assert.equal(goalCreate.body.item.status, 'pending');

    const contribRes = await request(app)
      .patch(`/api/savings/${goalId}/progress`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 12000 });
    assert.equal(contribRes.status, 200);
    assert.equal(contribRes.body.item.status, 'completed');
    assert.equal(contribRes.body.item.progressPercentage, 100);

    // Dashboard verification
    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.totals.totalIncome, 50000);
    assert.equal(dashRes.body.totals.totalExpenses, 6500);
    assert.equal(dashRes.body.totals.availableBalance, 43500);
    assert.equal(dashRes.body.totals.monthlySavings, 43500);
    assert.equal(dashRes.body.expenseBreakdown[0].category, 'Food');
    assert.equal(dashRes.body.budgetSummary[0].isExceeded, true);

    // Reports verification
    const repRes = await request(app)
      .get('/api/reports')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(repRes.status, 200);
    assert.equal(repRes.body.summary.totalIncome, 50000);
    assert.equal(repRes.body.summary.totalExpense, 6500);
    assert.equal(repRes.body.summary.netSavings, 43500);
    assert.equal(repRes.body.savingsOverview.goals.length, 1);

    // Budget update & delete + Savings goal edit & delete
    const budgetId = budgetsList.body.items[0]._id;
    const updBudget = await request(app)
      .put(`/api/budgets/${budgetId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ limit: 8000 });
    assert.equal(updBudget.status, 200);
    assert.equal(updBudget.body.item.limit, 8000);

    const delBudget = await request(app)
      .delete(`/api/budgets/${budgetId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delBudget.status, 200);

    const updGoal = await request(app)
      .put(`/api/savings/${goalId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ goalName: 'Laptop & Monitor', targetAmount: 60000 });
    assert.equal(updGoal.status, 200);
    assert.equal(updGoal.body.item.status, 'pending');

    const delGoal = await request(app)
      .delete(`/api/savings/${goalId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delGoal.status, 200);
  });

  it('preserves email dots, clears stale source on type switch, and validates bad inputs', async () => {
    const { res: userRes } = await registerUser({ email: 'first.last@gmail.com' });
    assert.equal(userRes.status, 201);
    assert.equal(userRes.body.user.email, 'first.last@gmail.com');

    const token = userRes.body.token;
    const today = new Date().toISOString().split('T')[0];

    // Create income via unified transactions endpoint
    const createTx = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'income',
        amount: 2000,
        category: 'Freelance',
        source: 'Client X',
        description: 'Design sprint',
        date: today,
      });
    assert.equal(createTx.status, 201);
    const txId = createTx.body.item._id;

    // Switch type from income to expense without sending source -> source must clear
    const switchTx = await request(app)
      .put(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'expense',
        amount: 500,
        category: 'Bills',
        description: 'Software renewal',
        date: today,
      });
    assert.equal(switchTx.status, 200);
    assert.equal(switchTx.body.item.source, '');

    // Invalid ObjectId -> 400
    const badId = await request(app)
      .delete('/api/transactions/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(badId.status, 400);

    // Invalid budget month query -> 400
    const badMonth = await request(app)
      .get('/api/budgets?month=15&year=2026')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(badMonth.status, 400);

    // Invalid negative amount -> 400
    const badAmount = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: -100,
        category: 'Food',
        description: 'Negative test',
        date: today,
      });
    assert.equal(badAmount.status, 400);

    // Delete transaction and verify Dashboard recalculates back to 0
    const delTx = await request(app)
      .delete(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delTx.status, 200);

    const dashAfter = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashAfter.status, 200);
    assert.equal(dashAfter.body.totals.availableBalance, 0);
  });

  it('upserts budgets cleanly, supports Overall budgets, and runs seedDatabase idempotently', async () => {
    const { res: userRes } = await registerUser({ email: 'upsert@example.com' });
    const token = userRes.body.token;
    const now = new Date();
    const month = now.getUTCMonth() + 1;
    const year = now.getUTCFullYear();
    const today = now.toISOString().split('T')[0];

    await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 3000, category: 'Food', description: 'Lunch', date: today });

    await request(app)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'Overall', limit: 4000, month, year });

    const upserted = await request(app)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'Overall', limit: 2500, month, year });
    assert.equal(upserted.status, 201);
    assert.equal(upserted.body.item.limit, 2500);

    const listRes = await request(app)
      .get(`/api/budgets?month=${month}&year=${year}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listRes.body.items.length, 1);
    assert.equal(listRes.body.items[0].spent, 3000);
    assert.equal(listRes.body.items[0].isExceeded, true);

    // Clear DB and verify seedDatabase creates demo user + skips when non-empty
    await Promise.all([
      User.deleteMany({}),
      Transaction.deleteMany({}),
      Budget.deleteMany({}),
      SavingsGoal.deleteMany({}),
    ]);

    const firstSeed = await seedDatabase({ closeConnection: false });
    assert.equal(firstSeed.seeded, true);

    const secondSeed = await seedDatabase({ closeConnection: false });
    assert.equal(secondSeed.seeded, false);

    const demoLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo@financefusion.com', password: 'Demo@1234' });
    assert.equal(demoLogin.status, 200);
  });
});
