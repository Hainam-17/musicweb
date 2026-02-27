/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        spotify: {
          green: '#1db954',
          'green-hover': '#1ed760',
          black: '#121212',
          'dark-gray': '#191414',
          'light-gray': '#282828',
          'text-gray': '#b3b3b3',
          'white': '#ffffff'
        }
      },
      fontFamily: {
        'spotify': ['Circular Std', 'Helvetica Neue', 'Arial', 'sans-serif']
      }
    },
  },
  plugins: [],
}