const AppError = require('../utils/AppError');

function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier provided for ${err.path}.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || {});
    if (duplicateFields.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (duplicateFields.includes('category')) {
      message = 'A budget for this category and month already exists.';
    } else {
      message = 'Duplicate record conflict.';
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const firstErr = Object.values(err.errors || {})[0];
    message = firstErr ? firstErr.message : 'Validation failed.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired or invalid token. Please sign in again.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500
      ? { stack: err.stack }
      : {}),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
