const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const {
  getMonthBounds,
  getRecentMonths,
  formatMonthLabel,
} = require('../utils/dateHelpers');
const { getBudgetsWithUsage } = require('../utils/budgetQueries');

const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const currentMonth = now.getUTCMonth() + 1;
  const currentYear = now.getUTCFullYear();
  const { start: monthStart, end: monthEnd } = getMonthBounds(currentMonth, currentYear);

  const recentMonths = getRecentMonths(6, now);
  const firstTrendMonth = recentMonths[0];
  const trendStart = new Date(Date.UTC(firstTrendMonth.year, firstTrendMonth.month - 1, 1));

  const [
    overallAgg,
    monthlyAgg,
    expenseBreakdown,
    monthlyTrendAgg,
    recentTransactions,
    budgetData,
  ] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
          count: 1,
        },
      },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: trendStart, $lte: monthEnd } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
    ]),
    Transaction.find({ user: userId }).sort({ date: -1, createdAt: -1 }).limit(6).lean(),
    getBudgetsWithUsage(userId, currentMonth, currentYear),
  ]);

  const overallMap = new Map(overallAgg.map((r) => [r._id, r.total]));
  const totalIncome = overallMap.get('income') || 0;
  const totalExpenses = overallMap.get('expense') || 0;
  const availableBalance = totalIncome - totalExpenses;

  const monthlyMap = new Map(monthlyAgg.map((r) => [r._id, r.total]));
  const monthlyIncome = monthlyMap.get('income') || 0;
  const monthlyExpenses = monthlyMap.get('expense') || 0;
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate =
    monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

  const trendMap = new Map();
  for (const row of monthlyTrendAgg) {
    const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}-${row._id.type}`;
    trendMap.set(key, row.total);
  }

  const monthlyTrend = recentMonths.map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    income: trendMap.get(`${bucket.key}-income`) || 0,
    expense: trendMap.get(`${bucket.key}-expense`) || 0,
  }));

  res.status(200).json({
    success: true,
    periodLabel: formatMonthLabel(currentYear, currentMonth),
    totals: {
      totalIncome,
      totalExpenses,
      availableBalance,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      savingsRate,
    },
    monthlyTrend,
    expenseBreakdown,
    recentTransactions,
    budgetSummary: budgetData.items,
  });
});

module.exports = {
  getDashboardSummary,
};
