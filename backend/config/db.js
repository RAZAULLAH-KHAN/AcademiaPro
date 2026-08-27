const mongoose = require('mongoose');
const dns = require('dns');

// Configure reliable DNS resolution for MongoDB Atlas SRV records
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore if not supported in environment
}

const connectDB = async () => {
  try {
    const mongoUri =
      process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/institute_db';

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });

    console.log(`[Database] MongoDB Connected successfully to: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[Database] MongoDB connection error: ${error.message}`);
    console.log('[Database] Note: Ensure MongoDB service is started or set MONGODB_URI in backend/.env');
    throw error;
  }
};

module.exports = { connectDB };
