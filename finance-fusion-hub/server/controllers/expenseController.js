const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const {
  listTransactionsWithSummary,
  findOwnedTransaction,
} = require('../utils/transactionQueries');

const getExpensesList = asyncHandler(async (req, res) => {
  const data = await listTransactionsWithSummary(req.user._id, req.query, 'expense');
  res.status(200).json({
    success: true,
    items: data.items,
    summary: data.summary,
  });
});

const createExpense = asyncHandler(async (req, res) => {
  const { amount, category, description, date } = req.body;

  const item = await Transaction.create({
    user: req.user._id,
    type: 'expense',
    amount: Number(amount),
    category,
    source: '',
    description,
    date,
  });

  res.status(201).json({
    success: true,
    message: 'Expense recorded successfully.',
    item,
  });
});

const updateExpense = asyncHandler(async (req, res) => {
  const tx = await findOwnedTransaction(req.params.id, req.user._id, 'expense');
  const { amount, category, description, date } = req.body;

  if (amount !== undefined) tx.amount = Number(amount);
  if (category !== undefined) tx.category = category;
  if (description !== undefined) tx.description = description;
  if (date !== undefined) tx.date = date;

  await tx.save();

  res.status(200).json({
    success: true,
    message: 'Expense updated successfully.',
    item: tx,
  });
});

const deleteExpense = asyncHandler(async (req, res) => {
  const tx = await findOwnedTransaction(req.params.id, req.user._id, 'expense');
  await tx.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Expense deleted successfully.',
  });
});

module.exports = {
  getExpensesList,
  createExpense,
  updateExpense,
  deleteExpense,
};
