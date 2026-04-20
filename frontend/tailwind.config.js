/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          50: '#f0f0f5',
          100: '#d4d4e0',
          200: '#9999b3',
          300: '#666680',
          400: '#40405a',
          500: '#2a2a3e',
          600: '#1e1e30',
          700: '#171728',
          800: '#111120',
          900: '#0a0a18',
        },
        accent: {
          DEFAULT: '#7c5cfc',
          hover: '#6a4ae8',
          light: '#a78bfa',
        },
        success: '#22c55e',
        warning: '#eab308',
        danger: '#ef4444',
      },
    },
  },
  plugins: [],
}
