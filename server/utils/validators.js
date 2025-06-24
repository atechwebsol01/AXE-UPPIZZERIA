// server/utils/validators.js
/**
 * Validate email
 * @param {String} email - Email to validate
 * @returns {Boolean} - Whether email is valid
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  
  /**
   * Validate password strength
   * @param {String} password - Password to validate
   * @returns {Object} - Validation result with isValid and message
   */
  const validatePasswordStrength = (password) => {
    if (password.length < 6) {
      return {
        isValid: false,
        message: 'Password must be at least 6 characters long'
      };
    }
    
    // Check for at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      return {
        isValid: false,
        message: 'Password must contain at least one uppercase letter'
      };
    }
    
    // Check for at least one number
    if (!/\d/.test(password)) {
      return {
        isValid: false,
        message: 'Password must contain at least one number'
      };
    }
    
    return {
      isValid: true,
      message: 'Password is strong'
    };
  };
  
  /**
   * Validate Nigerian phone number
   * @param {String} phoneNumber - Phone number to validate
   * @returns {Boolean} - Whether phone number is valid
   */
  const isValidNigerianPhone = (phoneNumber) => {
    // Remove all non-digits
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    
    // Check for Nigerian mobile number format
    // Valid formats: +234XXXXXXXXXX, 234XXXXXXXXXX, 0XXXXXXXXXX
    // Where X is 10-digit number starting with 7, 8, or 9
    if (
      // +234 format
      /^(?:\+234|234)([789]\d{9})$/.test(phoneNumber) ||
      // 0X format
      /^0([789]\d{9})$/.test(phoneNumber)
    ) {
      return true;
    }
    
    return false;
  };
  
  module.exports = {
    isValidEmail,
    validatePasswordStrength,
    isValidNigerianPhone
  };