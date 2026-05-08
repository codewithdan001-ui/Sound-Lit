/**
 * Cloudinary Configuration
 *
 * Sets up the Cloudinary SDK with credentials from environment variables.
 * Also configures multer-storage-cloudinary for handling file uploads.
 *
 * Used by: trackController.js (upload middleware)
 */

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with your account credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage config for audio files (MP3)
const audioStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'soundlit/audio',       // Folder in your Cloudinary account
    resource_type: 'video',         // Cloudinary uses 'video' type for audio files
    allowed_formats: ['mp3', 'wav', 'ogg', 'm4a'],
    // Use the original filename (sanitized) as the public_id
    public_id: (req, file) => {
      const name = file.originalname.replace(/\.[^/.]+$/, '').replace(/\s+/g, '_');
      return `${Date.now()}_${name}`;
    }
  }
});

// Storage config for cover images
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'soundlit/covers',      // Separate folder for cover art
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [
      { width: 500, height: 500, crop: 'fill', gravity: 'center' } // Square crop
    ],
    public_id: (req, file) => {
      return `cover_${Date.now()}`;
    }
  }
});

// Multer upload handlers
// uploadAudio — handles a single 'audio' field
const uploadAudio = multer({
  storage: audioStorage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB max
});

// uploadCover — handles a single 'cover' field
const uploadCover = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// Combined upload — handles both 'audio' and 'cover' fields in one request
const uploadTrackFiles = multer({
  storage: multer.memoryStorage(), // Store in memory first, then upload manually
  limits: { fileSize: 20 * 1024 * 1024 }
}).fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]);

/**
 * Upload a buffer to Cloudinary manually
 * Used when we need more control over the upload process
 *
 * @param {Buffer} buffer - File buffer
 * @param {object} options - Cloudinary upload options
 * @returns {Promise<object>} Cloudinary upload result
 */
const uploadToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
};

module.exports = { cloudinary, uploadTrackFiles, uploadToCloudinary };
