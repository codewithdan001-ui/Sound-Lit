/**
 * API Helper — Centralized fetch wrapper
 *
 * All API calls go through this file.
 * Automatically includes credentials (cookies) with every request.
 *
 * Usage:
 *   import api from '@/lib/api'
 *   const data = await api.post('/auth/login', { email, password })
 *
 * Built by Daniel Ogue
 */

import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true, // Send cookies with every request (needed for JWT)
  headers: { 'Content-Type': 'application/json' }
});

// Response interceptor — return data directly or throw clean error
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || 'Something went wrong. Please try again.';
    throw new Error(message);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me')
};

// ─── Tracks ──────────────────────────────────────────────────────────────────
export const tracksApi = {
  // Public
  getAll: (params) => api.get('/tracks', { params }),
  getTrending: (limit = 10) => api.get('/tracks/trending', { params: { limit } }),
  getById: (id) => api.get(`/tracks/${id}`),
  recordPlay: (id) => api.post(`/tracks/${id}/play`),

  // Artist
  upload: (formData) =>
    api.post('/tracks', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getMyTracks: () => api.get('/tracks/my-tracks'),
  deleteTrack: (id) => api.delete(`/tracks/${id}`),

  // Likes
  toggleLike: (id) => api.post(`/tracks/${id}/like`),
  getLiked: () => api.get('/tracks/liked'),
  getLikedStatus: (trackIds) => api.post('/tracks/liked-status', { trackIds }),

  // Admin
  getPending: () => api.get('/tracks/admin/pending'),
  getAllAdmin: () => api.get('/tracks/admin/all'),
  approve: (id) => api.patch(`/tracks/${id}/approve`),
  reject: (id) => api.patch(`/tracks/${id}/reject`)
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll: () => api.get('/users'),
  changeRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getRecentlyPlayed: (limit = 10) => api.get('/users/me/recently-played', { params: { limit } })
};

export default api;
