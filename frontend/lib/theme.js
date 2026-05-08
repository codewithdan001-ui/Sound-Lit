/**
 * Soundlit Design Token System
 * 
 * Single source of truth for all visual tokens.
 * Referenced by tailwind.config.js and used directly in components.
 * 
 * Built by Daniel Ogue
 */

export const colors = {
  background: '#0a0a0a',
  surface: 'rgba(255,255,255,0.05)',
  primary: '#8b5cf6',
  secondary: '#3b82f6',
  accent: '#ec4899',
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  error: '#ef4444',
  success: '#22c55e',
  warning: '#f59e0b'
};

export const gradients = {
  primary: 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
  accent: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
  dark: 'linear-gradient(180deg, #0a0a0a, #111111)'
};

// Glassmorphism card style — reuse this object in inline styles
export const glass = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '16px'
};
