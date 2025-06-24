// server/controllers/userController.js
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const { logError } = require('../utils/errorLogger');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/fileUtils');

/**
 * Get user profile
 * @route GET /api/users/profile
 * @access Private
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        addresses: user.addresses,
        profileImage: user.profileImage,
        loyaltyPoints: user.loyaltyPoints,
        preferences: user.preferences
      }
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile. Please try again later.'
    });
  }
};

/**
 * Update user profile
 * @route PUT /api/users/profile
 * @access Private
 */
exports.updateProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      preferences
    } = req.body;
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if email is already taken
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken'
        });
      }
    }
    
    // Check if phone number is already taken
    if (phoneNumber && phoneNumber !== user.phoneNumber) {
      const phoneExists = await User.findOne({ phoneNumber });
      
      if (phoneExists) {
        return res.status(400).json({
          success: false,
          message: 'Phone number is already taken'
        });
      }
    }
    
    // Upload profile image if provided
    if (req.file) {
      try {
        // Delete old image if not default
        if (user.profileImage && user.profileImage !== 'default-profile.png') {
          const publicId = user.profileImage.split('/').pop().split('.')[0];
          await deleteFromCloudinary(`profiles/${publicId}`);
        }
        
        // Upload new image
        const result = await uploadToCloudinary(req.file.path, 'profiles');
        user.profileImage = result.secure_url;
      } catch (error) {
        console.error('Error uploading profile image:', error);
      }
    }
    
    // Update user fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    
    // Update preferences if provided
    if (preferences) {
      user.preferences = {
        ...user.preferences,
        ...preferences
      };
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        profileImage: user.profileImage,
        preferences: user.preferences
      }
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to update profile. Please try again later.'
    });
  }
};

/**
 * Change password
 * @route PUT /api/users/change-password
 * @access Private
 */
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Find user with password field
    const user = await User.findById(req.user._id).select('+password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to change password. Please try again later.'
    });
  }
};

/**
 * Get user addresses
 * @route GET /api/users/addresses
 * @access Private
 */
exports.getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: user.addresses
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch addresses. Please try again later.'
    });
  }
};

/**
 * Add new address
 * @route POST /api/users/addresses
 * @access Private
 */
exports.addAddress = async (req, res) => {
  try {
    const { type, street, city, state, landmark, isDefault } = req.body;
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Create new address
    const newAddress = {
      type,
      street,
      city,
      state,
      landmark
    };
    
    // Check if this is the first address or if isDefault is true
    if (user.addresses.length === 0 || isDefault) {
      // Set all existing addresses to not default
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
      
      newAddress.isDefault = true;
    }
    
    // Add address to user
    user.addresses.push(newAddress);
    await user.save();
    
    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: user.addresses[user.addresses.length - 1]
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to add address. Please try again later.'
    });
  }
};

/**
 * Update address
 * @route PUT /api/users/addresses/:id
 * @access Private
 */
exports.updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, street, city, state, landmark, isDefault } = req.body;
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Find address by ID
    const address = user.addresses.id(id);
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Update address fields
    if (type) address.type = type;
    if (street) address.street = street;
    if (city) address.city = city;
    if (state) address.state = state;
    if (landmark !== undefined) address.landmark = landmark;
    
    // Handle default status
    if (isDefault) {
      // Set all addresses to not default
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
      
      // Set this address as default
      address.isDefault = true;
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data: address
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to update address. Please try again later.'
    });
  }
};

/**
 * Delete address
 * @route DELETE /api/users/addresses/:id
 * @access Private
 */
exports.deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Find address by ID
    const address = user.addresses.id(id);
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Check if this is the default address
    const isDefault = address.isDefault;
    
    // Remove address
    address.remove();
    
    // If removed address was default and there are other addresses, set first one as default
    if (isDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
      data: user.addresses
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to delete address. Please try again later.'
    });
  }
};

/**
 * Set address as default
 * @route PUT /api/users/addresses/:id/set-default
 * @access Private
 */
exports.setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Find address by ID
    const address = user.addresses.id(id);
    
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }
    
    // Set all addresses to not default
    user.addresses.forEach(addr => {
      addr.isDefault = false;
    });
    
    // Set selected address as default
    address.isDefault = true;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Default address updated successfully',
      data: address
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to update default address. Please try again later.'
    });
  }
};

/**
 * Get user favorites
 * @route GET /api/users/favorites
 * @access Private
 */
exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('favoriteItems');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: user.favoriteItems
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorites. Please try again later.'
    });
  }
};

/**
 * Add to favorites
 * @route POST /api/users/favorites
 * @access Private
 */
exports.addToFavorites = async (req, res) => {
  try {
    const { itemId } = req.body;
    
    // Check if menu item exists
    const menuItem = await MenuItem.findById(itemId);
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if item is already in favorites
    if (user.favoriteItems.includes(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Item is already in favorites'
      });
    }
    
    // Add to favorites
    user.favoriteItems.push(itemId);
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Item added to favorites successfully',
      data: {
        itemId,
        itemName: menuItem.name
      }
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to add to favorites. Please try again later.'
    });
  }
};

/**
 * Remove from favorites
 * @route DELETE /api/users/favorites/:itemId
 * @access Private
 */
exports.removeFromFavorites = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    // Find user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if item is in favorites
    if (!user.favoriteItems.includes(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Item is not in favorites'
      });
    }
    
    // Remove from favorites
    user.favoriteItems = user.favoriteItems.filter(
      item => item.toString() !== itemId
    );
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Item removed from favorites successfully'
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to remove from favorites. Please try again later.'
    });
  }
};

/**
 * Get all customers (admin)
 * @route GET /api/users/admin/customers
 * @access Private (Admin, Manager)
 */
exports.getAllCustomers = async (req, res) => {
  try {
    const { search, sort, limit = 20, page = 1 } = req.query;
    
    // Build query
    const query = { role: 'user' };
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Sort options
    let sortOptions = { createdAt: -1 };
    
    if (sort === 'name') {
      sortOptions = { firstName: 1, lastName: 1 };
    } else if (sort === 'loyalty') {
      sortOptions = { loyaltyPoints: -1 };
    }
    
    // Calculate pagination
    const pageSize = parseInt(limit);
    const skip = (parseInt(page) - 1) * pageSize;
    
    // Get customers
    const customers = await User.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(pageSize)
      .select('-password');
    
    // Get total count
    const totalCount = await User.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        customers,
        pagination: {
          total: totalCount,
          page: parseInt(page),
          pages: Math.ceil(totalCount / pageSize)
        }
      }
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customers. Please try again later.'
    });
  }
};

/**
 * Get customer details (admin)
 * @route GET /api/users/admin/customers/:id
 * @access Private (Admin, Manager)
 */
exports.getCustomerDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find user
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }
    
    // Get order history
    const orders = await Order.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);
    
    // Calculate total spent
    const totalSpent = await Order.aggregate([
      { $match: { 
        user: user._id, 
        status: { $ne: 'cancelled' },
        paymentStatus: 'completed'
      }},
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    
    // Calculate average order value
    const avgOrderValue = totalSpent[0]?.total / orders.length || 0;
    
    res.status(200).json({
      success: true,
      data: {
        customer: user,
        orderStats: {
          totalOrders: orders.length,
          totalSpent: totalSpent[0]?.total || 0,
          avgOrderValue
        },
        recentOrders: orders
      }
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer details. Please try again later.'
    });
  }
};

/**
 * Update customer (admin)
 * @route PUT /api/users/admin/customers/:id
 * @access Private (Admin)
 */
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      loyaltyPoints,
      isVerified
    } = req.body;
    
    // Find user
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }
    
    // Check if email is already taken
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken'
        });
      }
    }
    
    // Check if phone number is already taken
    if (phoneNumber && phoneNumber !== user.phoneNumber) {
      const phoneExists = await User.findOne({ phoneNumber });
      
      if (phoneExists) {
        return res.status(400).json({
          success: false,
          message: 'Phone number is already taken'
        });
      }
    }
    
    // Update user fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (loyaltyPoints !== undefined) user.loyaltyPoints = loyaltyPoints;
    if (isVerified !== undefined) user.isVerified = isVerified;
    
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        loyaltyPoints: user.loyaltyPoints,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to update customer. Please try again later.'
    });
  }
};

/**
 * Delete customer (admin)
 * @route DELETE /api/users/admin/customers/:id
 * @access Private (Admin)
 */
exports.deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find user
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }
    
    // Check for associated orders
    const orderCount = await Order.countDocuments({ user: id });
    
    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete customer with ${orderCount} associated orders`
      });
    }
    
    await user.remove();
    
    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    logError(error, 'userController');
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer. Please try again later.'
    });
  }
};