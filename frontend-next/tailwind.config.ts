import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#135bec",
        "background-light": "#f8fafc",
        "background-dark": "#0a0a0f",
        "surface-light": "#ffffff",
        "surface-dark": "#161c2d",
        danger: "#ef4444",
        success: "#22c55e",
        warning: "#f59e0b",
        "accent-amber": "#fbbf24",
        "accent-cyan": "#22d3ee",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "var(--font-jetbrains-mono)", "monospace"],
      },
      borderRadius: {
        DEFAULT: "0.125rem",
        lg: "0.25rem",
        xl: "0.5rem",
        full: "0.75rem",
      },
      boxShadow: {
        base: "0 0 15px rgba(19, 91, 236, 0.15)",
        "glow-red": "0 0 20px rgba(239, 68, 68, 0.3)",
        "glow-green": "0 0 20px rgba(34, 197, 94, 0.3)",
        "glow-blue": "0 0 20px rgba(19, 91, 236, 0.3)",
        "glow-amber": "0 0 20px rgba(251, 191, 36, 0.3)",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries"),
  ],
};
export default config;
