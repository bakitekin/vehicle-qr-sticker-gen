/** @type {import('tailwindcss').Config} */
export default {
  content: ['./pages/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './App.tsx'],
  theme: {
    extend: {
      colors: {
        ink: '#16191F',
        muted: '#535B68',
        line: '#D3D8DF',
        glass: '#C9D8DC',
        plate: { DEFAULT: '#0B3FA8', dark: '#082F80' },
        alert: '#B3261E',
      },
      fontFamily: {
        sans: ['"Overpass Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
