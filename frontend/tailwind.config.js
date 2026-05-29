/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        earth: {
          beige: '#FDFBF7',
          linen: '#F7F4EF',
          sand: '#EDE8E0',
        },
        brand: {
          sage: '#87A987',
          moss: '#4A5D4E',
          emerald: '#0F5132',
        },
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
      transitionDuration: {
        700: '700ms',
      },
    },
  },
  plugins: [],
};
