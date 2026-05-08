/**
 * Soundlit Backend — Express Server Entry Point
 * Built by Daniel Ogue
 * 
 * This file:
 * - Loads environment variables
 * - Connects to MongoDB
 * - Configures Express middleware (CORS, cookies, rate limiting, logging)
 * - Mounts API routes
 * - Starts the HTTP server
 */

require('dotenv').config();

// ── Environment variable validation ──────────────────────────────────────────
// Exit immediately with a clear message if any required variable is missing.
const REQUIRED_ENV_VARS = [
  'MONGO_URI',
  'JWT_SECRET',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET'
];

const missingVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
if (missingVars.length > 0) {
  console.error(
    `❌ Missing required environment variables: ${missingVars.join(', ')}\n` +
    `   Copy backend/.env.example to backend/.env and fill in the values.`
  );
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const trackRoutes = require('./routes/trackRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true // Allow cookies to be sent
}));
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(cookieParser()); // Parse cookies
app.use(morgan('dev')); // HTTP request logging

// Health check route
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Soundlit API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tracks', trackRoutes);
app.use('/api/users', userRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  logger.info(`🎵 Soundlit server running on port ${PORT}`);
  console.log(`🎵 Soundlit server running on port ${PORT}`);
});
