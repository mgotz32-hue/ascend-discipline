/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#000000",
        card: "#111114",
        card2: "#0a0a0c",
        border: "#1f1f23",
        violet: "#8B5CF6",
        violetLight: "#A78BFA",
        green: "#34D399",
        blue: "#60A5FA",
        amber: "#FBBF24",
        muted: "#6B7280",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}

