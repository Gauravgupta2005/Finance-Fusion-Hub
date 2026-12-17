const SavingsGoal = require('../models/SavingsGoal');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getSavingsGoals = asyncHandler(async (req, res) => {
  const goals = await SavingsGoal.find({ user: req.user._id }).sort({
    status: -1,
    deadline: 1,
    createdAt: -1,
  });

  const items = goals.map((g) => g.toJSONWithProgress());

  let totalTarget = 0;
  let totalSaved = 0;
  let completedCount = 0;
  let pendingCount = 0;

  for (const g of items) {
    totalTarget += g.targetAmount;
    totalSaved += g.currentAmount;
    if (g.status === 'completed') completedCount += 1;
    else pendingCount += 1;
  }

  res.status(200).json({
    success: true,
    items,
    summary: {
      totalTarget,
      totalSaved,
      completedCount,
      pendingCount,
    },
  });
});

const createSavingsGoal = asyncHandler(async (req, res) => {
  const { goalName, targetAmount, currentAmount, deadline } = req.body;

  const goal = await SavingsGoal.create({
    user: req.user._id,
    goalName,
    targetAmount: Number(targetAmount),
    currentAmount: Number(currentAmount || 0),
    deadline,
  });

  res.status(201).json({
    success: true,
    message: 'Savings goal created successfully.',
    item: goal.toJSONWithProgress(),
  });
});

const updateSavingsGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) {
    throw new AppError('Savings goal not found.', 404);
  }

  const { goalName, targetAmount, currentAmount, deadline } = req.body;
  if (goalName !== undefined) goal.goalName = goalName;
  if (targetAmount !== undefined) goal.targetAmount = Number(targetAmount);
  if (currentAmount !== undefined) goal.currentAmount = Number(currentAmount);
  if (deadline !== undefined) goal.deadline = deadline;

  await goal.save();

  res.status(200).json({
    success: true,
    message: 'Savings goal updated successfully.',
    item: goal.toJSONWithProgress(),
  });
});

const addSavingsContribution = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) {
    throw new AppError('Savings goal not found.', 404);
  }

  const amount = Number(req.body.amount);
  goal.currentAmount += amount;
  await goal.save();

  res.status(200).json({
    success: true,
    message: 'Savings contribution added.',
    item: goal.toJSONWithProgress(),
  });
});

const deleteSavingsGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) {
    throw new AppError('Savings goal not found.', 404);
  }

  await goal.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Savings goal deleted successfully.',
  });
});

module.exports = {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  addSavingsContribution,
  deleteSavingsGoal,
};
