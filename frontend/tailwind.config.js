/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF8F2',
        green: { 1: '#EAF3E4', 2: '#A9C9A0', 3: '#5C8A5A', 4: '#3E6B3D' },
        brown: { 1: '#F4EEE6', 2: '#C9A97E', 3: '#8C6D4F', 4: '#5C4033' },
        ink: '#3A2E27',
        inkSoft: '#6B5E52',
        warn: '#A6543A',
        warnBg: '#F6E7E1',
        ok: '#3E6B3D',
        okBg: '#E7F0E2'
      },
      fontFamily: {
        serif: ['Georgia', 'Times New Roman', 'serif'],
        sans: ['Segoe UI', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
