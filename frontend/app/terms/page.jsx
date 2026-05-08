/**
 * Terms of Service Page — /terms
 * Placeholder page for legal compliance.
 */

'use client';

import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';

export default function TermsPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen px-4 md:px-8 py-12 max-w-3xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-text-primary mb-2">Terms of Service</h1>
      <p className="text-text-secondary mb-8">Last updated: 2024</p>
      <GlassCard className="p-8">
        <p className="text-text-secondary leading-relaxed">
          These Terms of Service govern your use of Soundlit. By using Soundlit, you agree to these terms.
          This is a placeholder — full terms will be added before launch.
        </p>
        <p className="text-text-secondary leading-relaxed mt-4">
          <strong className="text-text-primary">Ownership:</strong> Artists confirm they own or have rights to all content they upload.
          Soundlit reserves the right to remove content that violates these terms.
        </p>
      </GlassCard>
    </motion.div>
  );
}
