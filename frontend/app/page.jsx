'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import useAuth from '@/hooks/useAuth';
import { usePlayer } from '@/context/PlayerContext';
import Button from '@/components/ui/Button';
import TrackCard from '@/components/track/TrackCard';
import FeaturedTrackCard from '@/components/track/FeaturedTrackCard';
import HeroSection from '@/components/dashboard/HeroSection';
import SectionHeader from '@/components/dashboard/SectionHeader';
import { TrackCardSkeleton } from '@/components/ui/Skeleton';
import { tracksApi } from '@/lib/api';
import {
  HiSparkles, HiHeart, HiCollection, HiMusicNote,
  HiUpload, HiPlay, HiClock, HiTrendingUp
} from 'react-icons/hi';
import { MdExplore, MdWhatshot } from 'react-icons/md';
import { usersApi } from '@/lib/api';

// ── Animation presets ─────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } }
};

// ── Quick access card ─────────────────────────────────────────────────────────
function QuickCard({ icon: Icon, label, count, href, from, to }) {
  return (
    <Link href={href}>
      <motion.div
        whileHover={{ y: -5, scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative overflow-hidden rounded-2xl p-4 cursor-pointer group"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {/* Glow blob */}
        <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl bg-gradient-to-br ${from} ${to}`} />

        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 bg-gradient-to-br ${from} ${to}`}
          style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}
        >
          <Icon className="text-white text-lg" />
        </div>
        <p className="text-sm font-semibold text-white leading-tight">{label}</p>
        {count != null && (
          <p className="text-xs text-white/30 mt-0.5">{count}</p>
        )}
      </motion.div>
    </Link>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, value, label, from, to }) {
  return (
    <motion.div variants={fadeUp} className="relative overflow-hidden rounded-2xl p-4"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className={`absolute top-0 right-0 w-20 h-20 rounded-full opacity-10 blur-2xl bg-gradient-to-br ${from} ${to}`} />
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 bg-gradient-to-br ${from} ${to}`}>
        <Icon className="text-white text-sm" />
      </div>
      <p className="text-2xl font-black text-white leading-none">{value}</p>
      <p className="text-xs text-white/35 mt-1">{label}</p>
    </motion.div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ message, sub, cta, ctaHref }) {
  return (
    <div className="col-span-full flex flex-col items-center py-14 text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 float"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.1))', border: '1px solid rgba(124,58,237,0.2)' }}
      >
        <HiMusicNote className="text-purple-400 text-xl" />
      </div>
      <p className="text-sm font-medium text-white/50">{message}</p>
      {sub && <p className="text-xs text-white/25 mt-1 mb-4">{sub}</p>}
      {cta && (
        <Link href={ctaHref}>
          <button className="text-xs text-purple-400 hover:text-purple-300 transition-colors mt-2 flex items-center gap-1">
            {cta} <span>→</span>
          </button>
        </Link>
      )}
    </div>
  );
}

// ── Skeleton row ──────────────────────────────────────────────────────────────
function SkeletonRow({ count = 6 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <TrackCardSkeleton key={i} />
      ))}
    </>
  );
}

// ── Featured skeleton ─────────────────────────────────────────────────────────
function FeaturedSkeleton({ count = 5 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex-shrink-0 w-44 md:w-48">
          <div className="skeleton w-full aspect-square rounded-2xl mb-3" />
          <div className="skeleton h-3 w-3/4 mb-2" />
          <div className="skeleton h-2.5 w-1/2" />
        </div>
      ))}
    </>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { user, isLoggedIn } = useAuth();
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ['trending'],
    queryFn: () => tracksApi.getTrending(10)
  });
  const { data: newData, isLoading: newLoading } = useQuery({
    queryKey: ['newReleases'],
    queryFn: () => tracksApi.getAll({ limit: 8, page: 1 })
  });

  const { data: recentData } = useQuery({
    queryKey: ['recentlyPlayed'],
    queryFn: () => usersApi.getRecentlyPlayed(6),
    enabled: isLoggedIn
  });
  const { data: likedData } = useQuery({
    queryKey: ['likedTracks'],
    queryFn: () => tracksApi.getLiked(),
    enabled: isLoggedIn
  });

  const trendingTracks = trendingData?.data?.tracks || [];
  const newTracks = newData?.data?.tracks || [];
  const recentTracks = recentData?.data?.tracks || [];
  const likedTracks = likedData?.data?.tracks || [];

  const handlePlay = async (track, queue = []) => {
    playTrack(track, queue.length ? queue : [track]);
    try { await tracksApi.recordPlay(track._id); } catch { }
  };

  // ── Guest landing ─────────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <motion.div initial="hidden" animate="show" variants={stagger} className="min-h-screen">

        {/* Hero */}
        <section className="relative flex flex-col items-center justify-center min-h-[90vh] px-6 text-center overflow-hidden">
          {/* Orbs */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="orb-drift absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full opacity-30"
              style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 65%)' }} />
            <div className="orb-drift-2 absolute top-1/3 left-1/4 w-96 h-96 rounded-full opacity-20"
              style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.2) 0%, transparent 65%)' }} />
            <div className="orb-drift-3 absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-15"
              style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 65%)' }} />
            {/* Grid */}
            <div className="absolute inset-0 opacity-[0.025]"
              style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                backgroundSize: '60px 60px'
              }}
            />
          </div>

          <motion.div variants={fadeUp} className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-10"
              style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}
            >
              <HiSparkles className="text-purple-400 text-xs" />
              <span className="text-xs font-medium text-purple-300">The future of music streaming</span>
            </div>

            <h1 className="text-7xl md:text-9xl font-black leading-none tracking-tighter mb-6">
              <span className="gradient-text">Sound</span>
              <span className="text-white">lit</span>
            </h1>

            <p className="text-xl md:text-2xl text-white/40 mb-12 leading-relaxed max-w-xl mx-auto">
              Discover, stream, and share music you love.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/signup">
                <button className="btn-gradient px-8 py-3.5 rounded-xl text-base font-semibold text-white">
                  Start Listening Free
                </button>
              </Link>
              <Link href="/login">
                <button className="px-8 py-3.5 rounded-xl text-base font-medium text-white/60 hover:text-white transition-colors"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Sign In
                </button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Trending preview */}
        <section className="px-5 md:px-8 pb-24">
          <motion.div variants={fadeUp}>
            <SectionHeader icon={MdWhatshot} title="Trending Now" subtitle="Most played this week" href="/search"
              iconGradient="bg-gradient-to-br from-orange-500 to-red-500" />
          </motion.div>
          <div className="scroll-x flex gap-4 pb-2">
            {trendingLoading
              ? <FeaturedSkeleton count={5} />
              : trendingTracks.slice(0, 8).map((track, i) => (
                <FeaturedTrackCard key={track._id} track={track} rank={i + 1}
                  onPlay={(t) => handlePlay(t, trendingTracks)}
                  isPlaying={currentTrack?._id === track._id && isPlaying}
                />
              ))
            }
          </div>
        </section>
      </motion.div>
    );
  }

  // ── Authenticated dashboard ───────────────────────────────────────────────
  return (
    <motion.div initial="hidden" animate="show" variants={stagger}
      className="min-h-screen px-4 md:px-7 py-6 space-y-8 pb-32"
    >

      {/* ── 1. Cinematic Hero ─────────────────────────────────────────────── */}
      <motion.div variants={fadeUp}>
        <HeroSection
          user={user}
          trendingCount={trendingTracks.length}
          likedCount={likedTracks.length}
          onExplore={() => {
            const first = recentTracks[0] || trendingTracks[0];
            if (first) handlePlay(first, recentTracks.length ? recentTracks : trendingTracks);
          }}
        />
      </motion.div>

      {/* ── 2. Quick Access ───────────────────────────────────────────────── */}
      <motion.section variants={fadeUp}>
        <p className="section-label mb-3">Quick Access</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <QuickCard icon={HiHeart} label="Liked Songs" href="/library/liked" from="from-pink-500" to="to-rose-600" />
          <QuickCard icon={HiCollection} label="Playlists" href="/playlists" from="from-violet-500" to="to-purple-700" />
          <QuickCard icon={HiClock} label="Recent" href="/search" from="from-blue-500" to="to-indigo-600" />
          {user?.role === 'artist'
            ? <QuickCard icon={HiUpload} label="Upload Track" href="/upload" from="from-emerald-500" to="to-teal-600" />
            : <QuickCard icon={MdExplore} label="Explore" href="/search" from="from-amber-500" to="to-orange-600" />
          }
        </div>
      </motion.section>

      {/* ── 3. Trending — horizontal carousel ────────────────────────────── */}
      <motion.section variants={fadeUp}>
        <SectionHeader
          icon={MdWhatshot}
          title="Trending Right Now"
          subtitle="Most played this week"
          href="/search"
          iconGradient="bg-gradient-to-br from-orange-500 to-red-500"
        />
        <div className="scroll-x flex gap-4 pb-2 -mx-1 px-1">
          {trendingLoading
            ? <FeaturedSkeleton count={5} />
            : trendingTracks.length > 0
              ? trendingTracks.slice(0, 8).map((track, i) => (
                <FeaturedTrackCard key={track._id} track={track} rank={i + 1}
                  onPlay={(t) => handlePlay(t, trendingTracks)}
                  isPlaying={currentTrack?._id === track._id && isPlaying}
                />
              ))
              : (
                <div className="flex items-center justify-center w-full py-12 text-white/30 text-sm">
                  No trending tracks yet
                </div>
              )
          }
        </div>
      </motion.section>

      {/* ── 4. Continue Listening ─────────────────────────────────────────── */}
      <motion.section variants={fadeUp}>
        <SectionHeader
          icon={HiPlay}
          title="Continue Listening"
          subtitle="Pick up where you left off"
          iconGradient="bg-gradient-to-br from-blue-500 to-indigo-600"
        />
        {recentTracks.length > 0 ? (
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <div className="p-2">
              {recentTracks.map((track, i) => (
                <TrackCard
                  key={track._id}
                  track={track}
                  index={i}
                  onPlay={(t) => handlePlay(t, recentTracks)}
                  isPlaying={currentTrack?._id === track._id && isPlaying}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-2xl p-8 text-center"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full blur-3xl opacity-30"
                style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.4) 0%, transparent 70%)' }} />
            </div>
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 float"
                style={{ background: 'rgba(79,70,229,0.15)', border: '1px solid rgba(79,70,229,0.25)' }}
              >
                <HiPlay className="text-indigo-400 text-xl ml-0.5" />
              </div>
              <p className="text-sm font-semibold text-white/50">Your music journey starts here</p>
              <p className="text-xs text-white/25 mt-1 mb-5">Play a track and it'll appear here</p>
              <Link href="/search">
                <button className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors px-4 py-2 rounded-xl"
                  style={{ background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(79,70,229,0.2)' }}
                >
                  Discover Music →
                </button>
              </Link>
            </div>
          </div>
        )}
      </motion.section>

      {/* ── 5. New Releases — list ────────────────────────────────────────── */}
      <motion.section variants={fadeUp}>
        <SectionHeader
          icon={HiSparkles}
          title="New Releases"
          subtitle="Fresh uploads just for you"
          href="/search"
          iconGradient="bg-gradient-to-br from-purple-500 to-pink-500"
        />
        <div className="rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
        >
          {newLoading
            ? (
              <div className="p-3 space-y-1">
                {Array.from({ length: 5 }).map((_, i) => <TrackCardSkeleton key={i} />)}
              </div>
            )
            : newTracks.length > 0
              ? (
                <div className="p-2">
                  {newTracks.map((track, i) => (
                    <TrackCard
                      key={track._id}
                      track={track}
                      index={i}
                      onPlay={(t) => handlePlay(t, newTracks)}
                      isPlaying={currentTrack?._id === track._id && isPlaying}
                    />
                  ))}
                </div>
              )
              : (
                <div className="p-4">
                  <EmptyState
                    message="No new releases yet"
                    sub="Be the first to upload a track"
                    cta={user?.role === 'artist' ? 'Upload now' : undefined}
                    ctaHref="/upload"
                  />
                </div>
              )
          }
        </div>
      </motion.section>

      {/* ── 6. Personalized — Based on your taste ────────────────────────── */}
      <motion.section variants={fadeUp}>
        <SectionHeader
          icon={HiTrendingUp}
          title="Based On Your Taste"
          subtitle="Curated picks just for you"
          iconGradient="bg-gradient-to-br from-violet-500 to-indigo-600"
        />
        {/* Mood tiles */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { label: 'Afrobeats Vibes', sub: 'High energy', from: 'from-yellow-500', to: 'to-orange-600', emoji: '🔥' },
            { label: 'Late Night Mix', sub: 'Chill & smooth', from: 'from-indigo-500', to: 'to-purple-700', emoji: '🌙' },
            { label: 'Focus Mode', sub: 'Deep work', from: 'from-cyan-500', to: 'to-blue-600', emoji: '🎯' },
            { label: 'Feel Good', sub: 'Uplifting', from: 'from-pink-500', to: 'to-rose-600', emoji: '✨' },
            { label: 'New Discoveries', sub: 'Fresh finds', from: 'from-emerald-500', to: 'to-teal-600', emoji: '🎵' },
            { label: 'Top Charts', sub: 'Most played', from: 'from-red-500', to: 'to-orange-500', emoji: '📈' },
          ].map(({ label, sub, from, to, emoji }) => (
            <Link href="/search" key={label}>
              <motion.div
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className="relative overflow-hidden rounded-2xl p-4 cursor-pointer group"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 bg-gradient-to-br ${from} ${to}`}
                  style={{ opacity: 0 }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.08'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '0'}
                />
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{emoji}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{label}</p>
                    <p className="text-xs text-white/35">{sub}</p>
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* ── 7. Activity Insights ─────────────────────────────────────────── */}
      <motion.section variants={fadeUp}>
        <p className="section-label mb-3">Your Activity</p>
        <motion.div variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={HiPlay} value={recentTracks.length || '—'} label="Recently played" from="from-purple-500" to="to-violet-600" />
          <StatCard icon={HiHeart} value={likedTracks.length || '—'} label="Liked tracks" from="from-pink-500" to="to-rose-600" />
          <StatCard icon={HiCollection} value="—" label="Playlists" from="from-blue-500" to="to-cyan-600" />
          <StatCard
            icon={HiMusicNote}
            value="—"
            label={user?.role === 'artist' ? 'Your uploads' : 'Minutes listened'}
            from="from-emerald-500"
            to="to-teal-600"
          />
        </motion.div>
      </motion.section>

      {/* ── 8. Artist CTA (artist only) ───────────────────────────────────── */}
      {user?.role === 'artist' && (
        <motion.section variants={fadeUp} className="pb-4">
          <div className="relative overflow-hidden rounded-3xl p-7 md:p-10"
            style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.08))', border: '1px solid rgba(124,58,237,0.2)' }}
          >
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
              <div className="orb-drift absolute -top-10 -right-10 w-64 h-64 rounded-full opacity-20"
                style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.5) 0%, transparent 70%)' }} />
            </div>
            <div className="relative flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1">
                <p className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-2">Artist Studio</p>
                <h3 className="text-2xl font-black text-white mb-2">Ready to drop your next track?</h3>
                <p className="text-sm text-white/45">Upload your music, reach listeners, and grow your audience on Soundlit.</p>
              </div>
              <div className="flex gap-3 flex-shrink-0">
                <Link href="/upload">
                  <button className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center gap-2">
                    <HiUpload size={15} /> Upload Track
                  </button>
                </Link>
                <Link href="/dashboard">
                  <button className="px-6 py-3 rounded-xl text-sm font-medium text-white/60 hover:text-white transition-colors"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    Dashboard
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </motion.section>
      )}

    </motion.div>
  );
}
