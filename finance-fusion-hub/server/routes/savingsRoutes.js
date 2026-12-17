const express = require('express');
const { body } = require('express-validator');
const {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  addSavingsContribution,
  deleteSavingsGoal,
} = require('../controllers/savingsController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getSavingsGoals);

router.post(
  '/',
  [
    body('goalName').trim().notEmpty().withMessage('Goal name is required.'),
    body('targetAmount').isFloat({ gt: 0 }).withMessage('Target amount must be greater than 0.'),
    body('currentAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Saved amount cannot be negative.'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required.'),
  ],
  validateRequest,
  createSavingsGoal
);

router.put(
  '/:id',
  [
    body('goalName').optional().trim().notEmpty().withMessage('Goal name cannot be empty.'),
    body('targetAmount')
      .optional()
      .isFloat({ gt: 0 })
      .withMessage('Target amount must be greater than 0.'),
    body('currentAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Saved amount cannot be negative.'),
    body('deadline').optional().isISO8601().withMessage('Valid deadline date is required.'),
  ],
  validateRequest,
  updateSavingsGoal
);

router.patch(
  '/:id/progress',
  [
    body('amount')
      .isFloat({ gt: 0 })
      .withMessage('Contribution amount must be greater than 0.'),
  ],
  validateRequest,
  addSavingsContribution
);

router.delete('/:id', deleteSavingsGoal);

module.exports = router;
