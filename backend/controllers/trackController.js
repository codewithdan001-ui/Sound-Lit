/**
 * Track Controller
 *
 * Handles HTTP layer for track operations:
 * - POST /api/tracks              → uploadTrack (artist only)
 * - GET  /api/tracks              → getAllPublicTracks
 * - GET  /api/tracks/trending     → getTrending
 * - GET  /api/tracks/my-tracks    → getMyTracks (artist only)
 * - GET  /api/tracks/:id          → getTrack
 * - POST /api/tracks/:id/play     → recordPlay
 * - PATCH /api/tracks/:id/approve → approveTrack (admin only)
 * - PATCH /api/tracks/:id/reject  → rejectTrack (admin only)
 * - DELETE /api/tracks/:id        → deleteTrack (admin or owner)
 * - GET /api/tracks/admin/pending → getPending (admin only)
 * - GET /api/tracks/admin/all     → getAllTracksAdmin (admin only)
 */

const {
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
} = require('../services/trackService');
const { recordRecentlyPlayed } = require('../services/userService');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/tracks
 * Upload a new track (artist only)
 * Expects multipart/form-data with:
 * - audio (file)
 * - cover (file, optional)
 * - title (string)
 * - genre (string)
 * - ownershipConfirmed (boolean)
 */
const uploadTrack = async (req, res, next) => {
  try {
    const { title, genre, ownershipConfirmed } = req.body;

    // Validation
    if (!title || !genre) {
      return sendError(res, 400, 'Title and genre are required.', 'MISSING_FIELDS');
    }

    if (!req.files || !req.files.audio) {
      return sendError(res, 400, 'Audio file is required.', 'MISSING_AUDIO');
    }

    // Call service to upload files and save track
    const track = await createTrack(
      { title, genre, ownershipConfirmed, artistId: req.user.id },
      req.files
    );

    sendSuccess(res, 201, 'Track uploaded successfully! Awaiting admin approval.', { track });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks
 * Get all approved (public) tracks
 * Query params: genre, search, limit, page
 */
const getAllPublicTracks = async (req, res, next) => {
  try {
    const { genre, search, limit, page } = req.query;
    const tracks = await getApprovedTracks({ genre, search, limit, page });
    sendSuccess(res, 200, 'Tracks fetched successfully.', { tracks });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks/trending
 * Get trending tracks (sorted by play count)
 */
const getTrending = async (req, res, next) => {
  try {
    const limit = req.query.limit || 10;
    const tracks = await getTrendingTracks(limit);
    sendSuccess(res, 200, 'Trending tracks fetched.', { tracks });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks/my-tracks
 * Get all tracks uploaded by the authenticated artist
 */
const getMyTracks = async (req, res, next) => {
  try {
    const tracks = await getArtistTracks(req.user.id);
    sendSuccess(res, 200, 'Your tracks fetched successfully.', { tracks });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks/:id
 * Get a single track by ID
 */
const getTrack = async (req, res, next) => {
  try {
    const track = await getTrackById(req.params.id);
    sendSuccess(res, 200, 'Track fetched successfully.', { track });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tracks/:id/play
 * Increment play count + record in user's recently played (if logged in)
 */
const recordPlay = async (req, res, next) => {
  try {
    await incrementPlayCount(req.params.id);
    // If user is authenticated, record in their history
    if (req.user) {
      await recordRecentlyPlayed(req.user.id, req.params.id);
    }
    sendSuccess(res, 200, 'Play recorded.');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tracks/:id/approve
 * Admin: Approve a pending track
 */
const approveTrack = async (req, res, next) => {
  try {
    const track = await updateTrackStatus(req.params.id, 'approved');
    sendSuccess(res, 200, 'Track approved successfully.', { track });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tracks/:id/reject
 * Admin: Reject a pending track
 */
const rejectTrack = async (req, res, next) => {
  try {
    const track = await updateTrackStatus(req.params.id, 'rejected');
    sendSuccess(res, 200, 'Track rejected.', { track });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/tracks/:id
 * Delete a track (admin or the artist who owns it)
 */
const deleteTrackHandler = async (req, res, next) => {
  try {
    const result = await deleteTrack(req.params.id, req.user);
    sendSuccess(res, 200, result.message);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks/admin/pending
 * Admin: Get all pending tracks
 */
const getPending = async (req, res, next) => {
  try {
    const tracks = await getPendingTracks();
    sendSuccess(res, 200, 'Pending tracks fetched.', { tracks });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks/admin/all
 * Admin: Get all tracks (any status)
 */
const getAllTracksAdmin = async (req, res, next) => {
  try {
    const tracks = await getAllTracks();
    sendSuccess(res, 200, 'All tracks fetched.', { tracks });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tracks/:id/like
 * Toggle like/unlike on a track (requires auth)
 */
const toggleLikeHandler = async (req, res, next) => {
  try {
    const result = await toggleLike(req.params.id, req.user.id);
    sendSuccess(res, 200, result.liked ? 'Track liked.' : 'Track unliked.', result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tracks/liked
 * Get all tracks liked by the current user
 */
const getLikedTracksHandler = async (req, res, next) => {
  try {
    const tracks = await getLikedTracks(req.user.id);
    sendSuccess(res, 200, 'Liked tracks fetched.', { tracks });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tracks/liked-status
 * Check which track IDs from a list are liked by the current user
 * Body: { trackIds: [...] }
 */
const getLikedStatusHandler = async (req, res, next) => {
  try {
    const { trackIds } = req.body;
    if (!Array.isArray(trackIds)) {
      return sendError(res, 400, 'trackIds must be an array.', 'INVALID_INPUT');
    }
    const likedIds = await getLikedStatus(trackIds, req.user.id);
    sendSuccess(res, 200, 'Liked status fetched.', { likedIds });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadTrack,
  getAllPublicTracks,
  getTrending,
  getMyTracks,
  getTrack,
  recordPlay,
  approveTrack,
  rejectTrack,
  deleteTrackHandler,
  getPending,
  getAllTracksAdmin,
  toggleLikeHandler,
  getLikedTracksHandler,
  getLikedStatusHandler
};
