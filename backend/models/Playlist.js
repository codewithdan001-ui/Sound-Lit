/**
 * Playlist Model
 * 
 * A playlist belongs to a user and contains an ordered list of tracks.
 * 
 * Used by: playlistService.js
 */

const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Playlist name is required'],
      trim: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // The user who created this playlist
      required: true
    },
    tracks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Track' // Array of track references
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Playlist', playlistSchema);
