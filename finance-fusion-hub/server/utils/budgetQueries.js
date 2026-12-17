const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { getMonthBounds } = require('./dateHelpers');

async function getBudgetsWithUsage(userId, month, year) {
  const m = Number(month);
  const y = Number(year);
  const { start, end } = getMonthBounds(m, y);

  const [budgets, categorySpending] = await Promise.all([
    Budget.find({ user: userId, month: m, year: y }).sort({ category: 1 }).lean(),
    Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const spentMap = new Map(categorySpending.map((row) => [row._id, row.spent]));
  const totalAllExpenses = categorySpending.reduce((sum, row) => sum + row.spent, 0);

  let totalLimit = 0;
  let totalSpent = 0;
  let exceededCount = 0;

  const items = budgets.map((b) => {
    const spent =
      b.category === 'Overall' ? totalAllExpenses : spentMap.get(b.category) || 0;
    const remaining = b.limit - spent;
    const utilization = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
    const isExceeded = spent > b.limit;

    totalLimit += b.limit;
    totalSpent += spent;
    if (isExceeded) exceededCount += 1;

    return {
      ...b,
      spent,
      remaining,
      utilization,
      isExceeded,
    };
  });

  return {
    items,
    summary: {
      totalLimit,
      totalSpent,
      totalRemaining: totalLimit - totalSpent,
      exceededCount,
    },
  };
}

module.exports = {
  getBudgetsWithUsage,
};
