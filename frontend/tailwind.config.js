/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './context/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        background: '#080808',
        surface: 'rgba(255,255,255,0.04)',
        primary: '#8b5cf6',
        secondary: '#3b82f6',
        accent: '#ec4899',
        'text-primary': '#f1f5f9',
        'text-secondary': '#94a3b8',
        error: '#ef4444',
        success: '#22c55e',
        warning: '#f59e0b'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      },
      backdropBlur: {
        glass: '20px'
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 4s linear infinite',
        'float': 'float 4s ease-in-out infinite'
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
        'gradient-accent': 'linear-gradient(135deg, #8b5cf6, #ec4899)'
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem'
      }
    }
  },
  plugins: []
};
