const express = require('express');
const { body } = require('express-validator');
const {
  getIncomeList,
  createIncome,
  updateIncome,
  deleteIncome,
} = require('../controllers/incomeController');
const { INCOME_CATEGORIES } = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const incomeValidators = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  body('category')
    .isIn(INCOME_CATEGORIES)
    .withMessage('Select a valid income category.'),
  body('source')
    .trim()
    .notEmpty()
    .withMessage('Income source is required.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.'),
  body('date').isISO8601().withMessage('Valid transaction date is required.'),
];

router.use(protect);

router.get('/', getIncomeList);
router.post('/', incomeValidators, validateRequest, createIncome);
router.put('/:id', incomeValidators, validateRequest, updateIncome);
router.delete('/:id', deleteIncome);

module.exports = router;
