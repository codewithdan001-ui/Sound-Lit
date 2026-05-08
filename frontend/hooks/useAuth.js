/**
 * useAuth Hook
 * 
 * Provides the current user's auth state to any component.
 * Fetches /api/auth/me on mount to check if the user is logged in.
 * 
 * Returns:
 *   user       — the current user object (or null if not logged in)
 *   isLoading  — true while checking auth status
 *   isLoggedIn — boolean shorthand
 *   refetch    — manually re-check auth status
 */

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const useAuth = () => {
  const {
    data,
    isLoading,
    refetch
  } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      // api interceptor already returns response.data, so the shape is:
      // { success, message, data: { user }, error }
      const res = await api.get('/auth/me');
      return res?.data?.user || null;
    },
    retry: false,        // Don't retry — a 401 just means not logged in
    staleTime: 1000 * 60 * 5  // Cache for 5 minutes
  });

  return {
    user: data || null,
    isLoading,
    isLoggedIn: !!data,
    refetch
  };
};

export default useAuth;
