// server/utils/errorLogger.js
const fs = require('fs');
const path = require('path');
const { format } = require('date-fns');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

/**
 * Log error to file
 * @param {Error} error - Error object
 * @param {String} source - Error source
 */
const logError = (error, source = 'server') => {
  try {
    const timestamp = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
    const logFilePath = path.join(logsDir, `${format(new Date(), 'yyyy-MM-dd')}.log`);
    
    const logEntry = `[${timestamp}] [${source}] [ERROR] ${error.stack || error.message || error}\n`;
    
    fs.appendFileSync(logFilePath, logEntry);
    
    // Also log to console in development
    if (process.env.NODE_ENV !== 'production') {
      console.error(error);
    }
  } catch (err) {
    console.error('Error logging to file:', err);
  }
};

/**
 * Log info to file
 * @param {String} message - Info message
 * @param {String} source - Info source
 */
const logInfo = (message, source = 'server') => {
  try {
    const timestamp = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
    const logFilePath = path.join(logsDir, `${format(new Date(), 'yyyy-MM-dd')}.log`);
    
    const logEntry = `[${timestamp}] [${source}] [INFO] ${message}\n`;
    
    fs.appendFileSync(logFilePath, logEntry);
    
    // Also log to console in development
    if (process.env.NODE_ENV !== 'production') {
      console.info(message);
    }
  } catch (err) {
    console.error('Error logging to file:', err);
  }
};

module.exports = {
  logError,
  logInfo
};