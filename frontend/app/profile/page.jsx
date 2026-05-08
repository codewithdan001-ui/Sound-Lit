/**
 * Profile Page — /profile
 *
 * Shows the authenticated user's profile information.
 * Redirects to login if not authenticated.
 *
 * Built by Daniel Ogue
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import useAuth from '@/hooks/useAuth';
import GlassCard from '@/components/ui/GlassCard';
import Button from '@/components/ui/Button';
import api from '@/lib/api';
import { HiUser, HiMail, HiShieldCheck, HiLogout } from 'react-icons/hi';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading, refetch } = useAuth();
  const queryClient = useQueryClient();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push('/login');
    }
  }, [isLoggedIn, isLoading, router]);

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => {
      queryClient.clear(); // Clear all cached queries
      refetch();
      toast.success('Logged out successfully');
      router.push('/');
    },
    onError: () => toast.error('Logout failed. Please try again.')
  });

  if (isLoading || !user) return null;

  // Role display label
  const roleLabel = {
    user: 'Listener',
    artist: 'Artist',
    admin: 'Admin'
  }[user.role] || user.role;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 md:px-8 py-8 max-w-xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-text-primary mb-8">Profile</h1>

      {/* Avatar + name */}
      <GlassCard className="flex flex-col items-center py-10 mb-6">
        <div className="w-20 h-20 rounded-full btn-gradient flex items-center justify-center text-white text-3xl font-bold mb-4">
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-xl font-bold text-text-primary">{user.name}</h2>
        <span className="mt-2 text-xs font-medium px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30">
          {roleLabel}
        </span>
      </GlassCard>

      {/* Account details */}
      <GlassCard className="mb-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Account Details
        </h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <HiUser className="text-text-secondary text-lg flex-shrink-0" />
            <div>
              <p className="text-xs text-text-secondary">Full Name</p>
              <p className="text-sm text-text-primary font-medium">{user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <HiMail className="text-text-secondary text-lg flex-shrink-0" />
            <div>
              <p className="text-xs text-text-secondary">Email</p>
              <p className="text-sm text-text-primary font-medium">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <HiShieldCheck className="text-text-secondary text-lg flex-shrink-0" />
            <div>
              <p className="text-xs text-text-secondary">Role</p>
              <p className="text-sm text-text-primary font-medium">{roleLabel}</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Logout */}
      <Button
        variant="secondary"
        onClick={() => logoutMutation.mutate()}
        isLoading={logoutMutation.isPending}
        className="w-full border-error/40 text-error hover:bg-error/10"
      >
        <HiLogout size={18} />
        Log Out
      </Button>
    </motion.div>
  );
}
