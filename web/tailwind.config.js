/** @type {import('tailwindcss').Config} */
export default {
  content: {
    relative: true,
    files: [
      './index.html',
      './public-storefront/**/*.{js,jsx}',
      './customer-portal/**/*.{js,jsx}',
      './web-admin/**/*.{js,jsx}',
      './shared-ui/**/*.{js,jsx}',
    ],
  },
  theme: {
    extend: {
      colors: {
        ink: '#182b28',
        saffron: '#c27b3a',
        paper: '#f8f6f1',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
};
