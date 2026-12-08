import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090D16",
        surface: {
          50: "#1A2234",
          100: "#141B2D",
          200: "#0F1626",
          300: "#0B101D",
        },
        border: "#1E293B",
        civic: {
          blue: "#0284C7",
          cyan: "#06B6D4",
          emerald: "#10B981",
          amber: "#F59E0B",
          orange: "#F97316",
          red: "#EF4444",
          purple: "#8B5CF6",
        },
        severity: {
          low: {
            text: "#34D399",
            bg: "rgba(16, 185, 129, 0.12)",
            border: "rgba(16, 185, 129, 0.3)",
          },
          medium: {
            text: "#FBBF24",
            bg: "rgba(245, 158, 11, 0.12)",
            border: "rgba(245, 158, 11, 0.3)",
          },
          high: {
            text: "#FB923C",
            bg: "rgba(249, 115, 22, 0.12)",
            border: "rgba(249, 115, 22, 0.3)",
          },
          critical: {
            text: "#F87171",
            bg: "rgba(239, 68, 68, 0.15)",
            border: "rgba(239, 68, 68, 0.4)",
          },
        },
      },
    },
  },
  plugins: [],
};
export default config;
