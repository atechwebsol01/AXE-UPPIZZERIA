// server/controllers/menuController.js
const MenuItem = require('../models/MenuItem');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/fileUtils');
const { logError } = require('../utils/errorLogger');
const { clearCache } = require('../middleware/cache');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * Get all menu items
 * @route GET /api/menu
 * @access Public
 */
exports.getAllMenuItems = async (req, res) => {
  try {
    const { search, category, vegetarian, spicy, available, sort } = req.query;
    
    // Build query
    const query = {};
    
    // Filter by search term
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ingredients: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Filter by category
    if (category) {
      query.category = category;
    }
    
    // Filter by vegetarian
    if (vegetarian === 'true') {
      query.isVegetarian = true;
    }
    
    // Filter by spicy
    if (spicy === 'true') {
      query.isSpicy = true;
    }
    
    // Filter by availability
    if (available === 'true') {
      query.isAvailable = true;
    }
    
    // Sort options
    let sortOptions = { category: 1, name: 1 };
    
    if (sort === 'price-asc') {
      sortOptions = { 'prices.regular': 1 };
    } else if (sort === 'price-desc') {
      sortOptions = { 'prices.regular': -1 };
    } else if (sort === 'rating') {
      sortOptions = { averageRating: -1 };
    } else if (sort === 'popularity') {
      sortOptions = { isPopular: -1, averageRating: -1 };
    }
      // Execute query
    const menuItems = await MenuItem.find(query).sort(sortOptions);
      // Send response with consistent structure
    return successResponse(res, 'Menu items fetched successfully', menuItems);
  } catch (error) {
    logError(error, 'menuController');
    return errorResponse(res, 'Failed to fetch menu items. Please try again later.', 500, error);
  }
};

/**
 * Get popular menu items
 * @route GET /api/menu/popular
 * @access Public
 */
exports.getPopularItems = async (req, res) => {
  try {
    const popularItems = await MenuItem.find({
      $or: [{ isPopular: true }, { averageRating: { $gte: 4.5 } }],
      isAvailable: true
    })
      .sort({ isPopular: -1, averageRating: -1 })
      .limit(6);

    return successResponse(res, 'Popular menu items fetched successfully', popularItems);
    
    res.status(200).json({
      success: true,
      data: popularItems
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular items. Please try again later.'
    });
  }
};

/**
 * Get menu items by category
 * @route GET /api/menu/category/:category
 * @access Public
 */
exports.getMenuByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    // Validate category
    const validCategories = ['pizza', 'sides', 'drinks', 'desserts', 'combo'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }
    
    // Get menu items
    const menuItems = await MenuItem.find({ category }).sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      data: menuItems
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category items. Please try again later.'
    });
  }
};

/**
 * Get menu item by ID
 * @route GET /api/menu/:id
 * @access Public
 */
exports.getMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    const menuItem = await MenuItem.findById(id);
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: menuItem
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu item. Please try again later.'
    });
  }
};

/**
 * Create menu item
 * @route POST /api/menu
 * @access Private (Admin, Manager)
 */
exports.createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      subcategory,
      prices,
      ingredients,
      nutritionalInfo,
      customizationOptions,
      isVegetarian,
      isSpicy,
      isPopular,
      isNew,
      preparationTime
    } = req.body;
    
    // Check if item exists
    const itemExists = await MenuItem.findOne({ name });
    if (itemExists) {
      return res.status(400).json({
        success: false,
        message: 'Menu item with this name already exists'
      });
    }
    
    // Upload image to cloudinary if file is provided
    let imageUrl;
    if (req.file) {
      const result = await uploadToCloudinary(req.file.path, 'menu-items');
      imageUrl = result.secure_url;
    } else if (req.body.image) {
      // Use provided image URL
      imageUrl = req.body.image;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Image is required'
      });
    }
    
    // Parse prices and other JSON fields if they're strings
    const parsedPrices = typeof prices === 'string' ? JSON.parse(prices) : prices;
    const parsedIngredients = typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients;
    const parsedNutritionalInfo = nutritionalInfo && typeof nutritionalInfo === 'string' ? 
      JSON.parse(nutritionalInfo) : nutritionalInfo;
    const parsedCustomizationOptions = customizationOptions && typeof customizationOptions === 'string' ? 
      JSON.parse(customizationOptions) : customizationOptions;
    
    // Create menu item
    const menuItem = await MenuItem.create({
      name,
      description,
      category,
      subcategory,
      prices: parsedPrices,
      image: imageUrl,
      ingredients: parsedIngredients,
      nutritionalInfo: parsedNutritionalInfo,
      customizationOptions: parsedCustomizationOptions,
      isVegetarian: isVegetarian === 'true',
      isSpicy: isSpicy === 'true',
      isPopular: isPopular === 'true',
      isNew: isNew === 'true',
      isAvailable: true,
      preparationTime: preparationTime || 15
    });
    
    // Clear cache
    clearCache('menu');
    
    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      data: menuItem
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to create menu item. Please try again later.'
    });
  }
};

/**
 * Update menu item
 * @route PUT /api/menu/:id
 * @access Private (Admin, Manager)
 */
exports.updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find menu item
    const menuItem = await MenuItem.findById(id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    // Check if name is being changed and if it already exists
    if (req.body.name && req.body.name !== menuItem.name) {
      const nameExists = await MenuItem.findOne({ name: req.body.name });
      if (nameExists) {
        return res.status(400).json({
          success: false,
          message: 'Menu item with this name already exists'
        });
      }
    }
    
    // Upload new image if provided
    if (req.file) {
      // Delete old image if it's from cloudinary
      if (menuItem.image && menuItem.image.includes('cloudinary')) {
        try {
          // Extract public ID from URL
          const publicId = menuItem.image.split('/').pop().split('.')[0];
          await deleteFromCloudinary(`menu-items/${publicId}`);
        } catch (error) {
          console.error('Error deleting old image:', error);
        }
      }
      
      // Upload new image
      const result = await uploadToCloudinary(req.file.path, 'menu-items');
      req.body.image = result.secure_url;
    }
    
    // Parse JSON fields if they're strings
    if (req.body.prices && typeof req.body.prices === 'string') {
      req.body.prices = JSON.parse(req.body.prices);
    }
    
    if (req.body.ingredients && typeof req.body.ingredients === 'string') {
      req.body.ingredients = JSON.parse(req.body.ingredients);
    }
    
    if (req.body.nutritionalInfo && typeof req.body.nutritionalInfo === 'string') {
      req.body.nutritionalInfo = JSON.parse(req.body.nutritionalInfo);
    }
    
    if (req.body.customizationOptions && typeof req.body.customizationOptions === 'string') {
      req.body.customizationOptions = JSON.parse(req.body.customizationOptions);
    }
    
    // Convert boolean strings
    if (req.body.isVegetarian) {
      req.body.isVegetarian = req.body.isVegetarian === 'true';
    }
    
    if (req.body.isSpicy) {
      req.body.isSpicy = req.body.isSpicy === 'true';
    }
    
    if (req.body.isPopular) {
      req.body.isPopular = req.body.isPopular === 'true';
    }
    
    if (req.body.isNew) {
      req.body.isNew = req.body.isNew === 'true';
    }
    
    if (req.body.isAvailable) {
      req.body.isAvailable = req.body.isAvailable === 'true';
    }
    
    // Update menu item
    const updatedMenuItem = await MenuItem.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    // Clear cache
    clearCache('menu');
    
    res.status(200).json({
      success: true,
      message: 'Menu item updated successfully',
      data: updatedMenuItem
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to update menu item. Please try again later.'
    });
  }
};

/**
 * Delete menu item
 * @route DELETE /api/menu/:id
 * @access Private (Admin, Manager)
 */
exports.deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find menu item
    const menuItem = await MenuItem.findById(id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    // Delete image from cloudinary
    if (menuItem.image && menuItem.image.includes('cloudinary')) {
      try {
        // Extract public ID from URL
        const publicId = menuItem.image.split('/').pop().split('.')[0];
        await deleteFromCloudinary(`menu-items/${publicId}`);
      } catch (error) {
        console.error('Error deleting image:', error);
      }
    }
    
    // Delete menu item
    await menuItem.remove();
    
    // Clear cache
    clearCache('menu');
    
    res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to delete menu item. Please try again later.'
    });
  }
};

/**
 * Toggle menu item availability
 * @route POST /api/menu/:id/toggle-availability
 * @access Private (Admin, Manager, Kitchen)
 */
exports.toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find menu item
    const menuItem = await MenuItem.findById(id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    // Toggle availability
    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();
    
    // Clear cache
    clearCache('menu');
    
    res.status(200).json({
      success: true,
      message: `Menu item is now ${menuItem.isAvailable ? 'available' : 'unavailable'}`,
      data: {
        id: menuItem._id,
        name: menuItem.name,
        isAvailable: menuItem.isAvailable
      }
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to toggle availability. Please try again later.'
    });
  }
};

/**
 * Set menu item as featured
 * @route POST /api/menu/:id/set-featured
 * @access Private (Admin, Manager)
 */
exports.setFeatured = async (req, res) => {
  try {
    const { id } = req.params;
    const { featured } = req.body;
    
    // Find menu item
    const menuItem = await MenuItem.findById(id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    // Update featured status
    menuItem.isPopular = featured === 'true';
    await menuItem.save();
    
    // Clear cache
    clearCache('menu');
    
    res.status(200).json({
      success: true,
      message: `Menu item is ${menuItem.isPopular ? 'now' : 'no longer'} featured`,
      data: {
        id: menuItem._id,
        name: menuItem.name,
        isPopular: menuItem.isPopular
      }
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to update featured status. Please try again later.'
    });
  }
};

/**
 * Batch update menu items
 * @route POST /api/menu/batch-update
 * @access Private (Admin, Manager)
 */
exports.batchUpdateItems = async (req, res) => {
  try {
    const { items } = req.body;
    
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid items data'
      });
    }
    
    // Update each item
    const results = await Promise.all(
      items.map(async (item) => {
        try {
          const updatedItem = await MenuItem.findByIdAndUpdate(
            item.id,
            { $set: item.updates },
            { new: true, runValidators: true }
          );
          
          return {
            id: item.id,
            success: true,
            data: updatedItem
          };
        } catch (error) {
          return {
            id: item.id,
            success: false,
            error: error.message
          };
        }
      })
    );
    
    // Clear cache
    clearCache('menu');
    
    res.status(200).json({
      success: true,
      message: 'Batch update completed',
      data: results
    });
  } catch (error) {
    logError(error, 'menuController');
    res.status(500).json({
      success: false,
      message: 'Failed to batch update menu items. Please try again later.'
    });
  }
};