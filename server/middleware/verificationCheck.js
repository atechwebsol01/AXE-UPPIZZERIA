// server/middleware/verificationCheck.js
const { isUserVerified } = require('../services/verificationService');

/**
 * Middleware to check if user is verified before allowing certain actions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const requireVerification = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user is verified (either email or phone)
    const isVerified = isUserVerified(req.user);
    
    if (!isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Account verification required. Please verify your email or phone number to continue.',
        requiresVerification: true
      });
    }

    next();
  } catch (error) {
    console.error('Verification check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = requireVerification;
