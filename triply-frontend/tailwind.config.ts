import type { Config } from "tailwindcss"

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        sand: "#F9F4F1",
        obsidian: "#1E1B18",
        ash: "#2D2926",
        slate: "#3D3833",
        terracotta: {
          DEFAULT: "#B35C44",
          hover: "#94442E",
          light: "#D17C65",
        },
        clay: "#4F4634",
        stone: "#8E8472",
        linen: "#EAE2D8",
        pebble: "#A39B8E",
        sage: "#6D8B74",
        amber: "#E8A045",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
        chip: "24px",
      },
      boxShadow: {
        warm: "0 2px 16px rgba(79,70,52,0.08)",
        "warm-md": "0 4px 24px rgba(79,70,52,0.12)",
      },
    },
  },
  plugins: [],
} satisfies Config
