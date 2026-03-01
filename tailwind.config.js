/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography';

export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,html}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        surface: "light-dark(#f8fafc, #1e293b)",
      }
    },
  },
  plugins: [
    typography,
  ],
}