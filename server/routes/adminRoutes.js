// server/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const adminController = require('../controllers/adminController');
const { protect, authorize, hasPermission } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { roles, permissions } = require('../config/roles');

// Admin dashboard routes
router.get(
  '/stats',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_VIEW),
  adminController.getDashboardStats
);

router.get(
  '/orders/recent',
  protect,
  authorize(roles.ADMIN, roles.MANAGER, roles.KITCHEN),
  hasPermission(permissions.ORDER_READ),
  adminController.getRecentOrders
);

router.get(
  '/products/top',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_VIEW),
  adminController.getTopProducts
);

// Staff management routes
router.get(
  '/staff',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.USER_READ),
  adminController.getStaffMembers
);

router.post(
  '/staff',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.USER_CREATE),
  [
    check('firstName', 'First name is required').not().isEmpty().trim(),
    check('lastName', 'Last name is required').not().isEmpty().trim(),
    check('email', 'Please include a valid email').isEmail().normalizeEmail(),
    check('phoneNumber', 'Please enter a valid phone number').matches(/^\+?[0-9]{10,15}$/),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    check('role', 'Role is required').isIn(Object.values(roles))
  ],
  validate,
  adminController.createStaffMember
);

router.put(
  '/staff/:id',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.USER_UPDATE),
  [
    check('firstName', 'First name is required').optional().not().isEmpty().trim(),
    check('lastName', 'Last name is required').optional().not().isEmpty().trim(),
    check('email', 'Please include a valid email').optional().isEmail().normalizeEmail(),
    check('phoneNumber', 'Please enter a valid phone number').optional().matches(/^\+?[0-9]{10,15}$/),
    check('role', 'Role is required').optional().isIn(Object.values(roles)),
    check('isActive', 'isActive must be a boolean').optional().isBoolean()
  ],
  validate,
  adminController.updateStaffMember
);

router.delete(
  '/staff/:id',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.USER_DELETE),
  adminController.deleteStaffMember
);

// Promotion management routes
router.get(
  '/promotions',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.PROMOTION_READ),
  adminController.getPromotions
);

router.post(
  '/promotions',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.PROMOTION_CREATE),
  [
    check('code', 'Code is required').not().isEmpty().trim(),
    check('title', 'Title is required').not().isEmpty().trim(),
    check('description', 'Description is required').not().isEmpty().trim(),
    check('discountType', 'Discount type is required').isIn(['percentage', 'fixed', 'free_delivery', 'free_item']),
    check('discountValue', 'Discount value is required for percentage or fixed discounts').if(check('discountType').isIn(['percentage', 'fixed'])).isNumeric(),
    check('freeItem', 'Free item ID is required for free item discounts').if(check('discountType').equals('free_item')).not().isEmpty(),
    check('startDate', 'Start date is required').isISO8601(),
    check('endDate', 'End date is required').isISO8601(),
    check('isActive', 'isActive must be a boolean').optional().isBoolean()
  ],
  validate,
  adminController.createPromotion
);

router.put(
  '/promotions/:id',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.PROMOTION_UPDATE),
  validate,
  adminController.updatePromotion
);

router.delete(
  '/promotions/:id',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.PROMOTION_DELETE),
  adminController.deletePromotion
);

// Analytics routes
router.get(
  '/analytics/sales',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_VIEW),
  adminController.getSalesAnalytics
);

router.get(
  '/analytics/customers',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_VIEW),
  adminController.getCustomerAnalytics
);

router.get(
  '/analytics/products',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_VIEW),
  adminController.getProductAnalytics
);

router.get(
  '/analytics/export/:type',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.ANALYTICS_EXPORT),
  adminController.exportAnalytics
);

// Settings routes
router.get(
  '/settings',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.SETTINGS_UPDATE),
  adminController.getSettings
);

router.put(
  '/settings',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.SETTINGS_UPDATE),
  adminController.updateSettings
);

module.exports = router;