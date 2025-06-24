export const formatCurrency = (amount, currencyCode = 'NGN') => {
  if (amount === undefined || amount === null) {
    return ''; // Return empty string for undefined/null amounts
  }

  // Convert amount to number if it's a string
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(numericAmount)) {
    return ''; // Return empty string for invalid numbers
  }

  const options = {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  };

  try {
    // First try with full currency formatting
    return new Intl.NumberFormat('en-NG', options).format(numericAmount);
  } catch (error) {
    try {
      // If that fails, try with basic number formatting
      const formatted = new Intl.NumberFormat('en-NG', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(numericAmount);
      
      // Add currency symbol based on code
      return currencyCode === 'NGN' ? `₦${formatted}` : `${currencyCode} ${formatted}`;
    } catch (error) {
      // Ultimate fallback
      return `${currencyCode} ${numericAmount.toFixed(0)}`;
    }
  }
};