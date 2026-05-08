/**
 * Search Page — /search
 *
 * Searches approved tracks by title or genre.
 * Debounced — waits 400ms after user stops typing before fetching.
 *
 * Built by Daniel Ogue
 */

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { HiSearch } from 'react-icons/hi';
import { tracksApi } from '@/lib/api';
import TrackCard from '@/components/track/TrackCard';
import { TrackCardSkeleton } from '@/components/ui/Skeleton';
import Input from '@/components/ui/Input';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [playingId, setPlayingId] = useState(null);

  // Debounce: wait 400ms after user stops typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);
    return () => clearTimeout(timer); // Clear timer if user types again
  }, [query]);

  // Fetch search results when debounced query changes
  const { data, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => tracksApi.getAll({ search: debouncedQuery, limit: 20 }),
    enabled: debouncedQuery.length > 0 // Only search if there's a query
  });

  const tracks = data?.data?.tracks || [];

  const handlePlay = async (track) => {
    setPlayingId(track._id);
    try { await tracksApi.recordPlay(track._id); } catch {}
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 md:px-8 py-8"
    >
      <h1 className="text-3xl font-bold text-text-primary mb-6">Search</h1>

      {/* Search input */}
      <div className="max-w-xl mb-8">
        <Input
          type="text"
          placeholder="Search tracks, artists, genres..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          icon={HiSearch}
        />
      </div>

      {/* Results */}
      {debouncedQuery ? (
        <div>
          {!isLoading && (
            <p className="text-text-secondary mb-4 text-sm">
              {tracks.length > 0
                ? `${tracks.length} result${tracks.length !== 1 ? 's' : ''} for "${debouncedQuery}"`
                : `No results for "${debouncedQuery}"`
              }
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {isLoading
              ? [...Array(6)].map((_, i) => <TrackCardSkeleton key={i} />)
              : tracks.map(track => (
                  <TrackCard
                    key={track._id}
                    track={track}
                    onPlay={handlePlay}
                    isPlaying={playingId === track._id}
                  />
                ))
            }
          </div>
        </div>
      ) : (
        <div className="text-center py-20 text-text-secondary">
          <HiSearch className="text-5xl mx-auto mb-4 opacity-20" />
          <p className="text-lg font-medium text-text-primary mb-1">Find your music</p>
          <p className="text-sm">Search by track title, artist, or genre</p>
        </div>
      )}
    </motion.div>
  );
}
