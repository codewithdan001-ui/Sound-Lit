'use client';

/**
 * PlayerContext — Global music player state
 *
 * Provides playTrack, togglePlay, seekTo, setVolume, and current track info
 * to the entire app via React Context.
 */

import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
    const [currentTrack, setCurrentTrack] = useState(null);
    const [queue, setQueue] = useState([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolumeState] = useState(0.8);
    const [accentColor, setAccentColor] = useState(null);
    const audioRef = useRef(null);

    // Extract dominant color from album art using canvas
    const extractColor = useCallback((imageUrl) => {
        if (!imageUrl || typeof window === 'undefined') return;
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = 50; canvas.height = 50;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, 50, 50);
                const data = ctx.getImageData(0, 0, 50, 50).data;
                let r = 0, g = 0, b = 0, count = 0;
                for (let i = 0; i < data.length; i += 16) {
                    // Skip very dark or very light pixels
                    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    if (brightness > 20 && brightness < 230) {
                        r += data[i]; g += data[i + 1]; b += data[i + 2]; count++;
                    }
                }
                if (count > 0) {
                    r = Math.round(r / count);
                    g = Math.round(g / count);
                    b = Math.round(b / count);
                    setAccentColor(`${r}, ${g}, ${b}`);
                }
            } catch { setAccentColor(null); }
        };
        img.onerror = () => setAccentColor(null);
        img.src = imageUrl;
    }, []);

    // Play a track
    const playTrack = useCallback((track, newQueue = []) => {
        if (!track?.audioUrl) return;

        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = '';
        }

        const audio = new Audio(track.audioUrl);
        audio.volume = volume;
        audioRef.current = audio;

        audio.ontimeupdate = () => {
            if (audio.duration) {
                setProgress((audio.currentTime / audio.duration) * 100);
            }
        };
        audio.onloadedmetadata = () => setDuration(audio.duration);
        audio.onended = () => {
            setIsPlaying(false);
            setProgress(0);
            // Auto-play next in queue
            const idx = newQueue.findIndex(t => t._id === track._id);
            if (idx !== -1 && idx < newQueue.length - 1) {
                playTrack(newQueue[idx + 1], newQueue);
            }
        };

        audio.play().catch(() => { });
        setCurrentTrack(track);
        setIsPlaying(true);
        setProgress(0);
        if (newQueue.length) setQueue(newQueue);
        // Extract color from cover art
        if (track.coverUrl) extractColor(track.coverUrl);
        else setAccentColor(null);
    }, [volume]);

    // Toggle play / pause
    const togglePlay = useCallback(() => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play().catch(() => { });
            setIsPlaying(true);
        }
    }, [isPlaying]);

    // Seek to percentage (0–100)
    const seekTo = useCallback((pct) => {
        if (!audioRef.current || !audioRef.current.duration) return;
        audioRef.current.currentTime = (pct / 100) * audioRef.current.duration;
        setProgress(pct);
    }, []);

    // Volume (0–1)
    const setVolume = useCallback((val) => {
        setVolumeState(val);
        if (audioRef.current) audioRef.current.volume = val;
    }, []);

    // Skip to next / previous in queue
    const skipNext = useCallback(() => {
        if (!currentTrack || !queue.length) return;
        const idx = queue.findIndex(t => t._id === currentTrack._id);
        if (idx !== -1 && idx < queue.length - 1) playTrack(queue[idx + 1], queue);
    }, [currentTrack, queue, playTrack]);

    const skipPrev = useCallback(() => {
        if (!currentTrack || !queue.length) return;
        const idx = queue.findIndex(t => t._id === currentTrack._id);
        if (idx > 0) playTrack(queue[idx - 1], queue);
        else if (audioRef.current) { audioRef.current.currentTime = 0; setProgress(0); }
    }, [currentTrack, queue, playTrack]);

    // Cleanup
    useEffect(() => {
        return () => { if (audioRef.current) audioRef.current.pause(); };
    }, []);

    return (
        <PlayerContext.Provider value={{
            currentTrack, isPlaying, progress, duration, volume, queue, accentColor,
            playTrack, togglePlay, seekTo, setVolume, skipNext, skipPrev
        }}>
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const ctx = useContext(PlayerContext);
    if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
    return ctx;
}
