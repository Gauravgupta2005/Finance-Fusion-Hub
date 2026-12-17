const express = require('express');
const { body, query } = require('express-validator');
const {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} = require('../controllers/budgetController');
const { BUDGET_CATEGORIES } = require('../models/Budget');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get(
  '/',
  [
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be 1–12.'),
    query('year').optional().isInt({ min: 2000, max: 2100 }).withMessage('Valid year required.'),
  ],
  validateRequest,
  getBudgets
);

router.post(
  '/',
  [
    body('category').isIn(BUDGET_CATEGORIES).withMessage('Valid budget category required.'),
    body('limit').isFloat({ gt: 0 }).withMessage('Limit must be greater than 0.'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be 1–12.'),
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('Valid year required.'),
  ],
  validateRequest,
  createBudget
);

router.put(
  '/:id',
  [body('limit').isFloat({ gt: 0 }).withMessage('Limit must be greater than 0.')],
  validateRequest,
  updateBudget
);

router.delete('/:id', deleteBudget);

module.exports = router;
