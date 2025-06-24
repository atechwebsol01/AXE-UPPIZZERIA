// server/utils/fileUtils.js
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const cloudinary = require('cloudinary').v2;
const { cloudinary: cloudinaryConfig } = require('../config/keys');

// Configure cloudinary
cloudinary.config({
  cloud_name: cloudinaryConfig.cloudName,
  api_key: cloudinaryConfig.apiKey,
  api_secret: cloudinaryConfig.apiSecret
});

// Promisify fs methods
const unlinkAsync = promisify(fs.unlink);

/**
 * Upload file to cloudinary
 * @param {String} filePath - Local file path
 * @param {String} folder - Cloudinary folder
 * @returns {Object} - Upload result
 */
const uploadToCloudinary = async (filePath, folder = 'axe-up-pizzeria') => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      use_filename: true,
      unique_filename: true,
      overwrite: false
    });
    
    // Delete local file after upload
    await unlinkAsync(filePath);
    
    return result;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

/**
 * Delete file from cloudinary
 * @param {String} publicId - Cloudinary public ID
 * @returns {Object} - Deletion result
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};

/**
 * Get file extension
 * @param {String} filename - Filename
 * @returns {String} - File extension
 */
const getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase();
};

/**
 * Check if file is an image
 * @param {String} filename - Filename
 * @returns {Boolean} - Whether file is an image
 */
const isImage = (filename) => {
  const ext = getFileExtension(filename);
  return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
  getFileExtension,
  isImage
};