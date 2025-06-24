// server/models/Token.js
const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['refresh', 'access', 'reset'],
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '30d' // TTL index to automatically remove expired tokens
  }
});

// Index for faster querying
tokenSchema.index({ user: 1, type: 1 });
tokenSchema.index({ token: 1 });

module.exports = mongoose.model('Token', tokenSchema);