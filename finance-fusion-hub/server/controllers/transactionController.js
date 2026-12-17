const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const {
  listTransactionsWithSummary,
  findOwnedTransaction,
} = require('../utils/transactionQueries');

const getTransactions = asyncHandler(async (req, res) => {
  const data = await listTransactionsWithSummary(req.user._id, req.query);
  res.status(200).json({
    success: true,
    items: data.items,
    totals: data.totals,
  });
});

const createTransaction = asyncHandler(async (req, res) => {
  const { type, amount, category, source, description, date } = req.body;

  const item = await Transaction.create({
    user: req.user._id,
    type,
    amount: Number(amount),
    category,
    source: type === 'income' ? source || '' : '',
    description,
    date,
  });

  res.status(201).json({
    success: true,
    message: 'Transaction recorded successfully.',
    item,
  });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const tx = await findOwnedTransaction(req.params.id, req.user._id);
  const { type, amount, category, source, description, date } = req.body;

  if (type !== undefined) tx.type = type;
  if (amount !== undefined) tx.amount = Number(amount);
  if (category !== undefined) tx.category = category;
  tx.source = tx.type === 'income' ? (source !== undefined ? source : tx.source || '') : '';
  if (description !== undefined) tx.description = description;
  if (date !== undefined) tx.date = date;

  await tx.save();

  res.status(200).json({
    success: true,
    message: 'Transaction updated successfully.',
    item: tx,
  });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const tx = await findOwnedTransaction(req.params.id, req.user._id);
  await tx.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Transaction deleted successfully.',
  });
});

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
