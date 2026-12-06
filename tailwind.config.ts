import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/game/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "var(--clr-obsidian)",
        crypt: "var(--clr-crypt)",
        stone: "var(--clr-stone)",
        parchment: "var(--clr-parchment)",
        crimson: {
          DEFAULT: "var(--clr-crimson)",
          bright: "var(--clr-crimson-bright)",
        },
        frost: "var(--clr-frost)",
        verdigris: "var(--clr-verdigris)",
        gold: {
          DEFAULT: "var(--clr-gold)",
          light: "var(--clr-gold-light)",
        },
        border: "var(--clr-border)",
        muted: "var(--clr-muted)",
        // Backwards-compatible semantic aliases
        bg: "var(--clr-bg)",
        surface: "var(--clr-surface)",
        mid: "var(--clr-mid)",
        black: "var(--clr-black)",
        white: "var(--clr-white)",
      },
      fontFamily: {
        display: ["var(--ff-display)", "Cinzel", "serif"],
        serif: ["var(--ff-serif)", "Cormorant Garamond", "serif"],
        sans: ["var(--ff-body)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--ff-mono)", "JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
