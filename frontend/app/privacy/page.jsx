/**
 * Privacy Policy Page — /privacy
 * Placeholder page for legal compliance.
 */

'use client';

import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';

export default function PrivacyPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen px-4 md:px-8 py-12 max-w-3xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-text-primary mb-2">Privacy Policy</h1>
      <p className="text-text-secondary mb-8">Last updated: 2024</p>
      <GlassCard className="p-8">
        <p className="text-text-secondary leading-relaxed">
          Soundlit collects only the data necessary to provide the service: your name, email, and uploaded content.
          We do not sell your data. This is a placeholder — full policy will be added before launch.
        </p>
      </GlassCard>
    </motion.div>
  );
}
