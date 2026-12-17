const Transaction = require('../models/Transaction');
const SavingsGoal = require('../models/SavingsGoal');
const asyncHandler = require('../utils/asyncHandler');
const { buildDateRangeFilter, formatMonthLabel } = require('../utils/dateHelpers');

const getReportsOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const dateRange = buildDateRangeFilter(req.query.startDate, req.query.endDate);
  const matchStage = {
    user: userId,
    ...(dateRange ? { date: dateRange } : {}),
  };

  const [totalsAgg, monthlyAgg, categoryAnalysis, goals] = await Promise.all([
    Transaction.aggregate([
      { $match: matchStage },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: matchStage },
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
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Transaction.aggregate([
      { $match: { ...matchStage, type: 'expense' } },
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
    SavingsGoal.find({ user: userId }).sort({ deadline: 1 }),
  ]);

  const totalMap = new Map(totalsAgg.map((r) => [r._id, r.total]));
  const totalIncome = totalMap.get('income') || 0;
  const totalExpense = totalMap.get('expense') || 0;
  const netSavings = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  const monthlyMap = new Map();
  for (const row of monthlyAgg) {
    const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
    if (!monthlyMap.has(key)) {
      monthlyMap.set(key, {
        key,
        year: row._id.year,
        month: row._id.month,
        label: formatMonthLabel(row._id.year, row._id.month),
        income: 0,
        expense: 0,
        savings: 0,
      });
    }
    const bucket = monthlyMap.get(key);
    if (row._id.type === 'income') bucket.income = row.total;
    if (row._id.type === 'expense') bucket.expense = row.total;
    bucket.savings = bucket.income - bucket.expense;
  }

  const monthlyReport = Array.from(monthlyMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  const formattedGoals = goals.map((g) => g.toJSONWithProgress());
  const totalSaved = formattedGoals.reduce((acc, g) => acc + g.currentAmount, 0);
  const totalTarget = formattedGoals.reduce((acc, g) => acc + g.targetAmount, 0);
  const overallProgress =
    totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  res.status(200).json({
    success: true,
    summary: {
      totalIncome,
      totalExpense,
      netSavings,
      savingsRate,
    },
    monthlyReport,
    categoryAnalysis,
    savingsOverview: {
      totalSaved,
      totalTarget,
      overallProgress,
      goals: formattedGoals,
    },
  });
});

module.exports = {
  getReportsOverview,
};
