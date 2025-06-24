// server/middleware/auth.js
const jwt = require('jsonwebtoken');
const { jwtAccessSecret } = require('../config/keys');
const User = require('../models/User');
const { roles, permissions } = require('../config/roles');

/**
 * Middleware to authenticate JWT token in request headers
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
exports.protect = async (req, res, next) => {
  try {
    let token;
    
    // Check if token exists in Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    // Return error if no token provided
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }
    
    try {
      // Verify token
      const decoded = jwt.verify(token, jwtAccessSecret);
      
      // Get user from decoded token
      const user = await User.findById(decoded.id).select('-password');
      
      // Check if user exists
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists'
        });
      }
      
      // Check if user is verified
      if (!user.isVerified) {
        return res.status(403).json({
          success: false,
          message: 'Account not verified. Please verify your account.'
        });
      }
      
      // Set user in request object
      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to restrict access to specific roles
 * @param {...String} roles - Roles allowed to access
 * @returns {Function} - Express middleware
 */
exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`
      });
    }
    
    next();
  };
};

/**
 * Middleware to check if user has specific permission
 * @param {String} permission - Required permission
 * @returns {Function} - Express middleware
 */
exports.hasPermission = (requiredPermission) => {
  return (req, res, next) => {
    const rolePermissions = require('../config/roles').rolePermissions;
    
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }
    
    const userPermissions = rolePermissions[req.user.role] || [];
    
    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action'
      });
    }
    
    next();
  };
};