'use client';

import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePlayer } from '@/context/PlayerContext';
import TrackCard from '@/components/track/TrackCard';
import { TrackCardSkeleton } from '@/components/ui/Skeleton';
import { tracksApi } from '@/lib/api';
import useAuth from '@/hooks/useAuth';
import { HiHeart, HiMusicNote } from 'react-icons/hi';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

export default function LikedPage() {
  const { isLoggedIn } = useAuth();
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const { data, isLoading } = useQuery({
    queryKey: ['likedTracks'],
    queryFn: () => tracksApi.getLiked(),
    enabled: isLoggedIn
  });

  const tracks = data?.data?.tracks || [];

  const handlePlay = async (track) => {
    playTrack(track, tracks);
    try { await tracksApi.recordPlay(track._id); } catch { }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/50 mb-4">Sign in to see your liked songs</p>
          <Link href="/login">
            <button className="btn-gradient px-6 py-2.5 rounded-xl text-sm font-semibold text-white">Sign In</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="show" variants={stagger}
      className="min-h-screen px-4 md:px-7 py-8 pb-32"
    >
      {/* Header */}
      <motion.div variants={fadeUp} className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)' }}
          >
            <HiHeart className="text-white text-xl" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Liked Songs</h1>
            <p className="text-sm text-white/35">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </motion.div>

      {/* Track list */}
      <motion.div variants={fadeUp}>
        {isLoading ? (
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <div className="p-2 space-y-1">
              {Array.from({ length: 6 }).map((_, i) => <TrackCardSkeleton key={i} />)}
            </div>
          </div>
        ) : tracks.length > 0 ? (
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <div className="p-2">
              {tracks.map((track, i) => (
                <TrackCard
                  key={track._id}
                  track={track}
                  index={i}
                  onPlay={handlePlay}
                  isPlaying={currentTrack?._id === track._id && isPlaying}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.2)' }}
            >
              <HiHeart className="text-pink-400 text-2xl" />
            </div>
            <p className="text-white/50 font-medium mb-1">No liked songs yet</p>
            <p className="text-white/25 text-sm mb-6">Tap the heart on any track to save it here</p>
            <Link href="/search">
              <button className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
                Discover music →
              </button>
            </Link>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
