/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-blue': '#07529B',
        'primary-blue': '#0B67B2',
        'light-blue': '#EAF4FC',
        'accent-red': '#E3262E',
        'dark-text': '#17324D',
        medical: {
          50: '#EAF4FC',
          100: '#d5ebf9',
          200: '#b1daf4',
          300: '#7bc1ee',
          400: '#3da4e5',
          500: '#0B67B2',
          600: '#07529B',
          700: '#06427d',
          800: '#063968',
          900: '#082f56',
          950: '#17324D'
        },
        institute: {
          blue: '#07529B',
          'blue-dark': '#063968',
          'blue-light': '#0B67B2',
          'blue-accent': '#EAF4FC'
        },
        accent: {
          red: '#E3262E',
          'red-dark': '#be1218',
          'red-light': '#f84c53'
        }
      },
      fontFamily: {
        sans: ['Cairo', 'Tajawal', 'sans-serif'],
        cairo: ['Cairo', 'sans-serif'],
        tajawal: ['Tajawal', 'sans-serif']
      }
    },
  },
  plugins: [],
}

