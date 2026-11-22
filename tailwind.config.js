/* eslint-disable global-require, jsdoc/valid-types */
const defaultTheme = require('tailwindcss/defaultTheme')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './node_modules/flowbite/**/*.{js,ts}',
    './node_modules/flowbite.{js,ts}',
    './node_modules/flowbite-vue/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
    './app.vue'
  ],
  darkMode: ['class', '[class="dark-mode"]'],
  theme: {
    extend: {
      colors: {
        robocomp: {
          'blue': 'rgb(var(--robocomp-blue) / <alpha-value>)',
          'red': 'rgb(var(--robocomp-red) / <alpha-value>)',
          'black': 'rgb(var(--robocomp-black) / <alpha-value>)',
          'dark-1': 'rgb(var(--robocomp-dark-1) / <alpha-value>)',
          'dark-2': 'rgb(var(--robocomp-dark-2) / <alpha-value>)',
          'dark-3': 'rgb(var(--robocomp-dark-3) / <alpha-value>)',
          'white': 'rgb(var(--robocomp-white) / <alpha-value>)',
          'light-1': 'rgb(var(--robocomp-light-1) / <alpha-value>)',
          'light-2': 'rgb(var(--robocomp-light-2) / <alpha-value>)'
        }
      }
    },
    fontFamily: {
      sans: ['"Oxanium"', 'sans-serif'],
      display: ['"Oxanium"', 'sans-serif'],
      oxanium: ['"Oxanium"', 'sans-serif'],
      orbitron: ['"Orbitron"', 'sans-serif']
    },
    backgroundImage: {
      'gradient-light': 'linear-gradient(180deg, rgba(251, 146, 60, 0.25) 0%, rgba(251, 146, 60, 0.75) 100%)',
      'gradient-dark': 'linear-gradient(180deg, rgba(30, 58, 138, 0.25) 0%, rgba(30, 58, 138, 0.75) 100%)',
      'home-gradient-light': 'linear-gradient(180deg, #FB923C 0%, rgba(251, 146, 60, 0.5) 100%)',
      'home-gradient-dark': 'linear-gradient(180deg, rgba(30, 58, 138, 0.75) 0%, rgba(30, 58, 138, 0.25) 100%)',
      'header-desktop': 'url("https://i.postimg.cc/fLHc2Cfc/header-desktop.jpg")',
      'header-mobile': 'url("https://i.postimg.cc/RFC1LyKC/header-mobile.jpg")'
    },
    screens: {
      xs: '320px',
      phone: '437px',
      ...defaultTheme.screens
    }
  },
  plugins: [require('@tailwindcss/typography'), require('flowbite/plugin')]
}
