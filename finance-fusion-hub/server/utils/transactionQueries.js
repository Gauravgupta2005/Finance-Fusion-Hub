const Transaction = require('../models/Transaction');
const AppError = require('./AppError');
const { buildDateRangeFilter, getMonthBounds } = require('./dateHelpers');

function buildTransactionFilter(userId, query = {}, forcedType = null) {
  const filter = { user: userId };
  const activeType = forcedType || query.type;

  if (activeType === 'income' || activeType === 'expense') {
    filter.type = activeType;
  }

  if (query.category) {
    filter.category = query.category;
  }

  const dateRange = buildDateRangeFilter(query.startDate, query.endDate);
  if (dateRange) {
    filter.date = dateRange;
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ description: regex }, { category: regex }, { source: regex }];
  }

  return filter;
}

async function listTransactionsWithSummary(userId, query = {}, forcedType = null) {
  const filter = buildTransactionFilter(userId, query, forcedType);
  const items = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).lean();

  let totalAmount = 0;
  let incomeTotal = 0;
  let expenseTotal = 0;
  const byCategory = {};

  for (const item of items) {
    totalAmount += item.amount;
    if (item.type === 'income') incomeTotal += item.amount;
    if (item.type === 'expense') expenseTotal += item.amount;
    byCategory[item.category] = (byCategory[item.category] || 0) + item.amount;
  }

  let topCategory = null;
  let topCategoryAmount = 0;
  for (const [cat, amt] of Object.entries(byCategory)) {
    if (amt > topCategoryAmount) {
      topCategory = cat;
      topCategoryAmount = amt;
    }
  }

  const now = new Date();
  const { start, end } = getMonthBounds(now.getUTCMonth() + 1, now.getUTCFullYear());
  const monthFilter = {
    user: userId,
    ...(forcedType ? { type: forcedType } : {}),
    date: { $gte: start, $lte: end },
  };
  const monthAgg = await Transaction.aggregate([
    { $match: monthFilter },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  return {
    items,
    summary: {
      count: items.length,
      totalAmount,
      currentMonthAmount: monthAgg[0]?.total || 0,
      topCategory,
      topCategoryAmount,
    },
    totals: {
      income: incomeTotal,
      expense: expenseTotal,
      net: incomeTotal - expenseTotal,
    },
  };
}

async function findOwnedTransaction(id, userId, expectedType = null) {
  const tx = await Transaction.findOne({ _id: id, user: userId });
  if (!tx) {
    throw new AppError('Transaction record not found.', 404);
  }
  if (expectedType && tx.type !== expectedType) {
    throw new AppError(`Record does not belong to ${expectedType} ledger.`, 400);
  }
  return tx;
}

module.exports = {
  listTransactionsWithSummary,
  findOwnedTransaction,
};
