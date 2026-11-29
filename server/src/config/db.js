const mongoose = require('mongoose');

/**
 * Sanitizes MongoDB connection URI for safe console logging
 */
const sanitizeMongoUri = (uri) => {
  if (!uri) return 'undefined';
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
};

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri || mongoUri.includes('<username>')) {
      console.warn('⚠️ [MongoDB] MONGO_URI is currently set to placeholder in server/.env.');
      console.warn('⚠️ [MongoDB] Application is operating in resilient fallback mode until Atlas credentials are provided.');
      return null;
    }

    const options = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    console.log(`Connecting to MongoDB: ${sanitizeMongoUri(mongoUri)}...`);
    const conn = await mongoose.connect(mongoUri, options);
    console.log(`✅ [MongoDB Connected]: ${conn.connection.host} / Database: ${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('❌ [MongoDB Runtime Error]:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ [MongoDB Connection Lost]: Retrying connection in background...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ [MongoDB Reconnected]');
    });

    return conn;
  } catch (error) {
    console.error('❌ [MongoDB Initial Connection Failed]:', error.message);
    return null;
  }
};

module.exports = connectDB;
