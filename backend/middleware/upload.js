// middleware/upload.js - File upload middleware using multer
const { upload } = require('../config/cloudinary');

// Single file upload (for avatars, profile photos)
const uploadSingle = upload.single('file');

// Multiple file upload (for chat attachments)
const uploadMultiple = upload.array('files', 5);

// Error handler wrapper for multer
const handleUpload = (uploadFn) => {
  return (req, res, next) => {
    uploadFn(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size is 10MB',
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload error',
        });
      }
      next();
    });
  };
};

module.exports = {
  uploadSingle: handleUpload(uploadSingle),
  uploadMultiple: handleUpload(uploadMultiple),
};
