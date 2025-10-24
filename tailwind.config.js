/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
  extend: {
    colors: {
      brand: {
        light: "#EAF3FF",
        DEFAULT: "#3B82F6", // main blue
        dark: "#1E40AF",
      },
    },
  },
},

  plugins: [],
}
