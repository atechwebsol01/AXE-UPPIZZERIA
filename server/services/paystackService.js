// server/services/paystackService.js
const axios = require('axios');
const crypto = require('crypto');
const Order = require('../models/Order');
const User = require('../models/User');
const { logError, logInfo } = require('../utils/errorLogger');
const { paystack } = require('../config/keys');

// Initialize Paystack with secret key
const paystackAPI = axios.create({
  baseURL: 'https://api.paystack.co',
  headers: {
    Authorization: `Bearer ${paystack.secretKey}`,
    'Content-Type': 'application/json'
  }
});

/**
 * Initialize a payment transaction
 * @param {Object} data - Payment data
 * @returns {Promise} - Paystack API response
 */
exports.initializeTransaction = async (data) => {
  try {
    const response = await paystackAPI.post('/transaction/initialize', {
      email: data.email,
      amount: Math.round(data.amount * 100), // Convert to kobo (Paystack uses lowest currency unit)
      callback_url: data.callbackUrl,
      reference: data.reference,
      metadata: {
        order_id: data.orderId,
        custom_fields: [
          {
            display_name: 'Order Number',
            variable_name: 'order_number',
            value: data.orderNumber
          }
        ]
      }
    });

    logInfo('Paystack transaction initialized successfully', 'paystackService');
    return response.data;
  } catch (error) {
    logError(
      error.response ? error.response.data : error, 
      'paystackService'
    );
    throw new Error('Payment initialization failed');
  }
};

/**
 * Verify a payment transaction
 * @param {string} reference - Payment reference
 * @returns {Promise} - Paystack API response
 */
exports.verifyTransaction = async (reference) => {
  try {
    const response = await paystackAPI.get(`/transaction/verify/${reference}`);
    logInfo(`Payment verification successful for reference: ${reference}`, 'paystackService');
    return response.data;
  } catch (error) {
    logError(
      error.response ? error.response.data : error, 
      'paystackService'
    );
    throw new Error('Payment verification failed');
  }
};

/**
 * Process a webhook event from Paystack
 * @param {Object} event - Webhook event data
 * @returns {Promise}
 */
exports.processWebhook = async (event) => {
  try {
    logInfo(`Processing Paystack webhook: ${event.event}`, 'paystackService');
    
    // Handle different event types
    switch (event.event) {
      case 'charge.success':
        await handleSuccessfulPayment(event.data);
        break;
      
      case 'transfer.success':
        await handleSuccessfulTransfer(event.data);
        break;
      
      case 'transfer.failed':
        await handleFailedTransfer(event.data);
        break;
      
      case 'charge.failed':
        await handleFailedPayment(event.data);
        break;
      
      default:
        logInfo(`Unhandled Paystack event: ${event.event}`, 'paystackService');
    }
    
    return { status: 'success' };
  } catch (error) {
    logError(error, 'paystackService');
    throw error;
  }
};

/**
 * Validate Paystack webhook signature
 * @param {string} signature - Request signature header
 * @param {Object} payload - Request body
 * @returns {boolean} - Whether the signature is valid
 */
exports.verifyWebhookSignature = (signature, payload) => {
  try {
    const hash = crypto
      .createHmac('sha512', paystack.webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return hash === signature;
  } catch (error) {
    logError(error, 'paystackService');
    return false;
  }
};

/**
 * Handle successful payment event
 * @param {Object} data - Payment data
 * @returns {Promise}
 */
async function handleSuccessfulPayment(data) {
  try {
    // Extract order ID from metadata
    const orderId = data.metadata?.order_id;
    
    if (!orderId) {
      logError(new Error('No order ID found in payment metadata'), 'paystackService');
      return;
    }
    
    // Find and update order
    const order = await Order.findById(orderId);
    
    if (!order) {
      logError(new Error(`Order not found: ${orderId}`), 'paystackService');
      return;
    }
    
    // Update order status
    order.paymentStatus = 'completed';
    order.status = 'confirmed';
    order.paymentDetails = {
      transactionId: data.id,
      transactionReference: data.reference,
      provider: 'paystack',
      cardType: data.authorization?.card_type,
      last4: data.authorization?.last4
    };
    
    // Update status history
    order.statusHistory.push({
      status: 'confirmed',
      timestamp: new Date(),
      note: 'Payment received via Paystack'
    });
    
    await order.save();
    
    // Add loyalty points to user if applicable
    const user = await User.findById(order.user);
    
    if (user) {
      // Add 1 point for every 1000 Naira spent (rounded down)
      const pointsToAdd = Math.floor(order.total / 1000);
      user.loyaltyPoints += pointsToAdd;
      await user.save();
    }
    
    logInfo(`Successfully processed payment for order: ${orderId}`, 'paystackService');
  } catch (error) {
    logError(error, 'paystackService');
    throw error;
  }
}

/**
 * Handle failed payment event
 * @param {Object} data - Payment data
 * @returns {Promise}
 */
async function handleFailedPayment(data) {
  try {
    // Extract order ID from metadata
    const orderId = data.metadata?.order_id;
    
    if (!orderId) {
      logError(new Error('No order ID found in payment metadata'), 'paystackService');
      return;
    }
    
    // Find and update order
    const order = await Order.findById(orderId);
    
    if (!order) {
      logError(new Error(`Order not found: ${orderId}`), 'paystackService');
      return;
    }
    
    // Update order status
    order.paymentStatus = 'failed';
    
    // Update status history
    order.statusHistory.push({
      status: order.status,
      timestamp: new Date(),
      note: `Payment failed: ${data.gateway_response || 'Unknown reason'}`
    });
    
    await order.save();
    
    logInfo(`Payment failed for order: ${orderId}`, 'paystackService');
  } catch (error) {
    logError(error, 'paystackService');
    throw error;
  }
}

/**
 * Handle successful transfer event (for refunds or payouts)
 * @param {Object} data - Transfer data
 * @returns {Promise}
 */
async function handleSuccessfulTransfer(data) {
  // Implementation for refunds or delivery person payouts
  logInfo(`Successful transfer: ${JSON.stringify(data)}`, 'paystackService');
}

/**
 * Handle failed transfer event
 * @param {Object} data - Transfer data
 * @returns {Promise}
 */
async function handleFailedTransfer(data) {
  // Implementation for failed refunds or payouts
  logInfo(`Failed transfer: ${JSON.stringify(data)}`, 'paystackService');
}