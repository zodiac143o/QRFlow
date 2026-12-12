/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        brand: ['Orbitron', 'Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#EFF3FF',
          100: '#E3E9FF',
          200: '#C9D4FF',
          300: '#A9B9FF',
          400: '#92A7FF',
          500: '#829BFF',
          600: '#6C86F0',
          700: '#5870D6',
          800: '#475CB0',
          900: '#3A4B8C',
        },
        secondary: {
          300: '#C2E7FA',
          400: '#A5D8F5',
          500: '#8FCCEF',
          600: '#6FB9E4',
        },
        accent: {
          300: '#A9EAFB',
          400: '#73D9F5',
          500: '#4CC4E8',
          600: '#2FA8CD',
        },
        surface: {
          light: '#EDF5FC',
          lighter: '#F5F9FF',
          dark: '#0B1624',
        },
        ice: '#DCEEFF',
        crystal: '#F8FCFF',
        glacier: '#A5D8F5',
        silver: {
          100: '#F1F6FB',
          200: '#E2EBF4',
          300: '#C5D3E2',
          400: '#9FB2C6',
          500: '#7E94AC',
        },
        ink: {
          50: '#F5F9FF',
          100: '#EDF4FB',
          200: '#DCE7F2',
          300: '#C5D3E2',
          400: '#8CA3B8',
          500: '#506579',
          600: '#3E5468',
          700: '#2C4155',
          800: '#1D3245',
          900: '#172B3D',
          950: '#0D1B29',
        },
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'scan-line': {
          '0%, 100%': { top: '8%' },
          '50%': { top: '88%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '50%': { transform: 'translateY(-16px) translateX(6px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.25', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        flow: {
          '0%': { strokeDashoffset: '120' },
          '100%': { strokeDashoffset: '0' },
        },
        'sheen': {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '100%': { transform: 'translateX(220%) skewX(-18deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        shimmer: 'shimmer 1.6s linear infinite',
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
        'scan-line': 'scan-line 2.8s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        twinkle: 'twinkle 4s ease-in-out infinite',
        flow: 'flow 4s linear infinite',
        sheen: 'sheen 2.8s ease-in-out infinite',
      },
      boxShadow: {
        card: '0 12px 40px rgba(102, 153, 204, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.9)',
        'card-hover': '0 18px 55px rgba(102, 153, 204, 0.20), inset 0 1px 2px rgba(255, 255, 255, 0.95)',
        glass: '0 12px 40px rgba(102, 153, 204, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -1px 2px rgba(170, 205, 235, 0.15)',
        'glass-hover': '0 18px 55px rgba(102, 153, 204, 0.20), inset 0 1px 2px rgba(255, 255, 255, 0.95), inset 0 -1px 2px rgba(170, 205, 235, 0.18)',
        'cyan-glow': '0 8px 30px rgba(115, 217, 245, 0.45)',
      },
    },
  },
  plugins: [],
};
