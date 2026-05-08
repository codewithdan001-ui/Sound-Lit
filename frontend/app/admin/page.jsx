/**
 * Admin Dashboard — /admin
 *
 * Full admin panel with real data:
 * - Pending tracks: approve or reject
 * - All users: view and change roles
 * - Stats overview
 *
 * Built by Daniel Ogue
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import useAuth from '@/hooks/useAuth';
import { tracksApi, usersApi } from '@/lib/api';
import GlassCard from '@/components/ui/GlassCard';
import Button from '@/components/ui/Button';
import TrackStatusBadge from '@/components/track/TrackStatusBadge';
import { TrackCardSkeleton } from '@/components/ui/Skeleton';
import {
  HiShieldCheck, HiUsers, HiMusicNote, HiClock,
  HiCheck, HiX, HiTrash, HiChevronDown
} from 'react-icons/hi';

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'tracks' | 'users'

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!isLoggedIn || user?.role !== 'admin')) {
      router.push('/');
    }
  }, [isLoggedIn, authLoading, user, router]);

  // Fetch pending tracks
  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['pendingTracks'],
    queryFn: () => tracksApi.getPending(),
    enabled: isLoggedIn && user?.role === 'admin'
  });

  // Fetch all tracks
  const { data: allTracksData, isLoading: allTracksLoading } = useQuery({
    queryKey: ['allTracksAdmin'],
    queryFn: () => tracksApi.getAllAdmin(),
    enabled: isLoggedIn && user?.role === 'admin'
  });

  // Fetch all users
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => usersApi.getAll(),
    enabled: isLoggedIn && user?.role === 'admin'
  });

  const pendingTracks = pendingData?.data?.tracks || [];
  const allTracks = allTracksData?.data?.tracks || [];
  const allUsers = usersData?.data?.users || [];

  // Approve track mutation
  const approveMutation = useMutation({
    mutationFn: (id) => tracksApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingTracks'] });
      queryClient.invalidateQueries({ queryKey: ['allTracksAdmin'] });
      toast.success('Track approved! It is now public.');
    },
    onError: (e) => toast.error(e.message)
  });

  // Reject track mutation
  const rejectMutation = useMutation({
    mutationFn: (id) => tracksApi.reject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingTracks'] });
      queryClient.invalidateQueries({ queryKey: ['allTracksAdmin'] });
      toast.success('Track rejected.');
    },
    onError: (e) => toast.error(e.message)
  });

  // Delete track mutation
  const deleteTrackMutation = useMutation({
    mutationFn: (id) => tracksApi.deleteTrack(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allTracksAdmin'] });
      toast.success('Track deleted.');
    },
    onError: (e) => toast.error(e.message)
  });

  // Change user role mutation
  const changeRoleMutation = useMutation({
    mutationFn: ({ id, role }) => usersApi.changeRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('User role updated.');
    },
    onError: (e) => toast.error(e.message)
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id) => usersApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('User deleted.');
    },
    onError: (e) => toast.error(e.message)
  });

  if (authLoading) return null;

  const tabs = [
    { id: 'pending', label: `Pending (${pendingTracks.length})` },
    { id: 'tracks', label: `All Tracks (${allTracks.length})` },
    { id: 'users', label: `Users (${allUsers.length})` }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 md:px-8 py-8"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <HiShieldCheck className="text-primary text-3xl" />
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Admin Panel</h1>
          <p className="text-text-secondary mt-1">Manage Soundlit content and users</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
            <HiClock className="text-warning text-xl" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{pendingTracks.length}</p>
            <p className="text-sm text-text-secondary">Pending Tracks</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <HiMusicNote className="text-primary text-xl" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{allTracks.length}</p>
            <p className="text-sm text-text-secondary">Total Tracks</p>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <HiUsers className="text-blue-400 text-xl" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{allUsers.length}</p>
            <p className="text-sm text-text-secondary">Total Users</p>
          </div>
        </GlassCard>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-white/10 pb-0">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-4 py-2.5 text-sm font-medium rounded-t-xl transition-all duration-200
              ${activeTab === tab.id
                ? 'text-primary border-b-2 border-primary'
                : 'text-text-secondary hover:text-text-primary'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Pending Tracks Tab ─────────────────────────────────────────── */}
      {activeTab === 'pending' && (
        <div className="flex flex-col gap-3">
          {pendingLoading
            ? [...Array(3)].map((_, i) => <TrackCardSkeleton key={i} />)
            : pendingTracks.length === 0
              ? <p className="text-text-secondary text-center py-12">No pending tracks. All clear! ✅</p>
              : pendingTracks.map(track => (
                  <motion.div
                    key={track._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass p-4 flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                      {track.coverUrl
                        ? <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                        : <div className="w-full h-full btn-gradient flex items-center justify-center"><HiMusicNote className="text-white" /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">{track.title}</p>
                      <p className="text-xs text-text-secondary">{track.genre} · by {track.artist?.name}</p>
                    </div>
                    {/* Approve / Reject buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => approveMutation.mutate(track._id)}
                        disabled={approveMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 text-xs font-medium transition-colors"
                      >
                        <HiCheck size={14} /> Approve
                      </button>
                      <button
                        onClick={() => rejectMutation.mutate(track._id)}
                        disabled={rejectMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error/20 text-error hover:bg-error/30 text-xs font-medium transition-colors"
                      >
                        <HiX size={14} /> Reject
                      </button>
                    </div>
                  </motion.div>
                ))
          }
        </div>
      )}

      {/* ── All Tracks Tab ─────────────────────────────────────────────── */}
      {activeTab === 'tracks' && (
        <div className="flex flex-col gap-3">
          {allTracksLoading
            ? [...Array(4)].map((_, i) => <TrackCardSkeleton key={i} />)
            : allTracks.map(track => (
                <div key={track._id} className="glass p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                    {track.coverUrl
                      ? <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                      : <div className="w-full h-full btn-gradient flex items-center justify-center"><HiMusicNote className="text-white" /></div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{track.title}</p>
                    <p className="text-xs text-text-secondary">{track.genre} · {track.artist?.name} · {track.plays} plays</p>
                  </div>
                  <TrackStatusBadge status={track.status} />
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${track.title}"?`)) deleteTrackMutation.mutate(track._id);
                    }}
                    className="p-2 text-text-secondary hover:text-error transition-colors rounded-lg hover:bg-error/10"
                  >
                    <HiTrash size={18} />
                  </button>
                </div>
              ))
          }
        </div>
      )}

      {/* ── Users Tab ──────────────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="flex flex-col gap-3">
          {usersLoading
            ? [...Array(4)].map((_, i) => (
                <GlassCard key={i} className="flex items-center gap-4">
                  <div className="skeleton w-10 h-10 rounded-full" />
                  <div className="flex-1"><div className="skeleton h-4 w-32 mb-2" /><div className="skeleton h-3 w-20" /></div>
                  <div className="skeleton h-8 w-24 rounded-lg" />
                </GlassCard>
              ))
            : allUsers.map(u => (
                <div key={u._id} className="glass p-4 flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full btn-gradient flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {u.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{u.name}</p>
                    <p className="text-xs text-text-secondary truncate">{u.email}</p>
                  </div>
                  {/* Role selector */}
                  <select
                    value={u.role}
                    onChange={(e) => changeRoleMutation.mutate({ id: u._id, role: e.target.value })}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
                  >
                    <option value="user" className="bg-[#1a1a1a]">Listener</option>
                    <option value="artist" className="bg-[#1a1a1a]">Artist</option>
                    <option value="admin" className="bg-[#1a1a1a]">Admin</option>
                  </select>
                  {/* Delete user */}
                  <button
                    onClick={() => {
                      if (confirm(`Delete user "${u.name}"?`)) deleteUserMutation.mutate(u._id);
                    }}
                    className="p-2 text-text-secondary hover:text-error transition-colors rounded-lg hover:bg-error/10"
                  >
                    <HiTrash size={16} />
                  </button>
                </div>
              ))
          }
        </div>
      )}
    </motion.div>
  );
}
