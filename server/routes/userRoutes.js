// server/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const userController = require('../controllers/userController');
const { protect, authorize, hasPermission } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { upload, handleUploadError } = require('../middleware/upload');
const { roles, permissions } = require('../config/roles');

// Profile update validation rules
const profileUpdateValidation = [
  check('firstName', 'First name is required').optional().not().isEmpty().trim(),
  check('lastName', 'Last name is required').optional().not().isEmpty().trim(),
  check('email', 'Please include a valid email').optional().isEmail().normalizeEmail(),
  check('phoneNumber', 'Please enter a valid phone number').optional().matches(/^\+?[0-9]{10,15}$/)
];

// Address validation rules
const addressValidation = [
  check('type', 'Type is required').isIn(['home', 'work', 'other']),
  check('street', 'Street is required').not().isEmpty().trim(),
  check('city', 'City is required').not().isEmpty().trim(),
  check('state', 'State is required').not().isEmpty().trim(),
  check('isDefault', 'isDefault must be a boolean').optional().isBoolean()
];

// Change password validation rules
const changePasswordValidation = [
  check('currentPassword', 'Current password is required').not().isEmpty(),
  check('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 })
];

// User routes
router.get(
  '/profile',
  protect,
  userController.getUserProfile
);

router.put(
  '/profile',
  protect,
  upload.single('profileImage'),
  handleUploadError,
  profileUpdateValidation,
  validate,
  userController.updateProfile
);

router.put(
  '/change-password',
  protect,
  changePasswordValidation,
  validate,
  userController.changePassword
);

// Address routes
router.get(
  '/addresses',
  protect,
  userController.getAddresses
);

router.post(
  '/addresses',
  protect,
  addressValidation,
  validate,
  userController.addAddress
);

router.put(
  '/addresses/:id',
  protect,
  addressValidation,
  validate,
  userController.updateAddress
);

router.delete(
  '/addresses/:id',
  protect,
  userController.deleteAddress
);

router.put(
  '/addresses/:id/set-default',
  protect,
  userController.setDefaultAddress
);

// Favorites routes
router.get(
  '/favorites',
  protect,
  userController.getFavorites
);

router.post(
  '/favorites',
  protect,
  check('itemId', 'Item ID is required').not().isEmpty(),
  validate,
  userController.addToFavorites
);

router.delete(
  '/favorites/:itemId',
  protect,
  userController.removeFromFavorites
);

// Admin routes for user management
router.get(
  '/admin/customers',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.USER_READ),
  userController.getAllCustomers
);

router.get(
  '/admin/customers/:id',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.USER_READ),
  userController.getCustomerDetails
);

router.put(
  '/admin/customers/:id',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.USER_UPDATE),
  userController.updateCustomer
);

router.delete(
  '/admin/customers/:id',
  protect,
  authorize(roles.ADMIN),
  hasPermission(permissions.USER_DELETE),
  userController.deleteCustomer
);

module.exports = router;