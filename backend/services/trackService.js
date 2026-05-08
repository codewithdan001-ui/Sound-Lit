/**
 * Track Service — Business Logic
 *
 * Handles all track-related operations:
 * - createTrack: upload files to Cloudinary, save track to DB
 * - getApprovedTracks: fetch all public (approved) tracks
 * - getArtistTracks: fetch tracks belonging to a specific artist
 * - updateTrackStatus: admin approve/reject
 * - deleteTrack: admin or artist delete
 * - getTrendingTracks: tracks sorted by play count
 *
 * No Express req/res here — that's the controller's job.
 */

const Track = require('../models/Track');
const { uploadToCloudinary } = require('../config/cloudinary');
const logger = require('../utils/logger');

/**
 * Upload audio + cover to Cloudinary, then save track to MongoDB
 *
 * @param {object} data - { title, genre, ownershipConfirmed, artistId }
 * @param {object} files - { audio: Buffer, cover: Buffer (optional) }
 * @returns {object} The created track document
 */
const createTrack = async ({ title, genre, ownershipConfirmed, artistId }, files) => {
  // Ownership must be confirmed before upload
  if (!ownershipConfirmed || ownershipConfirmed === 'false') {
    const error = new Error('You must confirm ownership of this track before uploading.');
    error.statusCode = 400;
    error.code = 'OWNERSHIP_NOT_CONFIRMED';
    throw error;
  }

  if (!files.audio) {
    const error = new Error('Audio file is required.');
    error.statusCode = 400;
    error.code = 'MISSING_AUDIO';
    throw error;
  }

  // Upload audio file to Cloudinary
  const audioResult = await uploadToCloudinary(files.audio[0].buffer, {
    folder: 'soundlit/audio',
    resource_type: 'video', // Cloudinary uses 'video' for audio
    public_id: `audio_${Date.now()}`,
    format: 'mp3'
  });

  // Upload cover image if provided (optional)
  let coverUrl = '';
  if (files.cover && files.cover[0]) {
    const coverResult = await uploadToCloudinary(files.cover[0].buffer, {
      folder: 'soundlit/covers',
      resource_type: 'image',
      public_id: `cover_${Date.now()}`,
      transformation: [{ width: 500, height: 500, crop: 'fill' }]
    });
    coverUrl = coverResult.secure_url;
  }

  // Save track to MongoDB with status = 'pending' (awaits admin approval)
  const track = await Track.create({
    title,
    genre,
    audioUrl: audioResult.secure_url,
    coverUrl,
    artist: artistId,
    status: 'pending',
    ownershipConfirmed: true
  });

  logger.info({ event: 'track_uploaded', trackId: track._id, artistId });

  // Populate artist name before returning
  await track.populate('artist', 'name email');

  return track;
};

/**
 * Get all approved (public) tracks
 * Optionally filter by genre or search query
 *
 * @param {object} filters - { genre, search, limit, page }
 * @returns {Array} Array of track documents
 */
const getApprovedTracks = async ({ genre, search, limit = 20, page = 1 } = {}) => {
  const query = { status: 'approved' };

  // Filter by genre if provided
  if (genre) query.genre = { $regex: genre, $options: 'i' };

  // Search by title if provided
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (page - 1) * limit;

  const tracks = await Track.find(query)
    .populate('artist', 'name') // Include artist name
    .sort({ createdAt: -1 })    // Newest first
    .skip(skip)
    .limit(Number(limit));

  return tracks;
};

/**
 * Get trending tracks (sorted by play count)
 * @param {number} limit - How many tracks to return
 */
const getTrendingTracks = async (limit = 10) => {
  return Track.find({ status: 'approved' })
    .populate('artist', 'name')
    .sort({ plays: -1 }) // Most played first
    .limit(limit);
};

/**
 * Get all tracks uploaded by a specific artist
 * @param {string} artistId - The artist's user ID
 */
const getArtistTracks = async (artistId) => {
  return Track.find({ artist: artistId })
    .sort({ createdAt: -1 }); // Newest first
};

/**
 * Get a single track by ID
 * @param {string} trackId
 */
const getTrackById = async (trackId) => {
  const track = await Track.findById(trackId).populate('artist', 'name');
  if (!track) {
    const error = new Error('Track not found.');
    error.statusCode = 404;
    error.code = 'TRACK_NOT_FOUND';
    throw error;
  }
  return track;
};

/**
 * Increment play count for a track
 * Called when a user starts playing a track
 * @param {string} trackId
 */
const incrementPlayCount = async (trackId) => {
  await Track.findByIdAndUpdate(trackId, { $inc: { plays: 1 } });
};

/**
 * Admin: Update track status (approve or reject)
 * @param {string} trackId
 * @param {string} status - 'approved' | 'rejected'
 */
const updateTrackStatus = async (trackId, status) => {
  const track = await Track.findByIdAndUpdate(
    trackId,
    { status },
    { new: true } // Return the updated document
  ).populate('artist', 'name email');

  if (!track) {
    const error = new Error('Track not found.');
    error.statusCode = 404;
    error.code = 'TRACK_NOT_FOUND';
    throw error;
  }

  logger.info({ event: 'track_status_updated', trackId, status });
  return track;
};

/**
 * Delete a track (admin or the artist who owns it)
 * Also removes files from Cloudinary
 * @param {string} trackId
 * @param {object} requestingUser - { id, role } from JWT
 */
const deleteTrack = async (trackId, requestingUser) => {
  const track = await Track.findById(trackId);

  if (!track) {
    const error = new Error('Track not found.');
    error.statusCode = 404;
    error.code = 'TRACK_NOT_FOUND';
    throw error;
  }

  // Only the track's artist or an admin can delete it
  const isOwner = track.artist.toString() === requestingUser.id;
  const isAdmin = requestingUser.role === 'admin';

  if (!isOwner && !isAdmin) {
    const error = new Error('You do not have permission to delete this track.');
    error.statusCode = 403;
    error.code = 'FORBIDDEN';
    throw error;
  }

  await Track.findByIdAndDelete(trackId);
  logger.info({ event: 'track_deleted', trackId, deletedBy: requestingUser.id });

  return { message: 'Track deleted successfully.' };
};

/**
 * Get all pending tracks (admin only)
 */
const getPendingTracks = async () => {
  return Track.find({ status: 'pending' })
    .populate('artist', 'name email')
    .sort({ createdAt: -1 });
};

/**
 * Get all tracks (admin only)
 */
const getAllTracks = async () => {
  return Track.find()
    .populate('artist', 'name email')
    .sort({ createdAt: -1 });
};

module.exports = {
  createTrack,
  getApprovedTracks,
  getTrendingTracks,
  getArtistTracks,
  getTrackById,
  incrementPlayCount,
  updateTrackStatus,
  deleteTrack,
  getPendingTracks,
  getAllTracks
};

/**
 * Toggle like on a track for a user
 * Returns { liked: true/false, likes: count }
 */
const toggleLike = async (trackId, userId) => {
  const track = await Track.findById(trackId);
  if (!track) {
    const error = new Error('Track not found.');
    error.statusCode = 404;
    error.code = 'TRACK_NOT_FOUND';
    throw error;
  }

  const alreadyLiked = track.likedBy.includes(userId);

  if (alreadyLiked) {
    // Unlike
    track.likedBy.pull(userId);
    track.likes = Math.max(0, track.likes - 1);
  } else {
    // Like
    track.likedBy.push(userId);
    track.likes = track.likes + 1;
  }

  await track.save();
  return { liked: !alreadyLiked, likes: track.likes };
};

/**
 * Get all tracks liked by a user
 */
const getLikedTracks = async (userId) => {
  return Track.find({ likedBy: userId, status: 'approved' })
    .populate('artist', 'name')
    .sort({ createdAt: -1 });
};

/**
 * Check which track IDs from a list are liked by a user
 */
const getLikedStatus = async (trackIds, userId) => {
  const liked = await Track.find({ _id: { $in: trackIds }, likedBy: userId }).select('_id');
  return liked.map(t => t._id.toString());
};

module.exports = {
  createTrack,
  getApprovedTracks,
  getTrendingTracks,
  getArtistTracks,
  getTrackById,
  incrementPlayCount,
  updateTrackStatus,
  deleteTrack,
  getPendingTracks,
  getAllTracks,
  toggleLike,
  getLikedTracks,
  getLikedStatus
};
