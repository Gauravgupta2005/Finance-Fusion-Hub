require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Finance Fusion Hub API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection failed. Server did not start.');
    console.error('Reason:', error.message);
    console.error(
      'Check MONGO_URI in server/.env (local mongod on 127.0.0.1:27017 or your MongoDB Atlas connection string).'
    );
    process.exit(1);
  }
}

startServer();
