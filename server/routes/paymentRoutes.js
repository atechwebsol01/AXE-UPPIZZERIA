// server/routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');

// Paystack routes
router.post(
  '/paystack/initialize',
  protect,
  [
    check('amount', 'Amount is required').isNumeric(),
    check('email', 'Email is required').isEmail(),
    check('reference', 'Reference is required').not().isEmpty(),
    check('orderId', 'Order ID is required').not().isEmpty()
  ],
  validate,
  paymentController.initializePaystackPayment
);

router.post(
  '/paystack/verify',
  protect,
  check('reference', 'Reference is required').not().isEmpty(),
  validate,
  paymentController.verifyPaystackPayment
);

router.post(
  '/paystack/webhook',
  paymentController.paystackWebhook
);

// Flutterwave routes
router.post(
  '/flutterwave/initialize',
  protect,
  [
    check('amount', 'Amount is required').isNumeric(),
    check('email', 'Email is required').isEmail(),
    check('orderId', 'Order ID is required').not().isEmpty()
  ],
  validate,
  paymentController.initializeFlutterwavePayment
);

router.post(
  '/flutterwave/verify',
  protect,
  check('transactionId', 'Transaction ID is required').not().isEmpty(),
  validate,
  paymentController.verifyFlutterwavePayment
);

router.post(
  '/flutterwave/webhook',
  paymentController.flutterwaveWebhook
);

// Bank transfer routes
router.post(
  '/bank-transfer/initialize',
  protect,
  check('orderId', 'Order ID is required').not().isEmpty(),
  validate,
  paymentController.initializeBankTransfer
);

router.post(
  '/bank-transfer/verify',
  protect,
  [
    check('orderId', 'Order ID is required').not().isEmpty(),
    check('reference', 'Reference is required').not().isEmpty()
  ],
  validate,
  paymentController.verifyBankTransfer
);

// Cash on delivery routes
router.post(
  '/cash-on-delivery/initialize',
  protect,
  check('orderId', 'Order ID is required').not().isEmpty(),
  validate,
  paymentController.initializeCashOnDelivery
);

// Crypto payment routes
router.post(
  '/crypto/initialize',
  protect,
  [
    check('orderId', 'Order ID is required').not().isEmpty(),
    check('currency', 'Currency is required').isIn(['BTC', 'ETH'])
  ],
  validate,
  paymentController.initializeCryptoPayment
);

router.post(
  '/crypto/verify',
  protect,
  check('address', 'Wallet address is required').not().isEmpty(),
  validate,
  paymentController.verifyCryptoPayment
);

// General payment routes
router.get(
  '/methods',
  paymentController.getPaymentMethods
);

router.post(
  '/promo-code/validate',
  protect,
  check('code', 'Promo code is required').not().isEmpty(),
  validate,
  paymentController.validatePromoCode
);

router.get(
  '/transactions',
  protect,
  paymentController.getUserTransactions
);

module.exports = router;