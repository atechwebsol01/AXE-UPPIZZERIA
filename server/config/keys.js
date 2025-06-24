// server/config/keys.js
module.exports = {
    // Token secrets
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtAccessExpiry: '1h', // 1 hour
    jwtRefreshExpiry: '30d', // 30 days
    
    // Payment gateway credentials
    paystack: {
      secretKey: process.env.PAYSTACK_SECRET_KEY,
      publicKey: process.env.PAYSTACK_PUBLIC_KEY,
      webhookSecret: process.env.PAYSTACK_WEBHOOK_SECRET,
      testMode: process.env.NODE_ENV !== 'production'
    },
    
    flutterwave: {
      secretKey: process.env.FLUTTERWAVE_SECRET_KEY,
      publicKey: process.env.FLUTTERWAVE_PUBLIC_KEY,
      encryptionKey: process.env.FLUTTERWAVE_ENCRYPTION_KEY,
      webhookSecret: process.env.FLUTTERWAVE_WEBHOOK_SECRET,
      testMode: process.env.NODE_ENV !== 'production'
    },
    
    // SMS service credentials (for OTP)
    twilioSMS: {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      phoneNumber: process.env.TWILIO_PHONE_NUMBER
    },
    
    // Email service credentials
    mailjet: {
      apiKey: process.env.MAILJET_API_KEY,
      apiSecret: process.env.MAILJET_API_SECRET,
      fromEmail: process.env.MAILJET_FROM_EMAIL,
      fromName: process.env.MAILJET_FROM_NAME || 'Axe-up Pizzeria'
    },
    
    // Cloud storage
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      apiSecret: process.env.CLOUDINARY_API_SECRET
    },
    
    // Google Maps
    googleMaps: {
      apiKey: process.env.GOOGLE_MAPS_API_KEY
    },
    
    // Exchange rates API
    exchangeRates: {
      apiKey: process.env.EXCHANGE_RATES_API_KEY,
      baseUrl: 'https://api.exchangeratesapi.io/latest'
    },
    
    // App settings
    app: {
      name: 'Axe-up Pizzeria',
      url: process.env.APP_URL || 'http://localhost:3000',
      port: process.env.PORT || 5000,
      env: process.env.NODE_ENV || 'development',
      frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000'
    }
  };