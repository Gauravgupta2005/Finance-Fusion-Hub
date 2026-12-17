const mongoose = require('mongoose');
const { EXPENSE_CATEGORIES } = require('./Transaction');

const BUDGET_CATEGORIES = [...EXPENSE_CATEGORIES, 'Overall'];

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: BUDGET_CATEGORIES,
      required: [true, 'Category is required'],
    },
    limit: {
      type: Number,
      required: [true, 'Monthly budget limit is required'],
      min: [1, 'Budget limit must be at least 1'],
    },
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: [1, 'Month must be between 1 and 12'],
      max: [12, 'Month must be between 1 and 12'],
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [2000, 'Year must be 2000 or later'],
      max: [2100, 'Year must be 2100 or earlier'],
    },
  },
  {
    timestamps: true,
  }
);

budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
module.exports.BUDGET_CATEGORIES = BUDGET_CATEGORIES;
