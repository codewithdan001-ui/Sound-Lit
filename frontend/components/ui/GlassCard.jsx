/**
 * GlassCard Component
 * 
 * Glassmorphism-styled card container.
 * Wraps any content in a frosted-glass visual effect.
 * 
 * Props:
 *   children   — card content
 *   className  — extra Tailwind classes
 *   onClick    — optional click handler (makes card interactive)
 *   hover      — boolean, adds hover scale animation
 */

'use client';

import { motion } from 'framer-motion';

export default function GlassCard({
  children,
  className = '',
  onClick,
  hover = false
}) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={hover ? { scale: 1.02, y: -2 } : {}}
      transition={{ duration: 0.2 }}
      className={`
        glass
        p-4
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
}
