const Budget = require('../models/Budget');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getBudgetsWithUsage } = require('../utils/budgetQueries');

const getBudgets = asyncHandler(async (req, res) => {
  const now = new Date();
  const month = Number(req.query.month) || now.getUTCMonth() + 1;
  const year = Number(req.query.year) || now.getUTCFullYear();

  const data = await getBudgetsWithUsage(req.user._id, month, year);

  res.status(200).json({
    success: true,
    month,
    year,
    items: data.items,
    summary: data.summary,
  });
});

const createBudget = asyncHandler(async (req, res) => {
  const { category, limit, month, year } = req.body;

  const budget = await Budget.findOneAndUpdate(
    {
      user: req.user._id,
      category,
      month: Number(month),
      year: Number(year),
    },
    {
      $set: {
        limit: Number(limit),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  res.status(201).json({
    success: true,
    message: 'Budget saved successfully.',
    item: budget,
  });
});

const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
  if (!budget) {
    throw new AppError('Budget record not found.', 404);
  }

  const { limit } = req.body;
  if (limit !== undefined) {
    budget.limit = Number(limit);
  }

  await budget.save();

  res.status(200).json({
    success: true,
    message: 'Budget updated successfully.',
    item: budget,
  });
});

const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
  if (!budget) {
    throw new AppError('Budget record not found.', 404);
  }

  await budget.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Budget deleted successfully.',
  });
});

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};
