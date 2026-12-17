require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');
const SavingsGoal = require('./models/SavingsGoal');

async function seedDatabase({ closeConnection = true } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('Database is not empty. Skipping seed to preserve existing records.');
    return { seeded: false };
  }

  const demoUser = await User.create({
    name: 'Aarav Demo',
    email: 'demo@financefusion.com',
    password: 'Demo@1234',
    currency: 'INR',
    monthlyIncomeTarget: 95000,
  });

  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  const prevMonthDate = new Date(Date.UTC(year, now.getUTCMonth() - 1, 15));
  const currentDate = (day) =>
    new Date(Date.UTC(year, now.getUTCMonth(), Math.min(day, now.getUTCDate() || 1)));

  await Transaction.insertMany([
    {
      user: demoUser._id,
      type: 'income',
      amount: 85000,
      category: 'Salary',
      source: 'Apex Systems Pvt Ltd',
      description: 'Monthly Salary Credit',
      date: currentDate(1),
    },
    {
      user: demoUser._id,
      type: 'income',
      amount: 18000,
      category: 'Freelance',
      source: 'Studio North',
      description: 'UI Architecture Advisory',
      date: currentDate(6),
    },
    {
      user: demoUser._id,
      type: 'expense',
      amount: 6200,
      category: 'Food',
      description: 'Groceries & Fresh Produce',
      date: currentDate(3),
    },
    {
      user: demoUser._id,
      type: 'expense',
      amount: 4500,
      category: 'Shopping',
      description: 'Home Desk Accessories',
      date: currentDate(5),
    },
    {
      user: demoUser._id,
      type: 'expense',
      amount: 3100,
      category: 'Travel',
      description: 'Metro Pass & Intercity Cab',
      date: currentDate(7),
    },
    {
      user: demoUser._id,
      type: 'expense',
      amount: 5400,
      category: 'Bills',
      description: 'Electricity, Fiber & Mobile',
      date: currentDate(8),
    },
    {
      user: demoUser._id,
      type: 'expense',
      amount: 1800,
      category: 'Healthcare',
      description: 'Dental Checkup & Pharmacy',
      date: currentDate(10),
    },
    {
      user: demoUser._id,
      type: 'income',
      amount: 82000,
      category: 'Salary',
      source: 'Apex Systems Pvt Ltd',
      description: 'Previous Month Salary',
      date: prevMonthDate,
    },
    {
      user: demoUser._id,
      type: 'expense',
      amount: 24500,
      category: 'Bills',
      description: 'Previous Month Rent & Utilities',
      date: prevMonthDate,
    },
  ]);

  await Budget.insertMany([
    { user: demoUser._id, category: 'Food', limit: 6000, month, year },
    { user: demoUser._id, category: 'Shopping', limit: 8000, month, year },
    { user: demoUser._id, category: 'Travel', limit: 5000, month, year },
    { user: demoUser._id, category: 'Bills', limit: 6500, month, year },
  ]);

  await SavingsGoal.create([
    {
      user: demoUser._id,
      goalName: 'Emergency Reserve',
      targetAmount: 100000,
      currentAmount: 45000,
      deadline: new Date(Date.UTC(year + 1, 5, 30)),
    },
    {
      user: demoUser._id,
      goalName: 'Laptop Upgrade Fund',
      targetAmount: 60000,
      currentAmount: 60000,
      deadline: new Date(Date.UTC(year, now.getUTCMonth(), 28)),
    },
  ]);

  console.log('Seeded demo user (demo@financefusion.com / Demo@1234), transactions, budgets, and savings goals.');
  if (closeConnection) {
    await mongoose.disconnect();
  }
  return { seeded: true, userId: demoUser._id };
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase({ closeConnection: true }))
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error('Seed failed:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seedDatabase };
