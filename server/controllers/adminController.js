// server/controllers/adminController.js
const User = require('../models/User');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Promotion = require('../models/Promotion');
const { logError } = require('../utils/errorLogger');

/**
 * Get dashboard statistics
 * @route GET /api/admin/stats
 * @access Private (Admin, Manager)
 */
exports.getDashboardStats = async (req, res) => {
  try {
    // Get current date and calculate date range
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    
    // Get start of week (Sunday)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    // Get start of month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Get orders statistics
    const [totalOrders, pendingOrders, todayOrders, weekOrders, monthOrders] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing'] } }),
      Order.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } }),
      Order.countDocuments({ createdAt: { $gte: startOfWeek } }),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } })
    ]);
    
    // Get sales statistics
    const [todaySales, weekSales, monthSales] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfWeek }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfMonth }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);
    
    // Get user statistics
    const [totalUsers, newUsers] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', createdAt: { $gte: startOfMonth } })
    ]);
    
    // Get menu statistics
    const [totalMenuItems, outOfStockItems] = await Promise.all([
      MenuItem.countDocuments(),
      MenuItem.countDocuments({ isAvailable: false })
    ]);
    
    return res.status(200).json({
      success: true,
      data: {
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          today: todayOrders,
          week: weekOrders,
          month: monthOrders
        },
        sales: {
          today: todaySales[0]?.total || 0,
          week: weekSales[0]?.total || 0,
          month: monthSales[0]?.total || 0
        },
        users: {
          total: totalUsers,
          new: newUsers
        },
        menu: {
          total: totalMenuItems,
          outOfStock: outOfStockItems
        }
      }
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve dashboard stats'
    });
  }
};

/**
 * Get recent orders
 * @route GET /api/admin/orders/recent
 * @access Private (Admin, Manager, Kitchen)
 */
exports.getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'firstName lastName email phoneNumber');
    
    return res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve recent orders'
    });
  }
};

/**
 * Get top products
 * @route GET /api/admin/products/top
 * @access Private (Admin, Manager)
 */
exports.getTopProducts = async (req, res) => {
  try {
    // Get top products by sales
    const topProducts = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { 
        _id: '$items.menuItem', 
        name: { $first: '$items.name' },
        totalSold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.totalPrice' }
      }},
      { $sort: { totalSold: -1 } },
      { $limit: 10 }
    ]);
    
    return res.status(200).json({
      success: true,
      data: topProducts
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve top products'
    });
  }
};

/**
 * Get staff members
 * @route GET /api/admin/staff
 * @access Private (Admin)
 */
exports.getStaffMembers = async (req, res) => {
  try {
    const staff = await User.find({ role: { $ne: 'user' } })
      .select('-password')
      .sort({ role: 1, firstName: 1 });
    
    return res.status(200).json({
      success: true,
      data: staff
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve staff members'
    });
  }
};

/**
 * Create staff member
 * @route POST /api/admin/staff
 * @access Private (Admin)
 */
exports.createStaffMember = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
      role
    } = req.body;
    
    // Check if user exists
    const userExists = await User.findOne({
      $or: [{ email }, { phoneNumber }]
    });
    
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or phone number already exists'
      });
    }
    
    // Create staff member
    const staff = await User.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
      role,
      isVerified: true // Skip verification for staff
    });
    
    return res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      data: {
        id: staff._id,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        phoneNumber: staff.phoneNumber,
        role: staff.role
      }
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not create staff member'
    });
  }
};

/**
 * Update staff member
 * @route PUT /api/admin/staff/:id
 * @access Private (Admin)
 */
exports.updateStaffMember = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      role,
      isActive
    } = req.body;
    
    // Find staff member
    const staff = await User.findById(id);
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }
    
    // Update fields
    if (firstName) staff.firstName = firstName;
    if (lastName) staff.lastName = lastName;
    if (email) staff.email = email;
    if (phoneNumber) staff.phoneNumber = phoneNumber;
    if (role) staff.role = role;
    if (isActive !== undefined) staff.isActive = isActive;
    
    await staff.save();
    
    return res.status(200).json({
      success: true,
      message: 'Staff member updated successfully',
      data: {
        id: staff._id,
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: staff.email,
        phoneNumber: staff.phoneNumber,
        role: staff.role,
        isActive: staff.isActive
      }
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not update staff member'
    });
  }
};

/**
 * Delete staff member
 * @route DELETE /api/admin/staff/:id
 * @access Private (Admin)
 */
exports.deleteStaffMember = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find staff member
    const staff = await User.findById(id);
    
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }
    
    // Check if trying to delete self
    if (staff._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }
    
    await staff.remove();
    
    return res.status(200).json({
      success: true,
      message: 'Staff member deleted successfully'
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not delete staff member'
    });
  }
};

/**
 * Get promotions
 * @route GET /api/admin/promotions
 * @access Private (Admin, Manager)
 */
exports.getPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'firstName lastName');
    
    return res.status(200).json({
      success: true,
      data: promotions
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve promotions'
    });
  }
};

/**
 * Create promotion
 * @route POST /api/admin/promotions
 * @access Private (Admin, Manager)
 */
exports.createPromotion = async (req, res) => {
  try {
    const promotion = await Promotion.create({
      ...req.body,
      createdBy: req.user._id
    });
    
    return res.status(201).json({
      success: true,
      message: 'Promotion created successfully',
      data: promotion
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not create promotion'
    });
  }
};

/**
 * Update promotion
 * @route PUT /api/admin/promotions/:id
 * @access Private (Admin, Manager)
 */
exports.updatePromotion = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find promotion
    const promotion = await Promotion.findById(id);
    
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }
    
    // Update fields
    Object.keys(req.body).forEach(key => {
      promotion[key] = req.body[key];
    });
    
    await promotion.save();
    
    return res.status(200).json({
      success: true,
      message: 'Promotion updated successfully',
      data: promotion
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not update promotion'
    });
  }
};

/**
 * Delete promotion
 * @route DELETE /api/admin/promotions/:id
 * @access Private (Admin, Manager)
 */
exports.deletePromotion = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find promotion
    const promotion = await Promotion.findById(id);
    
    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promotion not found'
      });
    }
    
    await promotion.remove();
    
    return res.status(200).json({
      success: true,
      message: 'Promotion deleted successfully'
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not delete promotion'
    });
  }
};

/**
 * Get sales analytics
 * @route GET /api/admin/analytics/sales
 * @access Private (Admin, Manager)
 */
exports.getSalesAnalytics = async (req, res) => {
  try {
    const { period = 'daily', start, end } = req.query;
    
    let startDate, endDate, dateFormat, groupBy;
    
    // Set date range based on period
    endDate = end ? new Date(end) : new Date();
    
    if (start) {
      startDate = new Date(start);
    } else {
      switch (period) {
        case 'weekly':
          startDate = new Date();
          startDate.setDate(endDate.getDate() - 7);
          break;
        case 'monthly':
          startDate = new Date();
          startDate.setMonth(endDate.getMonth() - 1);
          break;
        case 'yearly':
          startDate = new Date();
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
        case 'daily':
        default:
          startDate = new Date();
          startDate.setDate(endDate.getDate() - 30);
          break;
      }
    }
    
    // Set date format and group by based on period
    switch (period) {
      case 'weekly':
        dateFormat = '%Y-%U';
        groupBy = { year: '$_id.year', week: '$_id.week' };
        break;
      case 'monthly':
        dateFormat = '%Y-%m';
        groupBy = { year: '$_id.year', month: '$_id.month' };
        break;
      case 'yearly':
        dateFormat = '%Y';
        groupBy = { year: '$_id.year' };
        break;
      case 'daily':
      default:
        dateFormat = '%Y-%m-%d';
        groupBy = { year: '$_id.year', month: '$_id.month', day: '$_id.day' };
        break;
    }
    
    // Get sales data
    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
            week: { $week: '$createdAt' }
          },
          totalSales: { $sum: '$total' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$total' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);
    
    // Format data for response
    const formattedData = salesData.map(item => ({
      period: formatPeriod(item._id, period),
      totalSales: item.totalSales,
      orderCount: item.orderCount,
      avgOrderValue: item.avgOrderValue
    }));
    
    return res.status(200).json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve sales analytics'
    });
  }
};

/**
 * Get customer analytics
 * @route GET /api/admin/analytics/customers
 * @access Private (Admin, Manager)
 */
exports.getCustomerAnalytics = async (req, res) => {
  try {
    // Get current date and calculate date range
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfPrevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999);
    
    // Get customer statistics
    const [totalCustomers, newCustomers, activeCustomers] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', createdAt: { $gte: startOfMonth } }),
      User.countDocuments({ role: 'user', lastLogin: { $gte: startOfMonth } })
    ]);
    
    // Get customer acquisition data for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(today.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    
    const acquisitionData = await User.aggregate([
      {
        $match: {
          role: 'user',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);
    
    // Format acquisition data
    const formattedAcquisitionData = acquisitionData.map(item => ({
      period: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}`,
      count: item.count
    }));
    
    // Get top customers by order value
    const topCustomers = await Order.aggregate([
      {
        $match: { status: { $ne: 'cancelled' } }
      },
      {
        $group: {
          _id: '$user',
          totalSpent: { $sum: '$total' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$total' }
        }
      },
      {
        $sort: { totalSpent: -1 }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $project: {
          _id: 0,
          userId: '$user._id',
          name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
          email: '$user.email',
          totalSpent: 1,
          orderCount: 1,
          avgOrderValue: 1
        }
      }
    ]);
    
    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalCustomers,
          newCustomers,
          activeCustomers,
          growthRate: calculateGrowthRate(
            await User.countDocuments({ role: 'user', createdAt: { $gte: startOfPrevMonth, $lte: endOfPrevMonth } }),
            newCustomers
          )
        },
        acquisition: formattedAcquisitionData,
        topCustomers
      }
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve customer analytics'
    });
  }
};

/**
 * Get product analytics
 * @route GET /api/admin/analytics/products
 * @access Private (Admin, Manager)
 */
exports.getProductAnalytics = async (req, res) => {
  try {
    // Get current date and calculate date range
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Get top products by sales
    const topProducts = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $unwind: '$items'
      },
      {
        $group: {
          _id: '$items.menuItem',
          name: { $first: '$items.name' },
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.totalPrice' }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      {
        $unwind: '$menuItem'
      },
      {
        $project: {
          _id: 1,
          name: 1,
          totalSold: 1,
          totalRevenue: 1,
          category: '$menuItem.category',
          image: '$menuItem.image'
        }
      }
    ]);
    
    // Get sales by category
    const salesByCategory = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $unwind: '$items'
      },
      {
        $lookup: {
          from: 'menuitems',
          localField: 'items.menuItem',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      {
        $unwind: '$menuItem'
      },
      {
        $group: {
          _id: '$menuItem.category',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.totalPrice' }
        }
      },
      {
        $sort: { totalRevenue: -1 }
      }
    ]);
    
    // Get inventory status
    const inventoryStatus = await MenuItem.aggregate([
      {
        $group: {
          _id: '$isAvailable',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const available = inventoryStatus.find(item => item._id === true)?.count || 0;
    const unavailable = inventoryStatus.find(item => item._id === false)?.count || 0;
    
    return res.status(200).json({
      success: true,
      data: {
        topProducts,
        salesByCategory,
        inventoryStatus: {
          available,
          unavailable,
          total: available + unavailable
        }
      }
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve product analytics'
    });
  }
};

/**
 * Export analytics data
 * @route GET /api/admin/analytics/export/:type
 * @access Private (Admin, Manager)
 */
exports.exportAnalytics = async (req, res) => {
  try {
    const { type } = req.params;
    const { start, end } = req.query;
    
    // Set date range
    const startDate = start ? new Date(start) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const endDate = end ? new Date(end) : new Date();
    
    let data;
    
    switch (type) {
      case 'sales':
        data = await Order.find({
          createdAt: { $gte: startDate, $lte: endDate }
        })
        .select('orderNumber total paymentStatus status createdAt user')
        .populate('user', 'firstName lastName email')
        .sort({ createdAt: -1 });
        break;
      
      case 'customers':
        data = await User.find({
          role: 'user',
          createdAt: { $gte: startDate, $lte: endDate }
        })
        .select('firstName lastName email phoneNumber createdAt');
        break;
      
      case 'products':
        data = await Order.aggregate([
          {
            $match: {
              createdAt: { $gte: startDate, $lte: endDate },
              status: { $ne: 'cancelled' }
            }
          },
          {
            $unwind: '$items'
          },
          {
            $group: {
              _id: '$items.menuItem',
              name: { $first: '$items.name' },
              totalSold: { $sum: '$items.quantity' },
              totalRevenue: { $sum: '$items.totalPrice' }
            }
          },
          {
            $sort: { totalSold: -1 }
          }
        ]);
        break;
      
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid export type'
        });
    }
    
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    logError(error, 'adminController');
    return res.status(500).json({
      success: false,
      message: 'Could not export analytics data'
    });
  }
};

/**
 * Get settings
 * @route GET /api/admin/settings
 * @access Private (Admin)
 */
exports.getSettings = async (req, res) => {
  // Implementation would depend on your settings model
  // This is just a placeholder
  res.status(200).json({
    success: true,
    data: {
      // Sample settings
      appName: 'Axe-up Pizzeria',
      deliveryFee: 1000,
      tax: 7.5,
      workingHours: {
        start: '09:00',
        end: '22:00'
      },
      currency: 'NGN',
      minOrderAmount: 2000
    }
  });
};

/**
 * Update settings
 * @route PUT /api/admin/settings
 * @access Private (Admin)
 */
exports.updateSettings = async (req, res) => {
  // Implementation would depend on your settings model
  // This is just a placeholder
  res.status(200).json({
    success: true,
    message: 'Settings updated successfully',
    data: req.body
  });
};

// Helper functions

/**
 * Format period for analytics
 * @param {Object} idObj - ID object from aggregation
 * @param {String} periodType - Period type (daily, weekly, monthly, yearly)
 * @returns {String} - Formatted period string
 */
function formatPeriod(idObj, periodType) {
  switch (periodType) {
    case 'weekly':
      return `${idObj.year}-W${idObj.week.toString().padStart(2, '0')}`;
    case 'monthly':
      return `${idObj.year}-${idObj.month.toString().padStart(2, '0')}`;
    case 'yearly':
      return `${idObj.year}`;
    case 'daily':
    default:
      return `${idObj.year}-${idObj.month.toString().padStart(2, '0')}-${idObj.day.toString().padStart(2, '0')}`;
  }
}

/**
 * Calculate growth rate
 * @param {Number} prevValue - Previous value
 * @param {Number} currentValue - Current value
 * @returns {Number} - Growth rate percentage
 */
function calculateGrowthRate(prevValue, currentValue) {
  if (prevValue === 0) return 100;
  return ((currentValue - prevValue) / prevValue) * 100;
}