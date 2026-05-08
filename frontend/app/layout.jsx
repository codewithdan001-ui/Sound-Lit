/**
 * Root Layout
 * 
 * Wraps every page in the app.
 * Sets up:
 * - React Query provider (for data fetching)
 * - Toast notifications
 * - Global CSS
 * - Player context (sticky bottom player)
 * 
 * This file is required by Next.js App Router.
 */

import './globals.css';
import { Toaster } from 'react-hot-toast';
import SidebarNav from '@/components/layout/SidebarNav';
import BottomNav from '@/components/layout/BottomNav';
import PlayerBar from '@/components/player/PlayerBar';
import Providers from './providers';

export const metadata = {
  title: 'Soundlit — Stream Music',
  description: 'Discover and stream music on Soundlit. Built by Daniel Ogue.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="flex min-h-screen">
            <SidebarNav />
            {/* pb-36 on mobile (player + bottom nav), pb-24 on desktop (player only) */}
            <main className="flex-1 md:ml-[220px] pb-36 md:pb-24">
              {children}
            </main>
          </div>

          <PlayerBar />
          <BottomNav />

          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(15,15,15,0.95)',
                backdropFilter: 'blur(20px)',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '14px',
                fontSize: '13px'
              }
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
