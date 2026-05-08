'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayerProvider } from '@/context/PlayerContext';

export default function Providers({ children }) {
  const [queryClient] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 1000 * 60 * 5,
          retry: false,
          refetchOnWindowFocus: false
        }
      }
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <PlayerProvider>
        {children}
      </PlayerProvider>
    </QueryClientProvider>
  );
}
