/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cisco: {
          blue: '#049fd9',
          navy: '#0d274c',
          dark: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          cyan: '#06b6d4',
          accent: '#3b82f6',
        }
      },
      fontFamily: {
        mono: ['Fira Code', 'Courier New', 'monospace'],
      }
    },
  },
  plugins: [],
}