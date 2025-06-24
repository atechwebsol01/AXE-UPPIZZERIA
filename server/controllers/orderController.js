// server/controllers/orderController.js
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const User = require('../models/User');
const { logError } = require('../utils/errorLogger');
const { generateOrderNumber, calculateEstimatedDeliveryTime, calculateOrderSubtotal, calculateDeliveryFee } = require('../utils/orderUtils');
const { sendOrderConfirmationEmail } = require('../services/emailService');
const { sendSMS } = require('../services/smsService');

/**
 * Create a new order
 * @route POST /api/orders
 * @access Private
 */
exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      deliveryAddress,
      deliveryType,
      deliveryTime,
      scheduledTime,
      paymentMethod,
      promoCode
    } = req.body;
    
    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }
    
    // Get menu items and validate availability
    const menuItemIds = items.map(item => item.menuItem);
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } });
    
    if (menuItems.length !== menuItemIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more menu items are invalid'
      });
    }
    
    // Check if all items are available
    const unavailableItems = menuItems.filter(item => !item.isAvailable);
    if (unavailableItems.length > 0) {
      return res.status(400).json({
        success: false,
        message: `The following items are currently unavailable: ${unavailableItems.map(item => item.name).join(', ')}`
      });
    }
    
    // Calculate prices for each item
    const orderItems = items.map(item => {
      const menuItem = menuItems.find(mi => mi._id.toString() === item.menuItem.toString());
      
      // Get price based on size
      let price;
      if (item.size === 'regular') {
        price = menuItem.prices.regular;
      } else {
        price = menuItem.prices[item.size];
      }
      
      // Calculate customization costs
      let customizationsCost = 0;
      const customizations = [];
      
      if (item.customizations && item.customizations.length > 0) {
        item.customizations.forEach(custom => {
          const customOption = menuItem.customizationOptions.find(
            opt => opt._id.toString() === custom.toString()
          );
          
          if (customOption) {
            customizationsCost += customOption.price;
            customizations.push({
              name: customOption.name,
              price: customOption.price
            });
          }
        });
      }
      
      // Calculate total price for this item
      const totalPrice = (price + customizationsCost) * item.quantity;
      
      return {
        menuItem: menuItem._id,
        name: menuItem.name,
        size: item.size,
        quantity: item.quantity,
        price,
        customizations,
        totalPrice
      };
    });
    
    // Calculate subtotal
    const subtotal = calculateOrderSubtotal(orderItems);
    
    // Calculate delivery fee
    const deliveryFee = deliveryType === 'pickup' ? 0 : 
      calculateDeliveryFee(subtotal, deliveryAddress ? deliveryAddress.distance : 5);
    
    // TODO: Apply promo code if provided
    let discount = 0;
    
    // Calculate tax (e.g., 7.5% VAT)
    const taxRate = 0.075;
    const tax = Math.round(subtotal * taxRate);
    
    // Calculate total
    const total = subtotal + deliveryFee + tax - discount;
    
    // Create order
    const order = new Order({
      user: req.user._id,
      orderNumber: await generateOrderNumber(),
      items: orderItems,
      deliveryAddress,
      subtotal,
      deliveryFee,
      discount,
      promoCode,
      tax,
      total,
      paymentMethod,
      status: paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
      paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
      deliveryType,
      deliveryTime,
      scheduledTime: deliveryTime === 'scheduled' ? new Date(scheduledTime) : null
    });
    
    // Calculate estimated delivery time
    order.estimatedDeliveryTime = calculateEstimatedDeliveryTime(
      order.createdAt,
      orderItems.reduce((total, item) => total + (
        menuItems.find(mi => mi._id.toString() === item.menuItem.toString()).preparationTime * item.quantity
      ), 0),
      deliveryAddress ? deliveryAddress.distance : 5
    );
    
    await order.save();
    
    // Send confirmation email
    try {
      await sendOrderConfirmationEmail(req.user, order);
    } catch (error) {
      console.error('Failed to send order confirmation email:', error);
    }
    
    // Send confirmation SMS
    try {
      await sendSMS(
        req.user.phoneNumber,
        `Thank you for your order! Your order #${order.orderNumber} has been received and is being processed. Total: NGN ${order.total}. Track your order on our app.`
      );
    } catch (error) {
      console.error('Failed to send order confirmation SMS:', error);
    }
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: order.total,
        estimatedDeliveryTime: order.estimatedDeliveryTime
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to create order. Please try again later.'
    });
  }
};

/**
 * Get user orders
 * @route GET /api/orders/history
 * @access Private
 */
exports.getUserOrders = async (req, res) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;
    
    // Build query
    const query = { user: req.user._id };
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    // Calculate pagination
    const pageSize = parseInt(limit);
    const skip = (parseInt(page) - 1) * pageSize;
    
    // Get orders
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize);
    
    // Get total count
    const totalCount = await Order.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          total: totalCount,
          page: parseInt(page),
          pages: Math.ceil(totalCount / pageSize)
        }
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order history. Please try again later.'
    });
  }
};

/**
 * Get order details
 * @route GET /api/orders/:id
 * @access Private
 */
exports.getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user owns this order or has admin rights
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order'
      });
    }
    
    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order details. Please try again later.'
    });
  }
};

/**
 * Cancel order
 * @route POST /api/orders/:id/cancel
 * @access Private
 */
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user owns this order or has admin rights
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this order'
      });
    }
    
    // Check if order can be cancelled
    const cancellableStatuses = ['pending', 'confirmed', 'preparing'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in ${order.status} status`
      });
    }
    
    // Update order status
    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: `Cancelled by ${req.user.role === 'admin' ? 'admin' : 'customer'}. Reason: ${reason}`
    });
    
    await order.save();
    
    // Send cancellation notification
    try {
      await sendSMS(
        req.user.phoneNumber,
        `Your order #${order.orderNumber} has been cancelled. Reason: ${reason}. If you have any questions, please contact our customer support.`
      );
    } catch (error) {
      console.error('Failed to send order cancellation SMS:', error);
    }
    
    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to cancel order. Please try again later.'
    });
  }
};

/**
 * Rate order
 * @route POST /api/orders/:id/rate
 * @access Private
 */
exports.rateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user owns this order
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to rate this order'
      });
    }
    
    // Check if order is delivered
    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Only delivered orders can be rated'
      });
    }
    
    // Check if order is already rated
    if (order.isRatedByUser) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this order'
      });
    }
    
    // Update order rating
    order.rating = {
      rating: parseInt(rating),
      comment,
      timestamp: new Date()
    };
    order.isRatedByUser = true;
    
    await order.save();
    
    // Update menu item ratings
    for (const item of order.items) {
      await updateMenuItemRating(item.menuItem, rating);
    }
    
    res.status(200).json({
      success: true,
      message: 'Order rated successfully',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        rating: order.rating
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to rate order. Please try again later.'
    });
  }
};

/**
 * Reorder previous order
 * @route POST /api/orders/:id/reorder
 * @access Private
 */
exports.reorder = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if user owns this order
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to reorder this order'
      });
    }
    
    // Check availability of items
    const menuItemIds = order.items.map(item => item.menuItem);
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } });
    
    const unavailableItems = menuItems.filter(item => !item.isAvailable);
    if (unavailableItems.length > 0) {
      return res.status(400).json({
        success: false,
        message: `The following items are currently unavailable: ${unavailableItems.map(item => item.name).join(', ')}`
      });
    }
    
    // Create new order with same items
    const newOrder = new Order({
      user: req.user._id,
      orderNumber: await generateOrderNumber(),
      items: order.items,
      deliveryAddress: order.deliveryAddress,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      tax: order.tax,
      total: order.total,
      paymentMethod: order.paymentMethod,
      status: 'pending',
      paymentStatus: 'pending',
      deliveryType: order.deliveryType,
      deliveryTime: 'asap'
    });
    
    // Calculate estimated delivery time
    newOrder.estimatedDeliveryTime = calculateEstimatedDeliveryTime(
      newOrder.createdAt,
      order.items.reduce((total, item) => total + (
        menuItems.find(mi => mi._id.toString() === item.menuItem.toString()).preparationTime * item.quantity
      ), 0),
      newOrder.deliveryAddress.distance || 5
    );
    
    await newOrder.save();
    
    // Send confirmation notifications
    try {
      await sendOrderConfirmationEmail(req.user, newOrder);
      await sendSMS(
        req.user.phoneNumber,
        `Thank you for your order! Your order #${newOrder.orderNumber} has been received and is being processed. Total: NGN ${newOrder.total}. Track your order on our app.`
      );
    } catch (error) {
      console.error('Failed to send order confirmation notifications:', error);
    }
    
    res.status(201).json({
      success: true,
      message: 'Reorder successful',
      data: {
        orderId: newOrder._id,
        orderNumber: newOrder.orderNumber,
        status: newOrder.status,
        total: newOrder.total,
        estimatedDeliveryTime: newOrder.estimatedDeliveryTime
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to reorder. Please try again later.'
    });
  }
};

/**
 * Track order by order number
 * @route GET /api/orders/track/:orderNumber
 * @access Public
 */
exports.trackOrder = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    
    // Find order
    const order = await Order.findOne({ orderNumber });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Get delivery person info if assigned
    let deliveryPerson = null;
    if (order.deliveryPerson) {
      const user = await User.findById(order.deliveryPerson).select('firstName lastName phoneNumber');
      if (user) {
        deliveryPerson = {
          name: `${user.firstName} ${user.lastName}`,
          phoneNumber: user.phoneNumber
        };
      }
    }
    
    // Return tracking info
    res.status(200).json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory,
        estimatedDeliveryTime: order.estimatedDeliveryTime,
        deliveryPerson,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to track order. Please try again later.'
    });
  }
};

/**
 * Get all orders (admin)
 * @route GET /api/orders/admin/all
 * @access Private (Admin, Manager, Kitchen)
 */
exports.getAllOrders = async (req, res) => {
  try {
    const { 
      status, 
      paymentStatus, 
      startDate, 
      endDate, 
      search,
      limit = 20, 
      page = 1 
    } = req.query;
    
    // Build query
    const query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'deliveryAddress.fullName': { $regex: search, $options: 'i' } },
        { 'deliveryAddress.phoneNumber': { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const pageSize = parseInt(limit);
    const skip = (parseInt(page) - 1) * pageSize;
    
    // Get orders
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate('user', 'firstName lastName email phoneNumber');
    
    // Get total count
    const totalCount = await Order.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          total: totalCount,
          page: parseInt(page),
          pages: Math.ceil(totalCount / pageSize)
        }
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders. Please try again later.'
    });
  }
};

/**
 * Update order status
 * @route PUT /api/orders/:id/status
 * @access Private (Admin, Manager, Kitchen, Delivery)
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Validate status transition
    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready', 'cancelled'],
      ready: ['out_for_delivery', 'cancelled'],
      out_for_delivery: ['delivered', 'cancelled'],
      delivered: [],
      cancelled: []
    };
    
    if (!validTransitions[order.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from ${order.status} to ${status}`
      });
    }
    
    // Update order status
    order.status = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated by ${req.user.role}`
    });
    
    // Update payment status if order is cancelled
    if (status === 'cancelled') {
      if (order.paymentStatus === 'completed') {
        order.paymentStatus = 'refunded';
      } else {
        order.paymentStatus = 'cancelled';
      }
    }
    
    // Update actual delivery time if delivered
    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
    }
    
    await order.save();
    
    // Send notification to customer
    try {
      const user = await User.findById(order.user);
      if (user) {
        let message;
        
        switch (status) {
          case 'confirmed':
            message = `Your order #${order.orderNumber} has been confirmed and is being processed. Estimated delivery time: ${new Date(order.estimatedDeliveryTime).toLocaleTimeString()}.`;
            break;
          case 'preparing':
            message = `We're now preparing your order #${order.orderNumber}. It will be ready soon!`;
            break;
          case 'ready':
            message = `Your order #${order.orderNumber} is now ready and will be out for delivery soon.`;
            break;
          case 'out_for_delivery':
            message = `Your order #${order.orderNumber} is out for delivery! It should arrive shortly.`;
            break;
          case 'delivered':
            message = `Your order #${order.orderNumber} has been delivered. Enjoy your meal! Please rate your experience in our app.`;
            break;
          case 'cancelled':
            message = `Your order #${order.orderNumber} has been cancelled. Reason: ${note || 'Order cancelled by restaurant'}. Please contact us if you have any questions.`;
            break;
        }
        
        if (message) {
          await sendSMS(user.phoneNumber, message);
        }
      }
    } catch (error) {
      console.error('Failed to send status update notification:', error);
    }
    
    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to update order status. Please try again later.'
    });
  }
};

/**
 * Assign delivery person to order
 * @route POST /api/orders/:id/assign-delivery
 * @access Private (Admin, Manager)
 */
exports.assignDeliveryPerson = async (req, res) => {
  try {
    const { id } = req.params;
    const { deliveryPersonId } = req.body;
    
    // Find order
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if order status is appropriate
    if (!['ready', 'out_for_delivery'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot assign delivery in ${order.status} status`
      });
    }
    
    // Check if delivery person exists and has role 'delivery'
    const deliveryPerson = await User.findOne({
      _id: deliveryPersonId,
      role: 'delivery'
    });
    
    if (!deliveryPerson) {
      return res.status(404).json({
        success: false,
        message: 'Delivery person not found'
      });
    }
    
    // Assign delivery person
    order.deliveryPerson = deliveryPerson._id;
    
    // Update status to out_for_delivery if it's not already
    if (order.status !== 'out_for_delivery') {
      order.status = 'out_for_delivery';
      order.statusHistory.push({
        status: 'out_for_delivery',
        timestamp: new Date(),
        note: `Assigned to delivery person: ${deliveryPerson.firstName} ${deliveryPerson.lastName}`
      });
    }
    
    await order.save();
    
    // Send notification to delivery person
    try {
      await sendSMS(
        deliveryPerson.phoneNumber,
        `New delivery assigned to you! Order #${order.orderNumber}. Address: ${order.deliveryAddress.address}, ${order.deliveryAddress.city}. Customer: ${order.deliveryAddress.fullName}, ${order.deliveryAddress.phoneNumber}.`
      );
    } catch (error) {
      console.error('Failed to send delivery notification:', error);
    }
    
    // Send notification to customer
    try {
      const customer = await User.findById(order.user);
      if (customer) {
        await sendSMS(
          customer.phoneNumber,
          `Your order #${order.orderNumber} is out for delivery! Your delivery person is ${deliveryPerson.firstName}. You can contact them at ${deliveryPerson.phoneNumber} if needed.`
        );
      }
    } catch (error) {
      console.error('Failed to send customer notification:', error);
    }
    
    res.status(200).json({
      success: true,
      message: 'Delivery person assigned successfully',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        deliveryPerson: {
          id: deliveryPerson._id,
          name: `${deliveryPerson.firstName} ${deliveryPerson.lastName}`,
          phoneNumber: deliveryPerson.phoneNumber
        }
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to assign delivery person. Please try again later.'
    });
  }
};

/**
 * Get order statistics for dashboard
 * @route GET /api/orders/admin/dashboard
 * @access Private (Admin, Manager)
 */
exports.getOrderStats = async (req, res) => {
  try {
    // Get current date and calculate date range
    const today = new Date();
    const startOfToday = new Date(today);
    startOfToday.setHours(0, 0, 0, 0);
    
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);
    
    // Get start of week (Sunday)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    // Get start of month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Get order counts
    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      inProgressOrders,
      deliveredOrders,
      cancelledOrders
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday } }),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: { $in: ['confirmed', 'preparing', 'ready', 'out_for_delivery'] } }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' })
    ]);
    
    // Get sales data
    const [todaySales, weekSales, monthSales, totalSales] = await Promise.all([
      Order.aggregate([
        { $match: { 
          createdAt: { $gte: startOfToday, $lte: endOfToday },
          status: { $ne: 'cancelled' }
        }},
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { 
          createdAt: { $gte: startOfWeek },
          status: { $ne: 'cancelled' }
        }},
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { 
          createdAt: { $gte: startOfMonth },
          status: { $ne: 'cancelled' }
        }},
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);
    
    // Get daily orders trend for last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      last7Days.push({
        date: date.toISOString().split('T')[0],
        start: date,
        end: nextDate
      });
    }
    
    const dailyOrdersPromises = last7Days.map(day => 
      Order.countDocuments({
        createdAt: { $gte: day.start, $lt: day.end }
      })
    );
    
    const dailySalesPromises = last7Days.map(day => 
      Order.aggregate([
        { $match: { 
          createdAt: { $gte: day.start, $lt: day.end },
          status: { $ne: 'cancelled' }
        }},
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    );
    
    const [dailyOrderCounts, dailySalesResults] = await Promise.all([
      Promise.all(dailyOrdersPromises),
      Promise.all(dailySalesPromises)
    ]);
    
    const dailyTrend = last7Days.map((day, index) => ({
      date: day.date,
      orders: dailyOrderCounts[index],
      sales: dailySalesResults[index][0]?.total || 0
    }));
    
    // Return dashboard stats
    res.status(200).json({
      success: true,
      data: {
        orderCounts: {
          total: totalOrders,
          today: todayOrders,
          pending: pendingOrders,
          inProgress: inProgressOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders
        },
        sales: {
          today: todaySales[0]?.total || 0,
          week: weekSales[0]?.total || 0,
          month: monthSales[0]?.total || 0,
          total: totalSales[0]?.total || 0
        },
        dailyTrend
      }
    });
  } catch (error) {
    logError(error, 'orderController');
    res.status(500).json({
      success: false,
      message: 'Failed to get order statistics. Please try again later.'
    });
  }
};

/**
 * Helper function to update menu item rating
 * @param {ObjectId} menuItemId - Menu item ID
 * @param {Number} newRating - New rating (1-5)
 */
async function updateMenuItemRating(menuItemId, newRating) {
  try {
    const menuItem = await MenuItem.findById(menuItemId);
    
    if (!menuItem) return;
    
    // Calculate new average rating
    const oldTotal = menuItem.averageRating * menuItem.reviewCount;
    const newTotal = oldTotal + parseInt(newRating);
    const newCount = menuItem.reviewCount + 1;
    const newAverage = newTotal / newCount;
    
    // Update menu item
    menuItem.averageRating = newAverage;
    menuItem.reviewCount = newCount;
    
    await menuItem.save();
  } catch (error) {
    console.error('Error updating menu item rating:', error);
  }
}