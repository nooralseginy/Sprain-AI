import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0b1220",
        bone: "#f6f5f1",
        mint: {
          50: "#eafbf3",
          100: "#cef4df",
          400: "#46d394",
          500: "#1cbf7a",
          600: "#0fa362",
          700: "#0c7d4c",
        },
        coral: {
          400: "#ff7a6b",
          500: "#ff5c47",
          600: "#e9462f",
        },
        amber: {
          400: "#fbbf24",
          500: "#f59e0b",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Inter",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(11, 18, 32, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
