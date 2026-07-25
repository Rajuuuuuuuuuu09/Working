/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0a0b0d',
          900: '#121317',
          850: '#181a1f',
          800: '#1f2128',
          700: '#2a2d36',
          600: '#3a3e4a',
          400: '#8b8f9c',
          200: '#d4d6dc',
        },
        ember: {
          300: '#ffb37a',
          400: '#ff8a3d',
          500: '#f5701a',
          600: '#d95a0d',
        },
        steel: {
          400: '#7a93a8',
          500: '#5a7a8f',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
      },
    },
  },
  plugins: [],
};
