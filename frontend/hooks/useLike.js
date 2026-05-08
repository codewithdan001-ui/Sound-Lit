/**
 * useLike — optimistic like/unlike toggle for a track
 *
 * Usage:
 *   const { liked, likes, toggle, isLoading } = useLike(track, isLoggedIn)
 */

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tracksApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function useLike(track, isLoggedIn) {
    // Optimistic local state — starts from server value
    const [liked, setLiked] = useState(false);
    const [likes, setLikes] = useState(track?.likes || 0);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: () => tracksApi.toggleLike(track._id),
        onMutate: () => {
            // Optimistic update
            const newLiked = !liked;
            setLiked(newLiked);
            setLikes(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));
        },
        onSuccess: (res) => {
            // Sync with server truth
            setLiked(res.data.liked);
            setLikes(res.data.likes);
            // Invalidate liked tracks cache
            queryClient.invalidateQueries({ queryKey: ['likedTracks'] });
        },
        onError: () => {
            // Revert on error
            setLiked(l => !l);
            setLikes(track?.likes || 0);
            toast.error('Could not update like. Try again.');
        }
    });

    const toggle = (e) => {
        if (e) e.stopPropagation();
        if (!isLoggedIn) {
            toast('Sign in to like tracks', { icon: '🎵' });
            return;
        }
        mutation.mutate();
    };

    return { liked, likes, toggle, isLoading: mutation.isPending };
}
