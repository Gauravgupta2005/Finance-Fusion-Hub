const express = require('express');
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);

router.put(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be 2–80 characters.'),
    body('currency')
      .optional()
      .isIn(['INR', 'USD', 'EUR', 'GBP'])
      .withMessage('Unsupported currency.'),
    body('monthlyIncomeTarget')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Monthly target cannot be negative.'),
  ],
  validateRequest,
  updateProfile
);

router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
  ],
  validateRequest,
  changePassword
);

module.exports = router;
