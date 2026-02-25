/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          900: '#121218',
          800: '#1a1a24',
          700: '#24243a',
          600: '#2e2e48',
          500: '#3d3d5c',
        },
        silver: {
          100: '#e0e0e6',
          200: '#c0c0cc',
          300: '#a0a0b0',
          400: '#7a7a8e',
          500: '#5a5a6e',
        },
        accent: {
          300: '#60a5fa',
          400: '#3b82f6',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          900: '#1e3a5f',
        },
      },
    },
  },
  plugins: [],
}
