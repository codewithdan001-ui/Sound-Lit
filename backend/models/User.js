/**
 * User Model
 * 
 * Defines the MongoDB schema for a Soundlit user.
 * Fields: name, email, password (hashed), role, createdAt
 * 
 * Used by: authService.js for signup/login
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // Enforces unique index at DB level
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false // Never return password in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ['user', 'artist', 'admin'],
        message: 'Role must be user, artist, or admin'
      },
      default: 'user'
    },
    // Recently played: last 20 tracks with timestamps
    recentlyPlayed: [
      {
        track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track' },
        playedAt: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true // Adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model('User', userSchema);
