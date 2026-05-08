'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { HiPlay, HiPause, HiHeart, HiMusicNote } from 'react-icons/hi';
import useLike from '@/hooks/useLike';
import useAuth from '@/hooks/useAuth';

export default function FeaturedTrackCard({ track, onPlay, isPlaying = false, rank }) {
    const [hovered, setHovered] = useState(false);
    const { isLoggedIn } = useAuth();
    const { liked, toggle } = useLike(track, isLoggedIn);

    return (
        <motion.div
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            whileHover={{ y: -6 }}
            transition={{ duration: 0.22, ease: [0.34, 1.56, 0.64, 1] }}
            className="relative flex-shrink-0 w-44 md:w-48 cursor-pointer group"
            onClick={() => onPlay && onPlay(track)}
        >
            {/* Cover art */}
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden mb-3"
                style={{
                    boxShadow: isPlaying
                        ? '0 16px 48px rgba(124,58,237,0.5), 0 0 0 2px rgba(124,58,237,0.4)'
                        : '0 12px 40px rgba(0,0,0,0.6)'
                }}
            >
                {track.coverUrl ? (
                    <Image
                        src={track.coverUrl}
                        alt={track.title}
                        fill
                        className={`object-cover transition-transform duration-700 ${hovered ? 'scale-110' : 'scale-100'}`}
                        sizes="192px"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5, #6d28d9)' }}
                    >
                        <HiMusicNote className="text-white/60 text-4xl" />
                    </div>
                )}

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                {/* Rank badge */}
                {rank && (
                    <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white"
                        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
                    >
                        {rank}
                    </div>
                )}

                {/* Like button */}
                <motion.button
                    whileTap={{ scale: 0.8 }}
                    onClick={(e) => { e.stopPropagation(); toggle(e); }}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                    style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
                >
                    <HiHeart size={13} className={liked ? 'text-pink-400' : 'text-white/50'} />
                </motion.button>

                {/* Play button overlay */}
                <AnimatePresence>
                    {(hovered || isPlaying) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.18 }}
                            className="absolute inset-0 flex items-center justify-center"
                        >
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => { e.stopPropagation(); onPlay && onPlay(track); }}
                                className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-2xl"
                                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
                            >
                                {isPlaying
                                    ? <HiPause size={20} />
                                    : <HiPlay size={20} className="ml-0.5" />
                                }
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Equalizer when playing */}
                {isPlaying && (
                    <div className="absolute bottom-2.5 left-2.5 flex items-end gap-[2px]" style={{ height: 16 }}>
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className={`eq-bar eq-bar-${i} w-[3px] rounded-full bg-purple-400`}
                                style={{ height: '100%' }} />
                        ))}
                    </div>
                )}
            </div>

            {/* Track info */}
            <div className="px-0.5">
                <p className={`text-sm font-semibold truncate leading-tight ${isPlaying ? 'text-purple-300' : 'text-white'}`}>
                    {track.title}
                </p>
                <p className="text-xs text-white/40 truncate mt-0.5">
                    {track.artist?.name || 'Unknown Artist'}
                </p>
                <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] text-white/25 bg-white/[0.06] px-2 py-0.5 rounded-full">
                        {track.genre}
                    </span>
                    <span className="text-[10px] text-white/25">
                        {(track.plays || 0) > 999
                            ? `${((track.plays || 0) / 1000).toFixed(1)}k`
                            : track.plays || 0}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}
