import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#111111',
        surface: '#1C1C1C',
        ivory: '#F5F1E8',
        muted: '#A7A29A',
        accent: '#FF5A1F',
        borderSubtle: '#303030',
      },
      fontFamily: {
        display: ['"Syne"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        spotlight: '0 0 80px -20px rgba(255, 90, 31, 0.25)',
        card: '0 16px 40px -16px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
} satisfies Config;
