// server/models/Promotion.js
const DB = require('../utils/db');

class Promotion{
  static async findById(id) {
    const result = await DB.query('SELECT * FROM promotions WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async findByCode(code) {
    const result = await DB.query('SELECT * FROM promotions WHERE code = $1', [code]);
    return result.rows[0];
  }

  static async create(promoData) {
    const {
      code,
      title,
      description,
      discountType,
      discountValue,
      freeItem,
      minimumOrderAmount,
      maximumDiscount,
      startDate,
      endDate,
      usageLimit,
      userUsageLimit = 1,
      applicableItems,
      userGroups,
      specificUsers,
      image,
      termsAndConditions,
      isHighlighted = false,
      createdBy
    } = promoData;

    const result = await DB.query(
      `INSERT INTO promotions (
        code, title, description, discount_type, discount_value,
        free_item, minimum_order_amount, maximum_discount,
        start_date, end_date, usage_limit, user_usage_limit,
        applicable_items, user_groups, specific_users,
        image, terms_and_conditions, is_highlighted, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *`,
      [
        code.toUpperCase(), title, description, discountType, discountValue,
        freeItem, minimumOrderAmount, maximumDiscount,
        startDate, endDate, usageLimit, userUsageLimit,
        applicableItems, userGroups, specificUsers,
        image, termsAndConditions, isHighlighted, createdBy
      ]
    );

    return result.rows[0];
  }

  static async update(id, updateData) {
    const allowedUpdates = [
      'title', 'description', 'discount_type', 'discount_value',
      'free_item', 'minimum_order_amount', 'maximum_discount',
      'start_date', 'end_date', 'usage_limit', 'user_usage_limit',
      'applicable_items', 'user_groups', 'specific_users',
      'image', 'terms_and_conditions', 'is_highlighted', 'is_active'
    ];

    const updates = [];
    const values = [];
    let counter = 1;

    Object.keys(updateData).forEach(key => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      if (allowedUpdates.includes(snakeKey)) {
        updates.push(`${snakeKey} = $${counter}`);
        values.push(updateData[key]);
        counter++;
      }
    });

    if (updates.length === 0) return null;

    values.push(id);
    const query = `
      UPDATE promotions 
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $${counter}
      RETURNING *
    `;

    const result = await DB.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const result = await DB.query('DELETE FROM promotions WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  }

  static async findActive(options = {}) {
    const { userId, orderAmount } = options;
    const now = new Date();

    let query = `
      SELECT * FROM promotions 
      WHERE is_active = true 
      AND start_date <= $1 
      AND end_date >= $1
    `;
    const values = [now];
    let valueIndex = 2;

    if (orderAmount) {
      query += ` AND minimum_order_amount <= $${valueIndex}`;
      values.push(orderAmount);
      valueIndex++;
    }

    if (userId) {
      query += ` AND (
        user_groups && ARRAY['all']
        OR id IN (
          SELECT promotion_id 
          FROM promotion_usage 
          WHERE user_id = $${valueIndex}
          GROUP BY promotion_id
          HAVING COUNT(*) < user_usage_limit
        )
      )`;
      values.push(userId);
    }

    query += ' ORDER BY created_at DESC';

    const result = await DB.query(query, values);
    return result.rows;
  }

  static async incrementUsage(id) {
    const result = await DB.query(
      `UPDATE promotions 
       SET current_usage_count = current_usage_count + 1,
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 
       RETURNING *`,
      [id]
    );
    return result.rows[0];
  }

  static async recordUserUsage(promotionId, userId) {
    await DB.query(
      `INSERT INTO promotion_usage (promotion_id, user_id) 
       VALUES ($1, $2)`,
      [promotionId, userId]
    );
  }

  static async isValidForUser(promotionId, userId, orderAmount) {
    const promotion = await this.findById(promotionId);
    if (!promotion) return false;

    const now = new Date();
    if (!promotion.is_active ||
        now < promotion.start_date ||
        now > promotion.end_date ||
        (promotion.minimum_order_amount && orderAmount < promotion.minimum_order_amount) ||
        (promotion.usage_limit && promotion.current_usage_count >= promotion.usage_limit)) {
      return false;
    }

    if (userId) {
      const usageResult = await DB.query(
        'SELECT COUNT(*) FROM promotion_usage WHERE promotion_id = $1 AND user_id = $2',
        [promotionId, userId]
      );
      if (usageResult.rows[0].count >= promotion.user_usage_limit) {
        return false;
      }
    }

    return true;
  }
}

module.exports = Promotion;