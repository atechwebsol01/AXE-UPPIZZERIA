// server/utils/orderUtils.js
/**
 * Generate order number
 * @returns {String} - Generated order number
 */
const generateOrderNumber = async () => {
    const Order = require('../models/Order');
    
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Get count of orders today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    
    const todayOrderCount = await Order.countDocuments({
      createdAt: { $gte: todayStart, $lte: todayEnd }
    });
    
    // Format: AXE-YYMMDD-XXXX
    const sequence = (todayOrderCount + 1).toString().padStart(4, '0');
    return `AXE-${year}${month}${day}-${sequence}`;
  };
  
  /**
   * Calculate estimated delivery time
   * @param {Date} orderDate - Order date
   * @param {Number} preparationTime - Preparation time in minutes
   * @param {Number} deliveryDistance - Delivery distance in kilometers
   * @returns {Date} - Estimated delivery time
   */
  const calculateEstimatedDeliveryTime = (orderDate, preparationTime = 20, deliveryDistance = 5) => {
    const estimatedDeliveryTime = new Date(orderDate);
    
    // Calculate delivery time based on distance (5 minutes per km)
    const deliveryTime = Math.ceil(deliveryDistance * 5);
    
    // Add preparation and delivery time
    estimatedDeliveryTime.setMinutes(
      estimatedDeliveryTime.getMinutes() + preparationTime + deliveryTime
    );
    
    return estimatedDeliveryTime;
  };
  
  /**
   * Calculate order subtotal
   * @param {Array} items - Order items
   * @returns {Number} - Order subtotal
   */
  const calculateOrderSubtotal = (items) => {
    return items.reduce((total, item) => total + item.totalPrice, 0);
  };
  
  /**
   * Calculate delivery fee
   * @param {Number} subtotal - Order subtotal
   * @param {Number} distance - Delivery distance in kilometers
   * @returns {Number} - Delivery fee
   */
  const calculateDeliveryFee = (subtotal, distance = 5) => {
    // Base delivery fee
    let deliveryFee = 1000; // 1000 Naira base fee
    
    // Free delivery for orders above 10,000 Naira
    if (subtotal >= 10000) {
      return 0;
    }
    
    // Additional fee for distances over 5km
    if (distance > 5) {
      deliveryFee += Math.ceil(distance - 5) * 200; // 200 Naira per additional km
    }
    
    return deliveryFee;
  };
  
  module.exports = {
    generateOrderNumber,
    calculateEstimatedDeliveryTime,
    calculateOrderSubtotal,
    calculateDeliveryFee
  };