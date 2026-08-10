/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#12141C',
          soft: '#1B1E29',
          muted: '#5B6170',
        },
        paper: {
          DEFAULT: '#FAF8F4',
          dim: '#F1ECE2',
          line: '#E4DFD3',
        },
        signal: {
          light: '#FBEAD0',
          DEFAULT: '#E8A33D',
          dark: '#B87A21',
        },
        match: {
          light: '#DCF3EC',
          DEFAULT: '#1F9C82',
          dark: '#14705D',
        },
        gap: {
          light: '#FBE2DC',
          DEFAULT: '#DE5A3F',
          dark: '#B0402A',
        },
        partial: {
          light: '#FBF0CF',
          DEFAULT: '#C99A2E',
          dark: '#94711D',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18,20,28,0.04), 0 8px 24px -12px rgba(18,20,28,0.18)',
        'card-lg': '0 2px 4px rgba(18,20,28,0.05), 0 20px 40px -20px rgba(18,20,28,0.28)',
      },
      backgroundImage: {
        grid: 'linear-gradient(to right, rgba(18,20,28,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,20,28,0.06) 1px, transparent 1px)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-4%)' },
          '50%': { transform: 'translateY(104%)' },
          '100%': { transform: 'translateY(-4%)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        scan: 'scan 3.2s cubic-bezier(0.65,0,0.35,1) infinite',
        rise: 'rise 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
