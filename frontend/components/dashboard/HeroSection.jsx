'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { HiPlay, HiMusicNote, HiUpload, HiSparkles } from 'react-icons/hi';
import { MdWaves } from 'react-icons/md';

function getGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return { text: 'Good morning', emoji: '☀️' };
    if (h >= 12 && h < 17) return { text: 'Good afternoon', emoji: '🌤️' };
    if (h >= 17 && h < 21) return { text: 'Good evening', emoji: '🌆' };
    return { text: 'Up late?', emoji: '🌙' };
}

function getPersonalizedSubtitle(user, trendingCount) {
    if (user?.role === 'artist') return 'Ready to share your next sound with the world?';
    if (user?.role === 'admin') return 'Keep the platform running smoothly.';
    if (trendingCount > 0) return `${trendingCount} tracks are trending right now.`;
    return 'Your soundtrack starts here. Explore what\'s new.';
}

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

// Animated waveform bars
function Waveform({ isActive = true, bars = 28, color = 'rgba(167,139,250,0.5)' }) {
    return (
        <div className="flex items-end gap-[2px]" style={{ height: 32 }}>
            {Array.from({ length: bars }).map((_, i) => {
                const heights = [6, 10, 16, 8, 20, 12, 18, 6, 14, 22, 10, 16, 8, 20, 14, 18, 6, 12, 20, 8, 16, 10, 18, 14, 6, 20, 12, 16];
                const h = heights[i % heights.length];
                const delay = (i * 0.06) % 1;
                return (
                    <div
                        key={i}
                        className="rounded-full flex-shrink-0"
                        style={{
                            width: 2,
                            height: isActive ? h : 3,
                            background: color,
                            transition: 'height 0.3s ease',
                            animation: isActive ? `wave${(i % 5) + 1} ${0.7 + (i % 4) * 0.15}s ease-in-out infinite ${delay}s` : 'none',
                        }}
                    />
                );
            })}
        </div>
    );
}

export default function HeroSection({ user, trendingCount = 0, likedCount = 0, onExplore }) {
    const greeting = getGreeting();
    const subtitle = getPersonalizedSubtitle(user, trendingCount);
    const firstName = user?.name?.split(' ')[0] || 'there';

    return (
        <section className="relative overflow-hidden rounded-3xl min-h-[280px] md:min-h-[320px]">
            {/* ── Atmospheric background ── */}
            <div className="absolute inset-0 rounded-3xl overflow-hidden">
                {/* Deep base */}
                <div className="absolute inset-0" style={{
                    background: 'linear-gradient(135deg, #0d0618 0%, #0a0a1a 40%, #060612 100%)'
                }} />

                {/* Animated orbs */}
                <div className="orb-drift absolute -top-20 -left-20 w-80 h-80 rounded-full opacity-40"
                    style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.35) 0%, transparent 70%)' }} />
                <div className="orb-drift-2 absolute -bottom-16 right-0 w-96 h-96 rounded-full opacity-30"
                    style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.3) 0%, transparent 70%)' }} />
                <div className="orb-drift-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)' }} />

                {/* Mesh grid overlay */}
                <div className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}
                />

                {/* Bottom fade */}
                <div className="absolute bottom-0 left-0 right-0 h-24"
                    style={{ background: 'linear-gradient(to top, #060608, transparent)' }} />
            </div>

            {/* ── Content ── */}
            <div className="relative z-10 p-7 md:p-10 flex flex-col md:flex-row md:items-center gap-8">

                {/* Left — greeting + CTA */}
                <div className="flex-1 min-w-0">
                    {/* Greeting pill */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5"
                        style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)' }}
                    >
                        <span className="text-sm">{greeting.emoji}</span>
                        <span className="text-xs font-medium text-purple-300">{greeting.text}</span>
                    </motion.div>

                    {/* Name */}
                    <motion.h1
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.08 }}
                        className="text-4xl md:text-5xl lg:text-6xl font-black leading-none tracking-tight mb-3"
                    >
                        <span className="text-white">{firstName}</span>
                        <span className="gradient-text">.</span>
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 }}
                        className="text-base text-white/45 mb-6 max-w-sm leading-relaxed"
                    >
                        {subtitle}
                    </motion.p>

                    {/* Waveform */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mb-7"
                    >
                        <Waveform isActive={true} bars={24} />
                    </motion.div>

                    {/* CTAs */}
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.25 }}
                        className="flex items-center gap-3 flex-wrap"
                    >
                        <button
                            onClick={onExplore}
                            className="btn-gradient flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                        >
                            <HiPlay size={16} className="ml-0.5" />
                            Play Something
                        </button>

                        {user?.role === 'artist' ? (
                            <Link href="/upload">
                                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-white transition-colors"
                                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    <HiUpload size={15} />
                                    Upload Track
                                </button>
                            </Link>
                        ) : (
                            <Link href="/search">
                                <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-white transition-colors"
                                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    <HiSparkles size={15} />
                                    Discover
                                </button>
                            </Link>
                        )}
                    </motion.div>
                </div>

                {/* Right — avatar + stats */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="flex-shrink-0 flex flex-col items-center gap-4"
                >
                    {/* Avatar */}
                    <div className="relative">
                        <div className="pulse-ring w-24 h-24 rounded-3xl flex items-center justify-center text-3xl font-black text-white"
                            style={{
                                background: 'linear-gradient(135deg, #7c3aed, #4f46e5, #6d28d9)',
                                boxShadow: '0 0 0 1px rgba(124,58,237,0.4), 0 20px 60px rgba(124,58,237,0.3)'
                            }}
                        >
                            {getInitials(user?.name)}
                        </div>
                        {/* Role badge */}
                        <div className={`absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide
              ${user?.role === 'admin' ? 'bg-red-500 text-white' :
                                user?.role === 'artist' ? 'bg-purple-500 text-white' :
                                    'bg-indigo-500 text-white'}`}
                        >
                            {user?.role}
                        </div>
                    </div>

                    {/* Mini stats */}
                    <div className="flex gap-4 text-center">
                        <div>
                            <p className="text-lg font-bold text-white">{trendingCount}</p>
                            <p className="text-[10px] text-white/35">Trending</p>
                        </div>
                        <div className="w-px bg-white/10" />
                        <div>
                            <p className="text-lg font-bold text-white">{likedCount || '—'}</p>
                            <p className="text-[10px] text-white/35">Liked</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
