import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      colors: {
        ink: {
          950: "#0b1020",
          900: "#111827",
          800: "#1a2336",
        },
        brass: {
          300: "#e8c989",
          400: "#d4af67",
          500: "#c49a3c",
        },
      },
      boxShadow: {
        panel: "0 18px 50px -24px rgba(8, 12, 28, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
