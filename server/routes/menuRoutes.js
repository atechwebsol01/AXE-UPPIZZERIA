// server/routes/menuRoutes.js
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const menuController = require('../controllers/menuController');
const { protect, authorize, hasPermission } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { cacheMiddleware } = require('../middleware/cache');
const { upload, handleUploadError } = require('../middleware/upload');
const { roles, permissions } = require('../config/roles');

// Menu item validation rules
const menuItemValidation = [
  check('name', 'Name is required').not().isEmpty().trim(),
  check('description', 'Description is required').not().isEmpty().trim(),
  check('category', 'Category is required').isIn(['pizza', 'sides', 'drinks', 'desserts', 'combo']),
  check('prices', 'Prices are required').not().isEmpty(),
  check('ingredients', 'Ingredients are required').isArray().notEmpty()
];

// Public routes
router.get('/', cacheMiddleware(300), menuController.getAllMenuItems);
router.get('/popular', cacheMiddleware(1800), menuController.getPopularItems);
router.get('/category/:category', cacheMiddleware(1800), menuController.getMenuByCategory);
router.get('/:id', cacheMiddleware(1800), menuController.getMenuItem);

// Protected routes (Admin/Manager only)
router.post(
  '/',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.MENU_CREATE),
  upload.single('image'),
  handleUploadError,
  menuItemValidation,
  validate,
  menuController.createMenuItem
);

router.put(
  '/:id',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.MENU_UPDATE),
  upload.single('image'),
  handleUploadError,
  menuItemValidation,
  validate,
  menuController.updateMenuItem
);

router.delete(
  '/:id',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.MENU_DELETE),
  menuController.deleteMenuItem
);

// Custom routes for menu management
router.post(
  '/:id/toggle-availability',
  protect,
  authorize(roles.ADMIN, roles.MANAGER, roles.KITCHEN),
  hasPermission(permissions.MENU_UPDATE),
  menuController.toggleAvailability
);

router.post(
  '/:id/set-featured',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.MENU_UPDATE),
  menuController.setFeatured
);

router.post(
  '/batch-update',
  protect,
  authorize(roles.ADMIN, roles.MANAGER),
  hasPermission(permissions.MENU_UPDATE),
  menuController.batchUpdateItems
);

module.exports = router;