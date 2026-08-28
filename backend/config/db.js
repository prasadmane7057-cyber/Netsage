const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/netsage_ai';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`[Database Warning] Could not connect to MongoDB at ${mongoUri}. Error: ${error.message}`);
    console.log(`[Database] Attempting memory fallback or local mock connection...`);
    
    // If local MongoDB is offline, provide a graceful fallback message
    console.log(`[Database] Running in disconnected state / awaiting MongoDB service.`);
    return null;
  }
};

module.exports = connectDB;