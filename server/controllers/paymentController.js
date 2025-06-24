// server/controllers/paymentController.js
const Order = require('../models/Order');
const Promotion = require('../models/Promotion');
const User = require('../models/User');
const Token = require('../models/Token');
const paystackService = require('../services/paystackService');
const { logError } = require('../utils/errorLogger');
const { formatCurrency } = require('../utils/formatters');

/**
 * Initialize Paystack payment
 * @route POST /api/payments/paystack/initialize
 * @access Private
 */
exports.initializePaystackPayment = async (req, res) => {
  try {
    const { amount, email, reference, orderId, orderNumber } = req.body;
    
    // Validate request
    if (!amount || !email || !reference || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to make payment for this order'
      });
    }
    
    // Check if order is already paid
    if (order.paymentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'This order has already been paid for'
      });
    }
    
    // Initialize payment
    const callbackUrl = `${process.env.FRONTEND_URL}/payment/verify`;
    
    const paystackResponse = await paystackService.initializeTransaction({
      email,
      amount,
      callbackUrl,
      reference,
      orderId,
      orderNumber
    });
    
    res.status(200).json({
      success: true,
      message: 'Payment initialization successful',
      data: {
        authorizationUrl: paystackResponse.data.authorization_url,
        reference: paystackResponse.data.reference,
        accessCode: paystackResponse.data.access_code
      }
    });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to initialize payment. Please try again later.'
    });
  }
};

/**
 * Verify Paystack payment
 * @route POST /api/payments/paystack/verify
 * @access Private
 */
exports.verifyPaystackPayment = async (req, res) => {
  try {
    const { reference, orderId } = req.body;
    
    // Validate request
    if (!reference || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide reference and order ID'
      });
    }
    
    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to verify payment for this order'
      });
    }
    
    // Verify payment
    const verificationResponse = await paystackService.verifyTransaction(reference);
    
    if (verificationResponse.status && verificationResponse.data.status === 'success') {
      // Update order payment status
      order.paymentStatus = 'completed';
      order.paymentDetails = {
        transactionId: verificationResponse.data.id,
        transactionReference: verificationResponse.data.reference,
        provider: 'paystack',
        cardType: verificationResponse.data.authorization?.card_type,
        last4: verificationResponse.data.authorization?.last4
      };
      
      // Update order status if it's pending
      if (order.status === 'pending') {
        order.status = 'confirmed';
        order.statusHistory.push({
          status: 'confirmed',
          timestamp: new Date(),
          note: 'Payment confirmed via Paystack'
        });
      }
      
      await order.save();
      
      // Add loyalty points to user (1 point for every NGN 1000 spent)
      const user = await User.findById(order.user);
      if (user) {
        const pointsToAdd = Math.floor(order.total / 1000);
        user.loyaltyPoints += pointsToAdd;
        await user.save();
      }
      
      res.status(200).json({
        success: true,
        message: 'Payment verification successful',
        data: {
          status: 'success',
          order: {
            id: order._id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus
          }
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment verification failed',
        data: {
          status: 'failed'
        }
      });
    }
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment. Please try again later.'
    });
  }
};

/**
 * Handle Paystack webhook
 * @route POST /api/payments/paystack/webhook
 * @access Public
 */
exports.paystackWebhook = async (req, res) => {
  try {
    // Verify webhook signature
    const signature = req.headers['x-paystack-signature'];
    if (!signature || !paystackService.verifyWebhookSignature(signature, req.body)) {
      return res.status(400).json({ status: 'Signature verification failed' });
    }
    
    // Process webhook
    await paystackService.processWebhook(req.body);
    
    res.status(200).json({ status: 'Webhook processed successfully' });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({ status: 'Webhook processing failed' });
  }
};

/**
 * Initialize Flutterwave payment
 * @route POST /api/payments/flutterwave/initialize
 * @access Private
 */
exports.initializeFlutterwavePayment = async (req, res) => {
  // Placeholder implementation
  res.status(501).json({
    success: false,
    message: 'Flutterwave payment not implemented'
  });
};

/**
 * Verify Flutterwave payment
 * @route POST /api/payments/flutterwave/verify
 * @access Private
 */
exports.verifyFlutterwavePayment = async (req, res) => {
  // Placeholder implementation
  res.status(501).json({
    success: false,
    message: 'Flutterwave payment not implemented'
  });
};

/**
 * Handle Flutterwave webhook
 * @route POST /api/payments/flutterwave/webhook
 * @access Public
 */
exports.flutterwaveWebhook = async (req, res) => {
  // Placeholder implementation
  res.status(501).json({
    success: false,
    message: 'Flutterwave webhook not implemented'
  });
};

/**
 * Initialize bank transfer payment
 * @route POST /api/payments/bank-transfer/initialize
 * @access Private
 */
exports.initializeBankTransfer = async (req, res) => {
  try {
    const { orderId } = req.body;
    
    // Validate request
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide order ID'
      });
    }
    
    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to make payment for this order'
      });
    }
    
    // Generate reference
    const reference = `BT-${order.orderNumber}-${Date.now()}`;
    
    // Update order payment details
    order.paymentDetails = {
      transactionReference: reference,
      provider: 'bank_transfer'
    };
    
    await order.save();
    
    res.status(200).json({
      success: true,
      message: 'Bank transfer initialized',
      data: {
        reference,
        amount: order.total,
        bankDetails: {
          bankName: 'Axe-up Bank',
          accountNumber: '0123456789',
          accountName: 'Axe-up Pizzeria',
          sortCode: '010101'
        }
      }
    });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to initialize bank transfer. Please try again later.'
    });
  }
};

/**
 * Verify bank transfer payment
 * @route POST /api/payments/bank-transfer/verify
 * @access Private
 */
exports.verifyBankTransfer = async (req, res) => {
  try {
    const { orderId, reference } = req.body;
    
    // Validate request
    if (!orderId || !reference) {
      return res.status(400).json({
        success: false,
        message: 'Please provide order ID and reference'
      });
    }
    
    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to verify payment for this order'
      });
    }
    
    // Check if reference matches
    if (!order.paymentDetails || order.paymentDetails.transactionReference !== reference) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reference'
      });
    }
    
    // In a real app, you'd verify with your bank API
    // This is a placeholder implementation
    
    // Update order payment status
    if (req.user.role === 'admin') {
      order.paymentStatus = 'completed';
      
      // Update order status if it's pending
      if (order.status === 'pending') {
        order.status = 'confirmed';
        order.statusHistory.push({
          status: 'confirmed',
          timestamp: new Date(),
          note: 'Payment confirmed via bank transfer'
        });
      }
      
      await order.save();
      
      // Add loyalty points to user
      const user = await User.findById(order.user);
      if (user) {
        const pointsToAdd = Math.floor(order.total / 1000);
        user.loyaltyPoints += pointsToAdd;
        await user.save();
      }
      
      res.status(200).json({
        success: true,
        message: 'Payment verification successful',
        data: {
          status: 'success',
          order: {
            id: order._id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus
          }
        }
      });
    } else {
      res.status(200).json({
        success: true,
        message: 'Payment verification request submitted',
        data: {
          status: 'pending',
          order: {
            id: order._id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus
          }
        }
      });
    }
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to verify bank transfer. Please try again later.'
    });
  }
};

/**
 * Initialize cash on delivery payment
 * @route POST /api/payments/cash-on-delivery/initialize
 * @access Private
 */
exports.initializeCashOnDelivery = async (req, res) => {
  try {
    const { orderId } = req.body;
    
    // Validate request
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide order ID'
      });
    }
    
    // Check if order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to make payment for this order'
      });
    }
    
    // Update order payment details
    order.paymentDetails = {
      provider: 'cash_on_delivery'
    };
    
    // Confirm order
    order.status = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      timestamp: new Date(),
      note: 'Order confirmed with cash on delivery payment method'
    });
    
    await order.save();
    
    res.status(200).json({
      success: true,
      message: 'Cash on delivery payment initialized',
      data: {
        order: {
          id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus: order.paymentStatus
        }
      }
    });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to initialize cash on delivery payment. Please try again later.'
    });
  }
};

/**
 * Initialize crypto payment
 * @route POST /api/payments/crypto/initialize
 * @access Private
 */
exports.initializeCryptoPayment = async (req, res) => {
  // Placeholder implementation
  res.status(501).json({
    success: false,
    message: 'Crypto payment not implemented'
  });
};

/**
 * Verify crypto payment
 * @route POST /api/payments/crypto/verify
 * @access Private
 */
exports.verifyCryptoPayment = async (req, res) => {
  // Placeholder implementation
  res.status(501).json({
    success: false,
    message: 'Crypto payment not implemented'
  });
};

/**
 * Get payment methods
 * @route GET /api/payments/methods
 * @access Public
 */
exports.getPaymentMethods = async (req, res) => {
  try {
    const paymentMethods = [
      {
        id: 'paystack',
        name: 'Credit/Debit Card',
        description: 'Pay with your card via Paystack',
        icon: 'credit-card',
        enabled: true
      },
      {
        id: 'bank_transfer',
        name: 'Bank Transfer',
        description: 'Pay by transferring to our bank account',
        icon: 'bank',
        enabled: true
      },
      {
        id: 'cash_on_delivery',
        name: 'Cash on Delivery',
        description: 'Pay with cash when your order arrives',
        icon: 'cash',
        enabled: true
      },
      {
        id: 'flutterwave',
        name: 'Flutterwave',
        description: 'Pay with Flutterwave',
        icon: 'flutterwave',
        enabled: false
      },
      {
        id: 'crypto',
        name: 'Cryptocurrency',
        description: 'Pay with Bitcoin or Ethereum',
        icon: 'bitcoin',
        enabled: false
      }
    ];
    
    res.status(200).json({
      success: true,
      data: paymentMethods
    });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to get payment methods. Please try again later.'
    });
  }
};

/**
 * Validate promo code
 * @route POST /api/payments/promo-code/validate
 * @access Private
 */
exports.validatePromoCode = async (req, res) => {
  try {
    const { code } = req.body;
    
    // Find promotion
    const promotion = await Promotion.findOne({
      code: code.toUpperCase(),
      isActive: true,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() }
    });
    
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired promo code'
      });
    }
    
    // Check usage limit
    if (promotion.usageLimit && promotion.currentUsageCount >= promotion.usageLimit) {
      return res.status(400).json({
        success: false,
        message: 'This promotion code has reached its usage limit'
      });
    }
    
    // Check if user has already used this code
    const userOrders = await Order.find({
      user: req.user._id,
      promoCode: code.toUpperCase()
    });
    
    if (userOrders.length >= promotion.userLimit) {
      return res.status(400).json({
        success: false,
        message: `You have already used this promo code ${promotion.userLimit} times`
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Promo code validated successfully',
      data: {
        code: promotion.code,
        discountType: promotion.discountType,
        discountValue: promotion.discountValue,
        minimumOrderAmount: promotion.minimumOrderAmount,
        maxDiscountAmount: promotion.maxDiscountAmount
      }
    });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to validate promo code. Please try again later.'
    });
  }
};

/**
 * Get user transactions
 * @route GET /api/payments/transactions
 * @access Private
 */
exports.getUserTransactions = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
      paymentStatus: { $ne: 'pending' }
    })
      .select('orderNumber total paymentStatus paymentDetails createdAt')
      .sort({ createdAt: -1 });
    
    const transactions = orders.map(order => ({
      id: order._id,
      orderNumber: order.orderNumber,
      amount: order.total,
      status: order.paymentStatus,
      paymentMethod: order.paymentDetails?.provider || 'unknown',
      reference: order.paymentDetails?.transactionReference || '',
      date: order.createdAt
    }));
    
    res.status(200).json({
      success: true,
      data: transactions
    });
  } catch (error) {
    logError(error, 'paymentController');
    res.status(500).json({
      success: false,
      message: 'Failed to get transactions. Please try again later.'
    });
  }
};