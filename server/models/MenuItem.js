// server/models/MenuItem.js
const DB = require('../utils/db');

class MenuItem {
  static async findById(id) {
    const result = await DB.query('SELECT * FROM menu_items WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async findByName(name) {
    const result = await DB.query('SELECT * FROM menu_items WHERE name = $1', [name]);
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    const {
      search,
      category,
      isVegetarian,
      isSpicy,
      isAvailable,
      sort = 'name'
    } = filters;

    let query = 'SELECT * FROM menu_items WHERE 1=1';
    const values = [];
    let valueIndex = 1;

    if (search) {
      query += ` AND (name ILIKE $${valueIndex} OR description ILIKE $${valueIndex})`;
      values.push(`%${search}%`);
      valueIndex++;
    }

    if (category) {
      query += ` AND category = $${valueIndex}`;
      values.push(category);
      valueIndex++;
    }

    if (isVegetarian !== undefined) {
      query += ` AND is_vegetarian = $${valueIndex}`;
      values.push(isVegetarian);
      valueIndex++;
    }

    if (isSpicy !== undefined) {
      query += ` AND is_spicy = $${valueIndex}`;
      values.push(isSpicy);
      valueIndex++;
    }

    if (isAvailable !== undefined) {
      query += ` AND is_available = $${valueIndex}`;
      values.push(isAvailable);
      valueIndex++;
    }

    switch (sort) {
      case 'price-asc':
        query += ' ORDER BY (prices->\'regular\')::numeric';
        break;
      case 'price-desc':
        query += ' ORDER BY (prices->\'regular\')::numeric DESC';
        break;
      case 'rating':
        query += ' ORDER BY average_rating DESC';
        break;
      case 'popularity':
        query += ' ORDER BY is_popular DESC, average_rating DESC';
        break;
      default:
        query += ' ORDER BY name';
    }

    const result = await DB.query(query, values);
    return result.rows;
  }

  static async create(itemData) {
    const {
      name,
      description,
      category,
      subcategory,
      prices,
      image,
      ingredients,
      nutritionalInfo,
      customizationOptions,
      isVegetarian = false,
      isSpicy = false,
      isPopular = false,
      isNew = false,
      preparationTime = 15
    } = itemData;

    const result = await DB.query(
      `INSERT INTO menu_items (
        name, description, category, subcategory, prices,
        image, ingredients, nutritional_info, customization_options,
        is_vegetarian, is_spicy, is_popular, is_new, preparation_time
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        name, description, category, subcategory, JSON.stringify(prices),
        image, ingredients, JSON.stringify(nutritionalInfo),
        JSON.stringify(customizationOptions), isVegetarian, isSpicy,
        isPopular, isNew, preparationTime
      ]
    );

    return result.rows[0];
  }

  static async update(id, updateData) {
    const allowedUpdates = [
      'name', 'description', 'category', 'subcategory', 'prices',
      'image', 'ingredients', 'nutritional_info', 'customization_options',
      'is_vegetarian', 'is_spicy', 'is_popular', 'is_new', 'is_available',
      'preparation_time'
    ];

    const updates = [];
    const values = [];
    let counter = 1;

    Object.keys(updateData).forEach(key => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      if (allowedUpdates.includes(snakeKey)) {
        updates.push(`${snakeKey} = $${counter}`);
        values.push(
          ['prices', 'nutritional_info', 'customization_options'].includes(snakeKey)
            ? JSON.stringify(updateData[key])
            : updateData[key]
        );
        counter++;
      }
    });

    if (updates.length === 0) return null;

    values.push(id);
    const query = `
      UPDATE menu_items 
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $${counter}
      RETURNING *
    `;

    const result = await DB.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const result = await DB.query('DELETE FROM menu_items WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  }

  static async updateAvailability(id, isAvailable) {
    const result = await DB.query(
      'UPDATE menu_items SET is_available = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [isAvailable, id]
    );
    return result.rows[0];
  }

  static async getCategories() {
    const result = await DB.query(
      'SELECT DISTINCT category, COUNT(*) as count FROM menu_items GROUP BY category'
    );
    return result.rows;
  }

  static async updateRating(id, rating) {
    return DB.transaction(async (client) => {
      const item = await client.query(
        'SELECT average_rating, review_count FROM menu_items WHERE id = $1',
        [id]
      );

      if (!item.rows[0]) return null;

      const { average_rating, review_count } = item.rows[0];
      const newCount = review_count + 1;
      const newRating = ((average_rating * review_count) + rating) / newCount;

      const result = await client.query(
        `UPDATE menu_items 
         SET average_rating = $1, review_count = $2, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3 
         RETURNING *`,
        [newRating, newCount, id]
      );

      return result.rows[0];
    });
  }
}

module.exports = MenuItem;