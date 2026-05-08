/**
 * Track Routes
 *
 * Maps HTTP methods + paths to track controller functions.
 *
 * IMPORTANT: Named routes (e.g. /trending, /my-tracks, /admin/pending)
 * must be registered BEFORE param routes (/:id) to avoid Express
 * matching them as IDs.
 *
 * Public routes:
 * GET  /api/tracks              — Get all approved tracks
 * GET  /api/tracks/trending     — Get trending tracks
 * GET  /api/tracks/:id          — Get single track
 * POST /api/tracks/:id/play     — Record a play
 *
 * Artist routes (protected):
 * POST /api/tracks              — Upload new track
 * GET  /api/tracks/my-tracks    — Get artist's own tracks
 * DELETE /api/tracks/:id        — Delete own track
 *
 * Admin routes (protected + admin only):
 * GET  /api/tracks/admin/pending   — Get pending tracks
 * GET  /api/tracks/admin/all       — Get all tracks
 * PATCH /api/tracks/:id/approve    — Approve track
 * PATCH /api/tracks/:id/reject     — Reject track
 */

const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/trackController');
const { protect, restrictTo, optionalAuth } = require('../middleware/authMiddleware');
const { uploadTrackFiles } = require('../config/cloudinary');

// ── Public routes (no auth required) ─────────────────────────────────────────
router.get('/', getAllPublicTracks);
router.get('/trending', getTrending);

// ── Authenticated named routes — BEFORE /:id ─────────────────────────────────
router.get('/liked', protect, getLikedTracksHandler);
router.post('/liked-status', protect, getLikedStatusHandler);
router.get('/my-tracks', protect, restrictTo('artist'), getMyTracks);
router.post(
  '/',
  protect,
  restrictTo('artist'),
  uploadTrackFiles,
  uploadTrack
);

// ── Admin routes — also before /:id ──────────────────────────────────────────
router.get('/admin/pending', protect, restrictTo('admin'), getPending);
router.get('/admin/all', protect, restrictTo('admin'), getAllTracksAdmin);

// ── Param routes — must come AFTER all named routes ──────────────────────────
router.get('/:id', getTrack);
router.post('/:id/play', optionalAuth, recordPlay); // Auth optional — records history if logged in
router.post('/:id/like', protect, toggleLikeHandler);
router.patch('/:id/approve', protect, restrictTo('admin'), approveTrack);
router.patch('/:id/reject', protect, restrictTo('admin'), rejectTrack);
router.delete('/:id', protect, deleteTrackHandler);

module.exports = router;
