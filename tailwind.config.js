/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0F0F0F",
        surface: "#1A1A1A",
        border: "#2A2A2A",
        accent: "#6C63FF",
        "text-primary": "#F0F0F0",
        "text-muted": "#888888",
      },
    },
  },
  plugins: [],
};
