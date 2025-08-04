/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // No need to define colors here as they're defined in @theme in index.css
      // Tailwind CSS will automatically generate utility classes based on theme variables
    },
  },
  plugins: [],
}