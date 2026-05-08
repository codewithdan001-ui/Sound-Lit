/**
 * Artist Dashboard — /dashboard
 *
 * Shows the artist's uploaded tracks with real data from the backend.
 * Allows deleting tracks.
 * Shows stats: total tracks, total plays, pending count.
 *
 * Built by Daniel Ogue
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Link from 'next/link';
import useAuth from '@/hooks/useAuth';
import { tracksApi } from '@/lib/api';
import GlassCard from '@/components/ui/GlassCard';
import Button from '@/components/ui/Button';
import TrackStatusBadge from '@/components/track/TrackStatusBadge';
import { TrackCardSkeleton } from '@/components/ui/Skeleton';
import { HiUpload, HiMusicNote, HiPlay, HiClock, HiTrash } from 'react-icons/hi';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  // Redirect if not an artist
  useEffect(() => {
    if (!authLoading && (!isLoggedIn || user?.role !== 'artist')) {
      router.push('/');
    }
  }, [isLoggedIn, authLoading, user, router]);

  // Fetch artist's tracks from backend
  const { data, isLoading } = useQuery({
    queryKey: ['myTracks'],
    queryFn: () => tracksApi.getMyTracks(),
    enabled: isLoggedIn && user?.role === 'artist' // Only fetch if artist
  });

  const tracks = data?.data?.tracks || [];

  // Calculate stats from track list
  const totalPlays = tracks.reduce((sum, t) => sum + (t.plays || 0), 0);
  const pendingCount = tracks.filter(t => t.status === 'pending').length;

  // Delete track mutation
  const deleteMutation = useMutation({
    mutationFn: (trackId) => tracksApi.deleteTrack(trackId),
    onSuccess: () => {
      // Refresh the track list after deletion
      queryClient.invalidateQueries({ queryKey: ['myTracks'] });
      toast.success('Track deleted.');
    },
    onError: (error) => toast.error(error.message)
  });

  const handleDelete = (trackId, trackTitle) => {
    if (confirm(`Delete "${trackTitle}"? This cannot be undone.`)) {
      deleteMutation.mutate(trackId);
    }
  };

  if (authLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 md:px-8 py-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Artist Dashboard</h1>
          <p className="text-text-secondary mt-1">Manage your music, {user?.name}</p>
        </div>
        <Link href="/upload">
          <Button variant="primary">
            <HiUpload size={18} />
            Upload Track
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <HiMusicNote className="text-primary text-xl" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{tracks.length}</p>
            <p className="text-sm text-text-secondary">Total Tracks</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <HiPlay className="text-blue-400 text-xl" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{totalPlays.toLocaleString()}</p>
            <p className="text-sm text-text-secondary">Total Plays</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
            <HiClock className="text-warning text-xl" />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{pendingCount}</p>
            <p className="text-sm text-text-secondary">Pending Review</p>
          </div>
        </GlassCard>
      </div>

      {/* Track list */}
      <div>
        <h2 className="text-xl font-bold text-text-primary mb-4">Your Tracks</h2>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[...Array(4)].map((_, i) => <TrackCardSkeleton key={i} />)}
          </div>
        ) : tracks.length === 0 ? (
          <GlassCard className="text-center py-16">
            <HiMusicNote className="text-5xl text-text-secondary/30 mx-auto mb-4" />
            <p className="text-text-secondary mb-4">You haven&apos;t uploaded any tracks yet.</p>
            <Link href="/upload">
              <Button variant="primary">Upload Your First Track</Button>
            </Link>
          </GlassCard>
        ) : (
          <div className="flex flex-col gap-3">
            {tracks.map((track) => (
              <motion.div
                key={track._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass p-4 flex items-center gap-4"
              >
                {/* Cover art */}
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full btn-gradient flex items-center justify-center">
                      <HiMusicNote className="text-white" />
                    </div>
                  )}
                </div>

                {/* Track info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{track.title}</p>
                  <p className="text-xs text-text-secondary">{track.genre} · {track.plays || 0} plays</p>
                </div>

                {/* Status badge */}
                <TrackStatusBadge status={track.status} />

                {/* Delete button */}
                <button
                  onClick={() => handleDelete(track._id, track.title)}
                  disabled={deleteMutation.isPending}
                  className="p-2 text-text-secondary hover:text-error transition-colors rounded-lg hover:bg-error/10"
                  title="Delete track"
                >
                  <HiTrash size={18} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
