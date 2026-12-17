const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getJwtSecret } = require('../config/env');

function signToken(userId) {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, currency } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email address already exists.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    currency: currency || 'INR',
  });

  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user: user.toSafeObject(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: user.toSafeObject(),
  });
});

module.exports = {
  register,
  login,
};
