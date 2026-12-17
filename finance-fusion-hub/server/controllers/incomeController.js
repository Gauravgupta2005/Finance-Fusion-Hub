const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const {
  listTransactionsWithSummary,
  findOwnedTransaction,
} = require('../utils/transactionQueries');

const getIncomeList = asyncHandler(async (req, res) => {
  const data = await listTransactionsWithSummary(req.user._id, req.query, 'income');
  res.status(200).json({
    success: true,
    items: data.items,
    summary: data.summary,
  });
});

const createIncome = asyncHandler(async (req, res) => {
  const { amount, category, source, description, date } = req.body;

  const item = await Transaction.create({
    user: req.user._id,
    type: 'income',
    amount: Number(amount),
    category,
    source: source || '',
    description,
    date,
  });

  res.status(201).json({
    success: true,
    message: 'Income recorded successfully.',
    item,
  });
});

const updateIncome = asyncHandler(async (req, res) => {
  const tx = await findOwnedTransaction(req.params.id, req.user._id, 'income');
  const { amount, category, source, description, date } = req.body;

  if (amount !== undefined) tx.amount = Number(amount);
  if (category !== undefined) tx.category = category;
  if (source !== undefined) tx.source = source;
  if (description !== undefined) tx.description = description;
  if (date !== undefined) tx.date = date;

  await tx.save();

  res.status(200).json({
    success: true,
    message: 'Income updated successfully.',
    item: tx,
  });
});

const deleteIncome = asyncHandler(async (req, res) => {
  const tx = await findOwnedTransaction(req.params.id, req.user._id, 'income');
  await tx.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Income deleted successfully.',
  });
});

module.exports = {
  getIncomeList,
  createIncome,
  updateIncome,
  deleteIncome,
};
