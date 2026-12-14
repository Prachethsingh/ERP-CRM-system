/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f6f0e0',
        'paper-deep': '#efe3c6',
        card: '#fffdf4',
        ink: '#2b2620',
        'ink-soft': '#5c554b',
        'ink-faint': '#968c7c',
        line: '#ddd2b8',
        sage: { DEFAULT: '#67784f', dark: '#4c5c39', soft: '#dde3cb' },
        terra: { DEFAULT: '#bc5a32', dark: '#9a4523', soft: '#f3d9c8' },
        mustard: { DEFAULT: '#d9a441', dark: '#8a6414', soft: '#f6e3b4' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Public Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'hard-sm': '3px 3px 0 #2b2620',
        hard: '4px 4px 0 #2b2620',
        'hard-lg': '7px 7px 0 #2b2620',
        'hard-sage': '4px 4px 0 #67784f',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(4deg)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
      animation: {
        rise: 'rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'pop-in': 'pop-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        floaty: 'floaty 9s ease-in-out infinite',
        'spin-slow': 'spin-slow 16s linear infinite',
        bob: 'bob 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
