const express = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const emailNormalizerOptions = {
  gmail_remove_dots: false,
  gmail_remove_subaddress: false,
  outlookdotcom_remove_subaddress: false,
  yahoo_remove_subaddress: false,
  icloud_remove_subaddress: false,
};

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Valid email is required.')
      .normalizeEmail(emailNormalizerOptions),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('currency')
      .optional()
      .isIn(['INR', 'USD', 'EUR', 'GBP'])
      .withMessage('Unsupported currency selected.'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Valid email is required.')
      .normalizeEmail(emailNormalizerOptions),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  login
);

module.exports = router;
