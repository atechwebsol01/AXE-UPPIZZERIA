// server/config/corsOptions.js
const allowedOrigins = [
    'http://localhost:3000',
    'https://axe-uppizzeria.com.ng'
  ];
  
  const corsOptions = {
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl requests)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1) {
        // Origin allowed
        callback(null, true);
      } else {
        // Origin not allowed
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200,
    maxAge: 86400 // 24 hours in seconds
  };
  
  module.exports = corsOptions;