/**
 * Track Model
 * 
 * Defines the MongoDB schema for a music track.
 * Tracks are uploaded by artists and must be approved by an admin before going public.
 * 
 * Used by: trackService.js
 */

const mongoose = require('mongoose');

const trackSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Track title is required'],
      trim: true
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true
    },
    audioUrl: {
      type: String,
      required: [true, 'Audio file URL is required'] // Cloudinary URL
    },
    coverUrl: {
      type: String,
      default: '' // Optional cover image (Cloudinary URL)
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // References the User model
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending' // All uploads start as pending until admin approves
    },
    plays: {
      type: Number,
      default: 0 // Track play count
    },
    likes: {
      type: Number,
      default: 0
    },
    // Array of user IDs who liked this track
    likedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    ownershipConfirmed: {
      type: Boolean,
      required: [true, 'Ownership confirmation is required'],
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Track', trackSchema);
