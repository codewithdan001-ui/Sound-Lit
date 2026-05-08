'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  HiHome, HiSearch, HiMusicNote, HiUpload,
  HiViewGrid, HiLogout, HiLogin, HiUserAdd,
  HiShieldCheck, HiCollection, HiHeart
} from 'react-icons/hi';
import useAuth from '@/hooks/useAuth';
import { usePlayer } from '@/context/PlayerContext';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Image from 'next/image';

const NAV = [
  {
    group: 'Discover',
    items: [
      { href: '/', label: 'Home', icon: HiHome, always: true },
      { href: '/search', label: 'Search', icon: HiSearch, always: true },
    ]
  },
  {
    group: 'Your Library',
    items: [
      { href: '/playlists', label: 'Playlists', icon: HiCollection, auth: true },
      { href: '/library/liked', label: 'Liked Songs', icon: HiHeart, auth: true },
    ]
  },
  {
    group: 'Artist',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: HiViewGrid, roles: ['artist'] },
      { href: '/upload', label: 'Upload Track', icon: HiUpload, roles: ['artist'] },
    ]
  },
  {
    group: 'Admin',
    items: [
      { href: '/admin', label: 'Admin Panel', icon: HiShieldCheck, roles: ['admin'] },
    ]
  }
];

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

function MiniPlayer({ currentTrack, isPlaying }) {
  if (!currentTrack) return null;
  return (
    <div className="mx-3 mb-3 p-3 rounded-2xl flex items-center gap-2.5"
      style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
    >
      <div className="relative w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-white/10">
        {currentTrack.coverUrl
          ? <Image src={currentTrack.coverUrl} alt={currentTrack.title} fill className="object-cover" sizes="36px" />
          : <div className="w-full h-full" style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }} />
        }
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-white truncate">{currentTrack.title}</p>
        <div className="flex items-center gap-1 mt-0.5">
          {isPlaying && (
            <div className="flex items-end gap-[1.5px]" style={{ height: 10 }}>
              {[1, 2, 3].map(i => (
                <div key={i} className={`eq-bar eq-bar-${i} w-[2px] rounded-full bg-purple-400`}
                  style={{ height: '100%' }} />
              ))}
            </div>
          )}
          <p className="text-[10px] text-white/35 truncate">{currentTrack.artist?.name}</p>
        </div>
      </div>
    </div>
  );
}

export default function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoggedIn, refetch } = useAuth();
  const { currentTrack, isPlaying } = usePlayer();

  const logoutMutation = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => { refetch(); router.push('/'); toast.success('See you next time 👋'); }
  });

  const visible = (item) => {
    if (item.always) return true;
    if (item.roles) return isLoggedIn && item.roles.includes(user?.role);
    if (item.auth) return isLoggedIn;
    return true;
  };

  return (
    <aside className="glass-sidebar hidden md:flex flex-col fixed left-0 top-0 h-full w-[220px] z-40">

      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', boxShadow: '0 4px 16px rgba(124,58,237,0.4)' }}
          >
            <HiMusicNote className="text-white text-sm" />
          </div>
          <span className="text-lg font-black gradient-text tracking-tight">Soundlit</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 overflow-y-auto space-y-5 pb-2">
        {NAV.map(({ group, items }) => {
          const shown = items.filter(visible);
          if (!shown.length) return null;
          return (
            <div key={group}>
              <p className="section-label px-3 mb-1.5">{group}</p>
              <div className="space-y-0.5">
                {shown.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link key={href} href={href}>
                      <div className={`
                        relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium
                        transition-all duration-200 group cursor-pointer
                        ${active ? 'text-white' : 'text-white/40 hover:text-white/75 hover:bg-white/[0.04]'}
                      `}>
                        {active && (
                          <motion.div
                            layoutId="sidebarActive"
                            className="absolute inset-0 rounded-xl"
                            style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.18), rgba(79,70,229,0.08))', border: '1px solid rgba(124,58,237,0.2)' }}
                            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                          />
                        )}
                        <Icon size={16} className={`relative z-10 flex-shrink-0 ${active ? 'text-purple-400' : ''}`} />
                        <span className="relative z-10">{label}</span>
                        {active && <div className="ml-auto relative z-10 w-1 h-1 rounded-full bg-purple-400" />}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Mini player */}
      <MiniPlayer currentTrack={currentTrack} isPlaying={isPlaying} />

      {/* Profile */}
      <div className="px-2 pb-4 border-t border-white/[0.05] pt-3">
        {isLoggedIn ? (
          <div>
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-1"
              style={{ background: 'rgba(255,255,255,0.03)' }}
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{
                  background: user?.role === 'admin' ? 'linear-gradient(135deg,#ef4444,#f97316)' :
                    user?.role === 'artist' ? 'linear-gradient(135deg,#7c3aed,#ec4899)' :
                      'linear-gradient(135deg,#3b82f6,#06b6d4)'
                }}
              >
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-white truncate leading-tight">{user?.name}</p>
                <p className="text-[10px] text-white/35 capitalize">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/30 hover:text-red-400 hover:bg-red-500/[0.08] transition-all duration-200"
            >
              <HiLogout size={13} />
              Sign out
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            <Link href="/login">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] text-white/40 hover:text-white hover:bg-white/[0.04] transition-all duration-200 cursor-pointer">
                <HiLogin size={15} /> Sign in
              </div>
            </Link>
            <Link href="/signup">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-purple-400 hover:bg-purple-500/[0.08] transition-all duration-200 cursor-pointer">
                <HiUserAdd size={15} /> Create account
              </div>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
