'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { usePlayer } from '@/context/PlayerContext';
import { HiPlay, HiPause, HiVolumeUp, HiVolumeOff, HiHeart, HiMusicNote } from 'react-icons/hi';
import { MdSkipNext, MdSkipPrevious, MdShuffle, MdRepeat } from 'react-icons/md';

function fmt(s) {
  if (!s || isNaN(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

function Waveform({ isPlaying }) {
  const bars = [14, 20, 10, 18, 8, 22, 12, 16, 6, 20, 14, 18];
  return (
    <div className="flex items-end gap-[2px]" style={{ height: 20 }}>
      {bars.map((h, i) => (
        <div key={i} className="rounded-full flex-shrink-0"
          style={{
            width: 2,
            height: isPlaying ? h : 3,
            background: 'rgba(167,139,250,0.6)',
            transition: 'height 0.3s ease',
            animation: isPlaying ? `wave${(i % 5) + 1} ${0.6 + (i % 4) * 0.18}s ease-in-out infinite ${(i * 0.07) % 0.8}s` : 'none',
          }}
        />
      ))}
    </div>
  );
}

export default function PlayerBar() {
  const { currentTrack, isPlaying, progress, duration, volume, accentColor, togglePlay, seekTo, setVolume, skipNext, skipPrev } = usePlayer();
  const [liked, setLiked] = useState(false);
  const [muted, setMuted] = useState(false);
  const savedVol = useRef(0.8);
  const progressRef = useRef(null);

  if (!currentTrack) return null;

  const elapsed = (progress / 100) * (duration || 0);

  const handleProgressClick = (e) => {
    const rect = progressRef.current?.getBoundingClientRect();
    if (!rect) return;
    seekTo(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
  };

  const handleMute = () => {
    if (muted) { setVolume(savedVol.current); setMuted(false); }
    else { savedVol.current = volume; setVolume(0); setMuted(true); }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="player"
        initial={{ y: 120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 120, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="fixed bottom-14 md:bottom-0 left-0 right-0 z-50"
      >
        <div className="glass-dark border-t border-white/[0.07]"
          style={{ boxShadow: '0 -8px 40px rgba(0,0,0,0.6), 0 -1px 0 rgba(255,255,255,0.04)' }}
        >
          {/* ── Progress track ── */}
          <div
            ref={progressRef}
            className="w-full h-[3px] cursor-pointer group relative"
            style={{ background: 'rgba(255,255,255,0.07)' }}
            onClick={handleProgressClick}
          >
            <div
              className="h-full relative transition-all duration-100"
              style={{
                width: `${progress}%`,
                background: accentColor
                  ? `linear-gradient(90deg, rgb(${accentColor}), rgba(${accentColor},0.7))`
                  : 'linear-gradient(90deg, #7c3aed, #818cf8, #67e8f9)'
              }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ boxShadow: '0 0 8px rgba(124,58,237,0.8)' }}
              />
            </div>
          </div>

          <div className="flex items-center px-4 py-2.5 md:px-6 md:py-3 gap-4">

            {/* ── Track info ── */}
            <div className="flex items-center gap-3 w-[28%] min-w-0">
              <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden flex-shrink-0 bg-white/[0.06]">
                {currentTrack.coverUrl
                  ? <Image src={currentTrack.coverUrl} alt={currentTrack.title} fill className="object-cover" sizes="48px" />
                  : <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                    <HiMusicNote className="text-white/60 text-sm" />
                  </div>
                }
                {/* Glow ring when playing */}
                {isPlaying && (
                  <div className="absolute inset-0 rounded-xl"
                    style={{ boxShadow: 'inset 0 0 0 1.5px rgba(124,58,237,0.5)' }} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-white truncate leading-tight">{currentTrack.title}</p>
                <p className="text-[11px] text-white/40 truncate mt-0.5">{currentTrack.artist?.name || 'Unknown'}</p>
              </div>
              <motion.button
                whileTap={{ scale: 0.8 }}
                onClick={() => setLiked(!liked)}
                className={`hidden md:flex flex-shrink-0 p-1.5 transition-colors ${liked ? 'text-pink-400' : 'text-white/20 hover:text-white/50'}`}
              >
                <HiHeart size={15} />
              </motion.button>
            </div>

            {/* ── Controls ── */}
            <div className="flex-1 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-3 md:gap-5">
                <button className="hidden md:block text-white/20 hover:text-white/50 transition-colors">
                  <MdShuffle size={18} />
                </button>
                <motion.button whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.88 }}
                  onClick={skipPrev} className="text-white/40 hover:text-white transition-colors">
                  <MdSkipPrevious size={24} />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }}
                  onClick={togglePlay}
                  className="w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center text-white"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                    boxShadow: '0 4px 20px rgba(124,58,237,0.5)'
                  }}
                >
                  {isPlaying ? <HiPause size={18} /> : <HiPlay size={18} className="ml-0.5" />}
                </motion.button>

                <motion.button whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.88 }}
                  onClick={skipNext} className="text-white/40 hover:text-white transition-colors">
                  <MdSkipNext size={24} />
                </motion.button>
                <button className="hidden md:block text-white/20 hover:text-white/50 transition-colors">
                  <MdRepeat size={18} />
                </button>
              </div>

              {/* Time + waveform — desktop */}
              <div className="hidden md:flex items-center gap-3 w-full max-w-sm">
                <span className="text-[10px] text-white/25 tabular-nums w-8 text-right">{fmt(elapsed)}</span>
                <div className="flex-1 relative cursor-pointer" onClick={handleProgressClick}>
                  <div className="h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <div className="h-full rounded-full" style={{
                      width: `${progress}%`,
                      background: 'linear-gradient(90deg, #7c3aed, #818cf8)'
                    }} />
                  </div>
                </div>
                <span className="text-[10px] text-white/25 tabular-nums w-8">{fmt(duration)}</span>
              </div>
            </div>

            {/* ── Volume + waveform ── */}
            <div className="hidden md:flex items-center gap-3 w-[28%] justify-end">
              {/* Live waveform */}
              <Waveform isPlaying={isPlaying} />

              <button onClick={handleMute} className="text-white/30 hover:text-white transition-colors flex-shrink-0">
                {muted || volume === 0 ? <HiVolumeOff size={16} /> : <HiVolumeUp size={16} />}
              </button>
              <div className="relative w-20">
                <div className="h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <div className="h-full rounded-full" style={{
                    width: `${(muted ? 0 : volume) * 100}%`,
                    background: 'linear-gradient(90deg, #7c3aed, #818cf8)'
                  }} />
                </div>
                <input
                  type="range" min="0" max="1" step="0.02"
                  value={muted ? 0 : volume}
                  onChange={(e) => { setVolume(parseFloat(e.target.value)); setMuted(false); }}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
