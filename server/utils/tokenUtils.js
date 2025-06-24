// server/utils/tokenUtils.js
const jwt = require('jsonwebtoken');
const keys = require('../config/keys');

/**
 * Generate JWT token
 * @param {String} userId - User ID to encode in token
 * @param {String} type - Token type ('access' or 'refresh')
 * @returns {String} - JWT token
 */
const generateToken = (userId, type = 'access') => {
  const secret = type === 'access' ? keys.jwtAccessSecret : keys.jwtRefreshSecret;
  const expiresIn = type === 'access' ? keys.jwtAccessExpiry : keys.jwtRefreshExpiry;
  
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

/**
 * Verify JWT token
 * @param {String} token - JWT token to verify
 * @param {String} type - Token type ('access' or 'refresh')
 * @returns {Object} - Decoded token payload or null if invalid
 */
const verifyToken = (token, type = 'access') => {
  try {
    const secret = type === 'access' ? keys.jwtAccessSecret : keys.jwtRefreshSecret;
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
};

module.exports = {
  generateToken,
  verifyToken
};