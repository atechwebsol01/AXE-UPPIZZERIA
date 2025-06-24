// server/routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const orderController = require('../controllers/orderController');
const { protect, authorize, hasPermission } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { roles, permissions } = require('../config/roles');

// Order validation rules
const orderValidation = [
  check('items', 'Items are required').isArray().notEmpty(),
  check('items.*.menuItem', 'Menu item ID is required').not().isEmpty(),
  check('items.*.quantity', 'Quantity must be at least 1').isInt({ min: 1 }),
  check('items.*.size', 'Size is required').not().isEmpty(),
  check('deliveryAddress', 'Delivery address is required').not().isEmpty(),
  check('deliveryAddress.fullName', 'Full name is required').not().isEmpty(),
  check('deliveryAddress.phoneNumber', 'Phone number is required').not().isEmpty(),
  check('deliveryAddress.address', 'Address is required').not().isEmpty(),
  check('deliveryAddress.city', 'City is required').not().isEmpty(),
  check('deliveryAddress.state', 'State is required').not().isEmpty(),
  check('paymentMethod', 'Payment method is required').isIn(['paystack', 'flutterwave', 'bank_transfer', 'cash_on_delivery', 'crypto'])
];

// User routes
router.post(
  '/',
  protect,
  orderValidation,
  validate,
  orderController.createOrder
);

router.get(
  '/history',
  protect,
  orderController.getUserOrders
);

router.get(
  '/:id',
  protect,
  orderController.getOrderDetails
);

router.post(
  '/:id/cancel',
  protect,
  check('reason', 'Reason is required').not().isEmpty(),
  validate,
  orderController.cancelOrder
);

router.post(
  '/:id/rate',
  protect,
  [
    check('rating', 'Rating must be between 1 and 5').isInt({ min: 1, max: 5 }),
    check('comment', 'Comment is required').not().isEmpty()
  ],
  validate,
  orderController.rateOrder
);

router.post(
  '/:id/reorder',
  protect,
  orderController.reorder
);

router.get(
  '/track/:orderNumber',
  orderController.trackOrder
);

// Admin routes
router.get(
  '/admin/all',
  protect,
  authorize(roles.ADMIN, roles.MANAGER, roles.KITCHEN),
  hasPermission(permissions.ORDER_READ),
  orderController.getAllOrders
);

router.put(
  '/:id/status',
  protect,
  authorize(roles.ADMIN, roles.MANAGER, roles.KITCHEN, roles.DELIVERY),
  hasPermission(permissions.ORDER_UPDATE),
  [
    check('status', 'Status is required').isIn(['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']),
    check('note', 'Note is required').optional()
  ],
  validate,
  orderController.updateOrderStatus
);

router.post(
  '/:id/assign-delivery',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.DELIVERY_ASSIGN),
  check('deliveryPersonId', 'Delivery person ID is required').not().isEmpty(),
  validate,
  orderController.assignDeliveryPerson
);

router.get(
  '/admin/dashboard',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_VIEW),
  orderController.getOrderStats
);

module.exports = router;