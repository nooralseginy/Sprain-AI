import type { Config } from "tailwindcss";

// Lets opacity modifiers such as border-onfield/40 work with CSS variables.
const mix = (name: string) =>
  `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: mix("--paper"),
        ink: mix("--ink"),
        muted: mix("--muted"),
        line: mix("--line"),
        sunk: mix("--sunk"),
        field: mix("--field"),
        onfield: mix("--onfield"),
        alert: mix("--alert"),
      },
      fontFamily: { sans: ["var(--font)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};

export default config;
