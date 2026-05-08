'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { HiHome, HiSearch, HiCollection, HiViewGrid, HiUser } from 'react-icons/hi';
import useAuth from '@/hooks/useAuth';

export default function BottomNav() {
  const pathname = usePathname();
  const { isLoggedIn, user } = useAuth();

  const navItems = [
    { href: '/', label: 'Home', icon: HiHome },
    { href: '/search', label: 'Search', icon: HiSearch },
    { href: '/playlists', label: 'Library', icon: HiCollection, auth: true },
    isLoggedIn && user?.role === 'artist'
      ? { href: '/dashboard', label: 'Studio', icon: HiViewGrid }
      : { href: isLoggedIn ? '/profile' : '/login', label: isLoggedIn ? 'Profile' : 'Login', icon: HiUser }
  ].filter(Boolean);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.07]"
      style={{ background: 'rgba(8,8,8,0.95)', backdropFilter: 'blur(20px)' }}
    >
      <div className="flex items-center justify-around px-2 py-2 pb-safe">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link key={href} href={href}>
              <motion.div
                whileTap={{ scale: 0.88 }}
                className={`
                  flex flex-col items-center gap-1 px-5 py-2 rounded-2xl
                  min-w-[52px] transition-all duration-200 relative
                  ${isActive ? 'text-purple-400' : 'text-white/35'}
                `}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeBottom"
                    className="absolute inset-0 rounded-2xl bg-purple-500/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <Icon size={21} className="relative z-10" />
                <span className="text-[10px] font-medium relative z-10">{label}</span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
