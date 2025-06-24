// server/middleware/orderMiddleware.js
const User = require('../models/User');
const { isUserVerified } = require('../services/verificationService');

const validateOrderRequest = async (req, res, next) => {
  try {
    // 1. Check if user is verified
    const isVerified = isUserVerified(req.user);
    if (!isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your account before placing an order',
        requiresVerification: true
      });
    }

    // 2. Check if billing details are complete
    const user = await User.findById(req.user.id);
    if (!user.billingDetails || !user.billingDetails.address) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your billing details before placing an order',
        requiresBillingDetails: true
      });
    }

    // 3. Check if delivery address is provided
    if (!req.body.deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required'
      });
    }

    next();
  } catch (error) {
    console.error('Order validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  validateOrderRequest
};
