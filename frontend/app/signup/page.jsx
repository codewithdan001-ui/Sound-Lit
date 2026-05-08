/**
 * Signup Page — /signup
 * 
 * Allows new visitors to create a Soundlit account.
 * 
 * Features:
 * - Name, email, password, role selection
 * - Client-side validation
 * - Loading state on submit
 * - Error messages from API
 * - Redirects to home on success
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { HiUser, HiMail, HiLockClosed, HiMusicNote } from 'react-icons/hi';
import api from '@/lib/api';
import useAuth from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import GlassCard from '@/components/ui/GlassCard';

export default function SignupPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, refetch } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user' // Default role is listener
  });
  const [errors, setErrors] = useState({});

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      router.push('/');
    }
  }, [isLoggedIn, authLoading, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Client-side validation
  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Signup mutation — calls POST /api/auth/signup
  const signupMutation = useMutation({
    mutationFn: (data) => api.post('/auth/signup', data),
    onSuccess: () => {
      refetch();
      toast.success('Account created! Welcome to Soundlit 🎵');
      router.push('/');
    },
    onError: (error) => {
      setErrors({ api: error.message });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    signupMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl btn-gradient mb-4">
            <HiMusicNote className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-text-primary">Join Soundlit</h1>
          <p className="text-text-secondary mt-1">Create your free account</p>
        </div>

        <GlassCard className="p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* API error */}
            {errors.api && (
              <div className="bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-sm text-error">
                {errors.api}
              </div>
            )}

            <Input
              label="Full Name"
              type="text"
              name="name"
              placeholder="Daniel Ogue"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              icon={HiUser}
              required
            />

            <Input
              label="Email"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              icon={HiMail}
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              placeholder="At least 8 characters"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              icon={HiLockClosed}
              required
            />

            {/* Role selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">
                I want to <span className="text-error">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* Listener option */}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'user' }))}
                  className={`
                    p-4 rounded-xl border text-sm font-medium transition-all duration-200
                    ${formData.role === 'user'
                      ? 'border-primary bg-primary/20 text-primary'
                      : 'border-white/10 text-text-secondary hover:border-white/20'
                    }
                  `}
                >
                  🎧 Listen to Music
                </button>
                {/* Artist option */}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'artist' }))}
                  className={`
                    p-4 rounded-xl border text-sm font-medium transition-all duration-200
                    ${formData.role === 'artist'
                      ? 'border-primary bg-primary/20 text-primary'
                      : 'border-white/10 text-text-secondary hover:border-white/20'
                    }
                  `}
                >
                  🎤 Upload Music
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={signupMutation.isPending}
              className="w-full mt-2"
            >
              Create Account
            </Button>

            {/* Terms note */}
            <p className="text-xs text-text-secondary/60 text-center">
              By signing up you agree to our{' '}
              <Link href="/terms" className="text-primary hover:underline">Terms</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
            </p>
          </form>

          <p className="text-center text-sm text-text-secondary mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
