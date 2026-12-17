const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, currency, monthlyIncomeTarget, monthlyTarget } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  if (name !== undefined) user.name = name;
  if (currency !== undefined) user.currency = currency;
  const targetVal = monthlyIncomeTarget !== undefined ? monthlyIncomeTarget : monthlyTarget;
  if (targetVal !== undefined) {
    user.monthlyIncomeTarget = Number(targetVal);
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toSafeObject(),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
