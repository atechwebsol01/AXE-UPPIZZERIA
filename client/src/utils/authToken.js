import axios from 'axios';

/**
 * Set JWT token in Authorization header
 * @param {String} token - JWT token
 */
export const setAuthToken = (token) => {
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
export const removeAuthToken = () => {
  delete axios.defaults.headers.common['Authorization'];
};