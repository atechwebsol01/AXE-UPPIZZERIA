// server/utils/responseHandler.js
/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {String} message - Success message
 * @param {*} data - Response data
 * @param {Number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (res, message, data = null, statusCode = 200) => {
    const response = {
      success: true,
      message
    };
    
    if (data !== null) {
      // Ensure data is always an array for consistent client-side handling
      response.data = Array.isArray(data) ? data : [data];
    }
    
    return res.status(statusCode).json(response);
  };
  
  /**
   * Send error response
   * @param {Object} res - Express response object
   * @param {String} message - Error message
   * @param {Number} statusCode - HTTP status code (default: 400)
   * @param {*} error - Error details (optional)
   */
  const errorResponse = (res, message, statusCode = 400, error = null) => {
    const response = {
      success: false,
      message
    };
    
    if (error !== null && process.env.NODE_ENV === 'development') {
      response.error = error;
    }
    
    return res.status(statusCode).json(response);
  };
  
  module.exports = {
    successResponse,
    errorResponse
  };