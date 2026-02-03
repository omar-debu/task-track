module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        'eco-bg': {
          DEFAULT: '#D6EAE1',
          dark: '#1A2B22',
        },
        'eco-leaf': {
          DEFAULT: '#1B5E20',
          dark: '#4CAF50',
        },
        'eco-earth': {
          DEFAULT: '#BF360C',
          dark: '#8D5524',
        },
        'eco-sun': {
          DEFAULT: '#F57F17',
          dark: '#FFD54F',
        },
        'eco-surface': {
          DEFAULT: '#ECEFF1',
          dark: '#22332B',
        },
        'eco-muted': {
          DEFAULT: '#4E6544',
          dark: '#A5BFA7',
        },
        'eco-shadow': {
          DEFAULT: 'rgba(0,0,0,0.2)',
          dark: 'rgba(44, 62, 80, 0.4)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
  darkMode: 'class',
} 