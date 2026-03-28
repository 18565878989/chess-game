/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wood: {
          dark: '#2C2416',
          primary: '#8B4513',
          light: '#DEB887',
          accent: '#F5DEB3',
          sienna: '#A0522D',
        },
        chess: {
          light: '#F5DEB3',
          dark: '#A0522D',
          highlight: 'rgba(255, 215, 0, 0.5)',
          selected: 'rgba(255, 215, 0, 0.7)',
          valid: 'rgba(0, 180, 0, 0.4)',
          lastMove: 'rgba(255, 255, 0, 0.3)',
          check: 'rgba(255, 0, 0, 0.5)',
        }
      },
      fontFamily: {
        chess: ['Georgia', 'serif'],
      },
      boxShadow: {
        'piece': '0 2px 4px rgba(0, 0, 0, 0.3)',
        'board': '0 4px 20px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
