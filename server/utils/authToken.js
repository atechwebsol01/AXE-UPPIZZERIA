// server/utils/authToken.js
/**
 * Set JWT token in Authorization header
 * @param {String} token - JWT token
 */
const setAuthToken = (token) => {
    if (token) {
      // Set token to Authorization header for all requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      // Delete Authorization header
      delete axios.defaults.headers.common['Authorization'];
    }
  };
  
  /**
   * Remove JWT token from Authorization header
   */
  const removeAuthToken = () => {
    delete axios.defaults.headers.common['Authorization'];
  };
  
  module.exports = {
    setAuthToken,
    removeAuthToken
  };