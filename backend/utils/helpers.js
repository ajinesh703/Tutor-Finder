// utils/helpers.js - Utility functions

/**
 * Get file URL from multer upload result
 * Works with both Cloudinary and local storage
 */
const getFileUrl = (file, req) => {
  if (!file) return '';

  // Cloudinary returns path/url in different properties
  if (file.path && file.path.startsWith('http')) {
    return file.path;
  }

  // Local storage: construct URL from request
  if (file.filename) {
    return `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
  }

  return '';
};

/**
 * Format user object for API response (remove sensitive fields)
 */
const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = { getFileUrl, sanitizeUser };
