// server/middleware/logger.js
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Create a write stream for access logs
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, 'access.log'),
  { flags: 'a' }
);

// Create a write stream for error logs
const errorLogStream = fs.createWriteStream(
  path.join(logsDir, 'error.log'),
  { flags: 'a' }
);

// Custom token for request body (omit sensitive data)
morgan.token('body', (req) => {
  const body = { ...req.body };
  
  // Remove sensitive information
  if (body.password) body.password = '[FILTERED]';
  if (body.confirmPassword) body.confirmPassword = '[FILTERED]';
  if (body.otp) body.otp = '[FILTERED]';
  if (body.token) body.token = '[FILTERED]';
  if (body.refreshToken) body.refreshToken = '[FILTERED]';
  
  return JSON.stringify(body);
});

// Logger for development
const developmentLogger = morgan('dev');

// Logger for production
const productionLogger = morgan(
  ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :body - :response-time ms',
  { stream: accessLogStream }
);

// Error logger
const errorLogger = morgan(
  ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :body - :response-time ms',
  {
    stream: errorLogStream,
    skip: (req, res) => res.statusCode < 400
  }
);

// Choose logger based on environment
const logger = process.env.NODE_ENV === 'production'
  ? [productionLogger, errorLogger]
  : developmentLogger;

module.exports = logger;