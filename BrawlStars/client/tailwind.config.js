/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brawl: {
          yellow: '#FFC83D',
          blue:   '#1E88E5',
          dark:   '#141B2D',
          panel:  '#1F2937',
          gold:   '#FFB800',
        },
      },
      fontFamily: {
        brawl: ['"Lilita One"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};