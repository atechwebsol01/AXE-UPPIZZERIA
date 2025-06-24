// server/models/Order.js
const DB = require('../utils/db');
const crypto = require('crypto');

class Order {
  static async findById(id) {
    const result = await DB.query(
      `SELECT o.*, 
        u.first_name as user_first_name, 
        u.last_name as user_last_name,
        u.email as user_email,
        json_agg(
          json_build_object(
            'id', oi.id,
            'name', oi.name,
            'size', oi.size,
            'quantity', oi.quantity,
            'price', oi.price,
            'customizations', oi.customizations,
            'total_price', oi.total_price
          )
        ) as items
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.id = $1
       GROUP BY o.id, u.first_name, u.last_name, u.email`,
      [id]
    );
    return result.rows[0];
  }

  static generateOrderNumber() {
    return `ORD-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  }

  static async create(orderData) {
    const {
      userId,
      items,
      deliveryAddress,
      subtotal,
      deliveryFee,
      tax,
      total,
      paymentMethod,
      deliveryType = 'delivery',
      deliveryTime = 'asap',
      scheduledTime = null,
      promoCode = null,
      discount = 0
    } = orderData;
      const date = new Date();
      const year = date.getFullYear().toString().substr(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      
      // Get today's order count
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);      const countResult = await DB.query(
        "SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURRENT_DATE",
        []
      );
      const sequence = (parseInt(countResult.rows[0].count) + 1).toString().padStart(4, '0');
      const orderNumber = `AXE-${year}${month}${day}-${sequence}`;

      const result = await DB.query(
        `INSERT INTO orders (
          user_id, order_number, items, delivery_address, subtotal,
          delivery_fee, tax, total, payment_method, delivery_type,
          delivery_time, status, payment_status, status_history
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *`,
        [
          userId, orderNumber, JSON.stringify(items), JSON.stringify(deliveryAddress),
          subtotal, deliveryFee, tax, total, paymentMethod, deliveryType,
          deliveryTime, 'pending', 'pending',
          JSON.stringify([{ status: 'pending', timestamp: new Date(), note: 'Order created' }])
        ]
      );

      return result.rows[0];
    }

  static async findByUserId(userId, options = {}) {
    const { page = 1, limit = 10, status } = options;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM orders WHERE user_id = $1';
    const values = [userId];
    let valueIndex = 2;

    if (status) {
      query += ` AND status = $${valueIndex}`;
      values.push(status);
      valueIndex++;
    }

    query += ' ORDER BY created_at DESC LIMIT $${valueIndex} OFFSET $${valueIndex + 1}';
    values.push(limit, offset);

    const result = await DB.query(query, values);
    return result.rows;
  }

  static async updateStatus(id, status, note = '') {
    return DB.transaction(async (client) => {
      // Get current order
      const orderResult = await client.query(
        'SELECT status_history FROM orders WHERE id = $1',
        [id]
      );
      
      if (!orderResult.rows[0]) return null;

      // Update status history
      const statusHistory = orderResult.rows[0].status_history || [];
      statusHistory.push({
        status,
        timestamp: new Date(),
        note
      });

      // Update order
      const result = await client.query(
        `UPDATE orders 
         SET status = $1, status_history = $2, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3 
         RETURNING *`,
        [status, JSON.stringify(statusHistory), id]
      );

      return result.rows[0];
    });
  }

  static async updatePaymentStatus(id, paymentStatus, paymentDetails = {}) {
    const result = await DB.query(
      `UPDATE orders 
       SET payment_status = $1, payment_details = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3 
       RETURNING *`,
      [paymentStatus, JSON.stringify(paymentDetails), id]
    );
    return result.rows[0];
  }

  static async addRating(id, rating) {
    const result = await DB.query(
      `UPDATE orders 
       SET rating = $1, is_rated_by_user = true, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`,
      [JSON.stringify(rating), id]
    );
    return result.rows[0];
  }

  static async getStats(timeRange = 'today') {
    let timeFilter;
    switch (timeRange) {
      case 'week':
        timeFilter = "created_at >= DATE_TRUNC('week', CURRENT_DATE)";
        break;
      case 'month':
        timeFilter = "created_at >= DATE_TRUNC('month', CURRENT_DATE)";
        break;
      case 'year':
        timeFilter = "created_at >= DATE_TRUNC('year', CURRENT_DATE)";
        break;
      default: // today
        timeFilter = "DATE(created_at) = CURRENT_DATE";
    }

    const result = await DB.query(
      `SELECT 
        COUNT(*) as total_orders,
        SUM(total) as total_revenue,
        AVG(total) as average_order_value,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders
       FROM orders 
       WHERE ${timeFilter}`,
      []
    );

    return result.rows[0];
  }
}

module.exports = Order;