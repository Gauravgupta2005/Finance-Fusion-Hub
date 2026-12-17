const express = require('express');
const { body } = require('express-validator');
const {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { EXPENSE_CATEGORIES, INCOME_CATEGORIES } = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const transactionValidators = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense.'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  body('category')
    .trim()
    .custom((value, { req }) => {
      const allowed =
        req.body.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      if (!allowed.includes(value)) {
        throw new Error(`Invalid category for ${req.body.type}.`);
      }
      return true;
    }),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('date').isISO8601().withMessage('Valid transaction date is required.'),
];

router.use(protect);

router.get('/', getTransactions);
router.post('/', transactionValidators, validateRequest, createTransaction);
router.put('/:id', transactionValidators, validateRequest, updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;
