/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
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
    },
  },
  plugins: [],
}
