const mongoose = require('mongoose');

async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined.');
  }
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
  });
  if (process.env.NODE_ENV !== 'test') {
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }
  return conn;
}

module.exports = connectDB;
