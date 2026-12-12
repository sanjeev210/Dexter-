/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep Navy primary palette
        navy: {
          50: '#eef2f7',
          100: '#dce4ed',
          200: '#b9c9db',
          300: '#96aec9',
          400: '#7393b7',
          500: '#5078a5',
          600: '#3d5e8a',
          700: '#30496f',
          800: '#263855',
          900: '#1f2d44',
          950: '#141d2d',
        },
        // Warm Amber accent
        amber: {
          50: '#fff8ed',
          100: '#ffefd2',
          200: '#ffdfa5',
          300: '#ffcf78',
          400: '#ffbf4b',
          500: '#ffae1e',  // main accent
          600: '#e68f00',
          700: '#b86f00',
          800: '#8a5300',
          900: '#5c3800',
        },
        // Hindi accent palette (kept for existing components)
        hindi: {
          50: '#fff3e0',
          100: '#ffe0b2',
          200: '#ffcc80',
          300: '#ffb74d',
          400: '#ffa726',
          500: '#ff9800',
          600: '#fb8c00',
          700: '#f57c00',
          800: '#ef6c00',
          900: '#e65100',
        },
        // Level colors (A0-C1) - harmonized with navy/amber
        level: {
          A0: '#94a3b8', // slate
          A1: '#3b82f6', // blue
          A2: '#22c55e', // green
          B1: '#facc15', // yellow
          B2: '#f97316', // orange
          C1: '#ef4444', // red
        },
        // Semantic colors using navy/amber
        primary: {
          50: '#eef2f7',
          100: '#dce4ed',
          200: '#b9c9db',
          300: '#96aec9',
          400: '#7393b7',
          500: '#5078a5',
          600: '#3d5e8a',
          700: '#30496f',
          800: '#263855',
          900: '#1f2d44',
          950: '#141d2d',
        },
        accent: {
          50: '#fff8ed',
          100: '#ffefd2',
          200: '#ffdfa5',
          300: '#ffcf78',
          400: '#ffbf4b',
          500: '#ffae1e',
          600: '#e68f00',
          700: '#b86f00',
          800: '#8a5300',
          900: '#5c3800',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'Noto Sans Devanagari', 'sans-serif'],
        devanagari: ['Noto Sans Devanagari', 'sans-serif'],
        display: ['system-ui', 'sans-serif'], // for large bold words
      },
      borderRadius: {
        'card': '20px',
        'card-lg': '24px',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.1), 0 4px 12px rgba(0,0,0,0.06)',
        'card-press': '0 1px 3px rgba(0,0,0,0.08)',
        'hero': '0 12px 40px rgba(20,29,45,0.15), 0 4px 16px rgba(20,29,45,0.08)',
      },
      minWidth: {
        'phone': '360px',
      },
      minHeight: {
        'touch': '44px',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flip-in': 'flipIn 0.4s ease-out',
        'flip-out': 'flipOut 0.4s ease-in',
        'tap': 'tap 0.1s ease-out',
        'ring-progress': 'ringProgress 1s ease-out forwards',
      },
      keyframes: {
        flipIn: {
          '0%': { transform: 'rotateY(90deg)', opacity: '0' },
          '100%': { transform: 'rotateY(0deg)', opacity: '1' },
        },
        flipOut: {
          '0%': { transform: 'rotateY(0deg)', opacity: '1' },
          '100%': { transform: 'rotateY(-90deg)', opacity: '0' },
        },
        tap: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(0.97)' },
          '100%': { transform: 'scale(1)' },
        },
        ringProgress: {
          '0%': { strokeDashoffset: '283' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      transitionDuration: {
        'fast': '100ms',
        'normal': '200ms',
        'slow': '300ms',
      },
    },
  },
  plugins: [],
}