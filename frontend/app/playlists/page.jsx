/**
 * Playlists Page — /playlists
 *
 * Shows the authenticated user's playlists and liked songs.
 * Redirects to login if not authenticated.
 *
 * Built by Daniel Ogue
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import useAuth from '@/hooks/useAuth';
import GlassCard from '@/components/ui/GlassCard';
import Button from '@/components/ui/Button';
import { HiHeart, HiCollection, HiMusicNote } from 'react-icons/hi';

export default function PlaylistsPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [isLoggedIn, isLoading, router]);

  if (isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 md:px-8 py-8"
    >
      <h1 className="text-3xl font-bold text-text-primary mb-2">Your Library</h1>
      <p className="text-text-secondary mb-8">Your liked songs and playlists</p>

      {/* Quick access cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        {/* Liked Songs */}
        <Link href="/library/liked">
          <GlassCard hover className="flex items-center gap-4 p-5">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center flex-shrink-0">
              <HiHeart className="text-white text-2xl" />
            </div>
            <div>
              <p className="font-semibold text-text-primary">Liked Songs</p>
              <p className="text-sm text-text-secondary">Tracks you&apos;ve hearted</p>
            </div>
          </GlassCard>
        </Link>

        {/* All Playlists */}
        <GlassCard className="flex items-center gap-4 p-5 opacity-60">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
            <HiCollection className="text-white text-2xl" />
          </div>
          <div>
            <p className="font-semibold text-text-primary">My Playlists</p>
            <p className="text-sm text-text-secondary">Coming soon</p>
          </div>
        </GlassCard>
      </div>

      {/* Empty state hint */}
      <GlassCard className="text-center py-16">
        <HiMusicNote className="text-5xl text-text-secondary/20 mx-auto mb-4" />
        <p className="text-text-secondary mb-2">Start building your library</p>
        <p className="text-sm text-text-secondary/60 mb-6">
          Like tracks to save them here, or create playlists to organize your music.
        </p>
        <Link href="/search">
          <Button variant="primary">Discover Music</Button>
        </Link>
      </GlassCard>
    </motion.div>
  );
}
