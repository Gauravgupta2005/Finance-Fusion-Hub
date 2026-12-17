const express = require('express');
const { body } = require('express-validator');
const {
  getExpensesList,
  createExpense,
  updateExpense,
  deleteExpense,
} = require('../controllers/expenseController');
const { EXPENSE_CATEGORIES } = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const expenseValidators = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  body('category')
    .isIn(EXPENSE_CATEGORIES)
    .withMessage('Select a valid expense category.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.'),
  body('date').isISO8601().withMessage('Valid transaction date is required.'),
];

router.use(protect);

router.get('/', getExpensesList);
router.post('/', expenseValidators, validateRequest, createExpense);
router.put('/:id', expenseValidators, validateRequest, updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
