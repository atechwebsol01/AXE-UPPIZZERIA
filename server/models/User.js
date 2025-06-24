// server/models/User.js
const bcrypt = require('bcryptjs');
const DB = require('../utils/db');

class User {
  static async findById(id) {
    const result = await DB.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await DB.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  }

  static async create(userData) {
    const {
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      role = 'user',
      isEmailVerified = false,
      accountStatus = 'pending'
    } = userData;

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await DB.query(
      `INSERT INTO users (
        first_name, last_name, email, password, phone_number, 
        role, is_email_verified, account_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [firstName, lastName, email, hashedPassword, phoneNumber, role, isEmailVerified, accountStatus]
    );

    return result.rows[0];
  }

  static async update(id, updateData) {
    const allowedUpdates = [
      'first_name', 'last_name', 'phone_number', 'profile_image',
      'is_email_verified', 'is_phone_verified', 'account_status'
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
      UPDATE users 
      SET ${updates.join(', ')} 
      WHERE id = $${counter}
      RETURNING *
    `;

    const result = await DB.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const result = await DB.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  }

  static async addAddress(userId, address) {
    const result = await DB.query(
      `UPDATE users 
       SET addresses = COALESCE(addresses, '{}') || $1::jsonb 
       WHERE id = $2 
       RETURNING *`,
      [JSON.stringify([address]), userId]
    );
    return result.rows[0];
  }

  static async updateAddress(userId, addressId, address) {
    const user = await this.findById(userId);
    if (!user || !user.addresses) return null;

    const addresses = user.addresses;
    const index = addresses.findIndex(addr => addr.id === addressId);
    if (index === -1) return null;

    addresses[index] = { ...addresses[index], ...address };

    const result = await DB.query(
      'UPDATE users SET addresses = $1::jsonb[] WHERE id = $2 RETURNING *',
      [addresses, userId]
    );
    return result.rows[0];
  }

  static async verifyPassword(user, password) {
    return bcrypt.compare(password, user.password);
  }

  static async changePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const result = await DB.query(
      'UPDATE users SET password = $1 WHERE id = $2 RETURNING *',
      [hashedPassword, id]
    );
    return result.rows[0];
  }

  static async addToFavorites(userId, menuItemId) {
    const result = await DB.query(
      `UPDATE users 
       SET favorite_items = COALESCE(favorite_items, '{}') || $1::uuid[] 
       WHERE id = $2 
       RETURNING *`,
      [[menuItemId], userId]
    );
    return result.rows[0];
  }

  static async removeFromFavorites(userId, menuItemId) {
    const result = await DB.query(
      `UPDATE users 
       SET favorite_items = ARRAY_REMOVE(favorite_items, $1::uuid) 
       WHERE id = $2 
       RETURNING *`,
      [menuItemId, userId]
    );
    return result.rows[0];
  }
}

module.exports = User;

