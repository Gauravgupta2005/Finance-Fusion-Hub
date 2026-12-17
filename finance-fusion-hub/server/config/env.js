function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable must be configured in production.');
    }
    return 'dev_only_jwt_secret_configure_in_env';
  }
  return secret;
}

module.exports = {
  getJwtSecret,
};
