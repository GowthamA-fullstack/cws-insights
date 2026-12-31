/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f7f2',
          100: '#d9ece0',
          200: '#b6d9c3',
          300: '#85bf9e',
          400: '#539e76',
          500: '#318058',
          600: '#216544',
          700: '#1b5037',
          800: '#17402d',
          900: '#133526',
          950: '#0a1e15',
        },
        earth: {
          50: '#faf8f4',
          100: '#f3eee4',
          200: '#e6dcc8',
          300: '#d4c3a3',
          400: '#bfa47a',
          500: '#aa895a',
          600: '#927048',
          700: '#76573b',
          800: '#624834',
          900: '#513c2d',
          950: '#2c1f16',
        },
        amberwarm: {
          50: '#fff8ec',
          100: '#feefd0',
          200: '#fcdaa0',
          300: '#f9be65',
          400: '#f59e2d',
          500: '#e58311',
          600: '#c9620a',
          700: '#a2460c',
          800: '#833711',
          900: '#6c2f11',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(19, 53, 38, 0.08), 0 1px 4px -1px rgba(19, 53, 38, 0.04)',
        'soft-lg': '0 10px 30px -6px rgba(19, 53, 38, 0.12), 0 4px 10px -4px rgba(19, 53, 38, 0.06)',
      },
    },
  },
  plugins: [],
};
