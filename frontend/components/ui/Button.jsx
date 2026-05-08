/**
 * Button Component
 * 
 * Reusable button with 3 variants: primary (gradient), secondary (outline), ghost (text only)
 * Supports loading state (shows spinner + disables click) and disabled state.
 * 
 * Props:
 *   children   — button label
 *   variant    — 'primary' | 'secondary' | 'ghost'
 *   isLoading  — boolean, shows spinner when true
 *   disabled   — boolean
 *   onClick    — click handler
 *   type       — 'button' | 'submit' | 'reset'
 *   className  — extra Tailwind classes
 */

'use client';

import { motion } from 'framer-motion';

export default function Button({
  children,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
  ...props
}) {
  // Style map for each variant
  const variants = {
    primary: 'btn-gradient text-white font-semibold',
    secondary: 'border border-purple-500 text-purple-400 hover:bg-purple-500/10 transition-colors',
    ghost: 'text-text-secondary hover:text-text-primary transition-colors'
  };

  const isDisabled = disabled || isLoading;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileHover={!isDisabled ? { scale: 1.02 } : {}}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      className={`
        inline-flex items-center justify-center gap-2
        px-6 py-3 rounded-xl
        min-h-[44px] min-w-[44px]
        text-sm font-medium
        transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {/* Spinner shown when loading */}
      {isLoading && (
        <svg
          className="animate-spin h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {children}
    </motion.button>
  );
}
