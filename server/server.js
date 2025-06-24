// server/server.js
require('dotenv').config();
const app = require('./app');
const { logInfo } = require('./utils/errorLogger');

// Get port from environment or default to 5000
const PORT = process.env.PORT || 5000;

// Start server
const server = app.listen(PORT, () => {
  logInfo(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Server running on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  
  // Log error and gracefully exit
  logInfo('Unhandled Rejection. Shutting down server...', 'server');
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  
  // Log error and gracefully exit
  logInfo('Uncaught Exception. Shutting down server...', 'server');
  process.exit(1);
});