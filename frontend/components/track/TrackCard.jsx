'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { HiPlay, HiPause, HiHeart, HiMusicNote } from 'react-icons/hi';
import useLike from '@/hooks/useLike';
import useAuth from '@/hooks/useAuth';

export default function TrackCard({ track, onPlay, isPlaying = false, index }) {
  const [hovered, setHovered] = useState(false);
  const { isLoggedIn } = useAuth();
  const { liked, toggle } = useLike(track, isLoggedIn);

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ x: 3 }}
      transition={{ duration: 0.16 }}
      className={`
        relative flex items-center gap-3.5 px-3.5 py-3 rounded-2xl cursor-pointer group
        transition-all duration-250
        ${isPlaying
          ? 'border border-purple-500/25'
          : 'border border-transparent hover:border-white/[0.07]'
        }
      `}
      style={{
        background: isPlaying
          ? 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(79,70,229,0.06))'
          : hovered ? 'rgba(255,255,255,0.04)' : 'transparent'
      }}
      onClick={() => onPlay && onPlay(track)}
    >
      {/* Track number / equalizer */}
      <div className="w-5 flex-shrink-0 flex items-center justify-center">
        {isPlaying ? (
          <div className="flex items-end gap-[2px]" style={{ height: 14 }}>
            {[1, 2, 3].map(i => (
              <div key={i} className={`eq-bar eq-bar-${i} w-[2.5px] rounded-full bg-purple-400`}
                style={{ height: '100%' }} />
            ))}
          </div>
        ) : (
          <>
            <span className="text-xs text-white/20 group-hover:hidden font-medium">
              {index != null ? index + 1 : ''}
            </span>
            <HiPlay size={13} className="text-white/60 hidden group-hover:block ml-0.5" />
          </>
        )}
      </div>

      {/* Cover art */}
      <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-white/[0.06]">
        {track.coverUrl ? (
          <Image
            src={track.coverUrl}
            alt={track.title}
            fill
            className={`object-cover transition-transform duration-500 ${hovered ? 'scale-110' : 'scale-100'}`}
            sizes="44px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            <HiMusicNote className="text-white/60 text-sm" />
          </div>
        )}
      </div>

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate leading-tight ${isPlaying ? 'text-purple-300' : 'text-white/90'}`}>
          {track.title}
        </p>
        <p className="text-xs text-white/35 truncate mt-0.5">
          {track.artist?.name || 'Unknown Artist'}
          {track.genre && <span className="text-white/20"> · {track.genre}</span>}
        </p>
      </div>

      {/* Play count */}
      <span className="hidden md:block text-[11px] text-white/20 flex-shrink-0 tabular-nums">
        {(track.plays || 0) > 999
          ? `${((track.plays || 0) / 1000).toFixed(1)}k`
          : track.plays || 0}
      </span>

      {/* Like button */}
      <motion.button
        whileTap={{ scale: 0.75 }}
        onClick={toggle}
        className={`flex-shrink-0 p-1.5 rounded-full transition-all duration-200
          ${liked ? 'text-pink-400' : 'text-white/15 opacity-0 group-hover:opacity-100 hover:text-white/50'}`}
      >
        <HiHeart size={14} />
      </motion.button>

      {/* Play button */}
      <AnimatePresence>
        {(hovered && !isPlaying) && (
          <motion.button
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.15 }}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => { e.stopPropagation(); onPlay && onPlay(track); }}
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            <HiPlay size={13} className="ml-0.5" />
          </motion.button>
        )}
        {isPlaying && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => { e.stopPropagation(); onPlay && onPlay(track); }}
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            <HiPause size={13} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
