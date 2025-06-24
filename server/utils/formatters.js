// server/utils/formatters.js
/**
 * Format currency
 * @param {Number} amount - Amount to format
 * @param {String} currency - Currency code (default: 'NGN')
 * @returns {String} - Formatted currency
 */
const formatCurrency = (amount, currency = 'NGN') => {
    const formatter = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    
    return formatter.format(amount);
  };
  
  /**
   * Format date and time
   * @param {Date|String} date - Date to format
   * @param {String} format - Format type ('date', 'time', 'datetime')
   * @returns {String} - Formatted date
   */
  const formatDate = (date, format = 'date') => {
    const dateObj = new Date(date);
    
    switch (format) {
      case 'date':
        return dateObj.toLocaleDateString('en-NG', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      case 'time':
        return dateObj.toLocaleTimeString('en-NG', {
          hour: '2-digit',
          minute: '2-digit'
        });
      case 'datetime':
        return dateObj.toLocaleString('en-NG', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      default:
        return dateObj.toLocaleString('en-NG');
    }
  };
  
  /**
   * Format phone number to international format
   * @param {String} phoneNumber - Phone number to format
   * @returns {String} - Formatted phone number
   */
  const formatPhoneNumber = (phoneNumber) => {
    // Remove all non-digits
    let cleanNumber = phoneNumber.replace(/\D/g, '');
    
    // Add country code if missing
    if (cleanNumber.length === 10) {
      // Assuming Nigerian number without country code
      cleanNumber = `234${cleanNumber.substring(1)}`;
    }
    
    // Format with plus sign
    return `+${cleanNumber}`;
  };
  
  module.exports = {
    formatCurrency,
    formatDate,
    formatPhoneNumber
  };
  
  