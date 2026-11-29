const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 5000;

let server;

const startServer = async () => {
  // Connect to Database
  await connectDB();

  // Start HTTP Server
  server = app.listen(PORT, () => {
    console.log(`🚀 [Server]: Operational in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
  });
};

// Graceful Shutdown Handler
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 [Server]: Received ${signal}. Initiating graceful shutdown...`);
  if (server) {
    server.close(async () => {
      console.log('🔒 [Server]: HTTP server closed.');
      try {
        await mongoose.connection.close(false);
        console.log('🔒 [MongoDB]: Database connection cleanly closed.');
      } catch (err) {
        console.error('Error closing database connection:', err.message);
      }
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer();
