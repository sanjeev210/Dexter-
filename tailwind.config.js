/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f0f8',
          100: '#d1e1f1',
          200: '#a3c3e3',
          300: '#75a5d5',
          400: '#4787c7',
          500: '#1e3a5f',
          600: '#182e4a',
          700: '#13253b',
          800: '#0d1b2c',
          900: '#07101d',
        },
        hindi: {
          50: '#fff3e0',
          100: '#ffe0b2',
          500: '#e67e22',
          600: '#d35400',
          700: '#bf4700',
        },
        success: {
          50: '#e8f8f0',
          100: '#d1f1e1',
          200: '#a3e3c3',
          300: '#75d5a5',
          400: '#47c787',
          500: '#27ae60',
          600: '#219653',
          700: '#1e8647',
          800: '#1a6b3a',
          900: '#165630',
        },
        warning: {
          50: '#fef9e7',
          100: '#fdf2d1',
          200: '#fae5a3',
          300: '#f8d875',
          400: '#f6cb47',
          500: '#f39c12',
          600: '#e67e22',
          700: '#d46e1e',
          800: '#b85c1a',
          900: '#964a15',
        },
        error: {
          50: '#fdf2f2',
          100: '#fae5e5',
          200: '#f5cbcb',
          300: '#f0b1b1',
          400: '#eb9797',
          500: '#e74c3c',
          600: '#c0392b',
          700: '#a93326',
          800: '#8e2c21',
          900: '#76261c',
        }
      },
      fontFamily: {
        sans: ['system-ui', 'Noto Sans Devanagari', 'sans-serif'],
        devanagari: ['Noto Sans Devanagari', 'sans-serif'],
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
      },
    },
  },
  plugins: [],
}