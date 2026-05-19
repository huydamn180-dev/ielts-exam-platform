/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#1a3c6e',
          mid: '#2563b0',
          light: '#3b82f6',
        },
      },
    },
  },
  plugins: [],
};
