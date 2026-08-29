import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#08090D",
          surface: "#10131A",
          surfaceLight: "#181D28",
          card: "#121620",
          border: "#1E2638",
          borderGlow: "#00F0FF",
          cyan: "#00F0FF",
          cyanHover: "#33F3FF",
          cyanMuted: "rgba(0, 240, 255, 0.15)",
          purple: "#A855F7",
          purpleHover: "#C084FC",
          purpleMuted: "rgba(168, 85, 247, 0.15)",
          pink: "#FF007F",
          text: "#E2E8F0",
          muted: "#8892B0",
          dark: "#050608",
        },
      },
      fontFamily: {
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "Courier New",
          "monospace",
        ],
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        "cyan-glow": "0 0 20px -3px rgba(0, 240, 255, 0.35)",
        "cyan-glow-sm": "0 0 10px -2px rgba(0, 240, 255, 0.25)",
        "purple-glow": "0 0 20px -3px rgba(168, 85, 247, 0.35)",
        "purple-glow-sm": "0 0 10px -2px rgba(168, 85, 247, 0.25)",
        "cyber-card": "0 8px 32px 0 rgba(0, 0, 0, 0.4)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scanline": "scanline 8s linear infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(1000%)" },
        },
        glow: {
          "0%": { opacity: "0.4" },
          "100%": { opacity: "0.9" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

